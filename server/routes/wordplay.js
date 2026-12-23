const express = require('express');
const { query, getOne, execute } = require('../db');
const { isValidWord, evaluateGuess } = require('../utils/dictionary');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

// Helper to get today's date string YYYY-MM-DD
const getTodayStr = () => new Date().toISOString().split('T')[0];

// Helper to ensure today's word exists in DB
const getOrEnsureTodayWord = async () => {
  const todayStr = getTodayStr();
  let dailyWord = await getOne('SELECT * FROM daily_words WHERE scheduled_date = ? AND published = 1', [todayStr]);

  if (!dailyWord) {
    // Pick the earliest published word if today's date doesn't have one specifically
    dailyWord = await getOne('SELECT * FROM daily_words WHERE published = 1 ORDER BY scheduled_date ASC LIMIT 1');
  }
  return dailyWord;
};

// -------------------------------------------------------------
// PUBLIC ENDPOINTS
// -------------------------------------------------------------

// GET /api/wordplay/today
// Get metadata for today's word game and existing user/session progress
router.get('/today', async (req, res) => {
  try {
    const dailyWord = await getOrEnsureTodayWord();
    if (!dailyWord) {
      return res.json({
        no_word: true,
        daily_word_id: null,
        scheduled_date: getTodayStr(),
        word_length: 5,
        difficulty: 'MEDIUM',
        game: null,
        guesses: [],
        dictionary_info: null
      });
    }

    const guestSessionId = req.query.session_id || req.headers['x-guest-session'];
    const userId = req.user ? req.user.id : null;

    let existingGame = null;

    if (userId) {
      existingGame = await getOne('SELECT * FROM word_games WHERE daily_word_id = ? AND user_id = ?', [dailyWord.id, userId]);
    } else if (guestSessionId) {
      existingGame = await getOne('SELECT * FROM word_games WHERE daily_word_id = ? AND guest_session_id = ?', [dailyWord.id, guestSessionId]);
    }

    let guesses = [];
    if (existingGame) {
      const rows = await query('SELECT * FROM word_guesses WHERE game_id = ? ORDER BY attempt_number ASC', [existingGame.id]);
      guesses = rows.map(r => ({
        guess: r.guess,
        attempt_number: r.attempt_number,
        result: JSON.parse(r.result_json)
      }));
    }

    const isCompleted = existingGame && (existingGame.solved === 1 || existingGame.attempts >= 6 || existingGame.completed_at !== null);

    // SECURITY: Do NOT reveal word/definition unless the user has completed the game!
    return res.json({
      daily_word_id: dailyWord.id,
      scheduled_date: dailyWord.scheduled_date,
      word_length: dailyWord.word.length,
      difficulty: dailyWord.difficulty,
      game: existingGame ? {
        id: existingGame.id,
        started_at: existingGame.started_at,
        completed_at: existingGame.completed_at,
        attempts: existingGame.attempts,
        solved: existingGame.solved === 1,
        completion_time_ms: existingGame.completion_time_ms,
        is_completed: isCompleted
      } : null,
      guesses,
      // Expose definition/word ONLY if game is completed
      dictionary_info: isCompleted ? {
        word: dailyWord.word,
        definition: dailyWord.definition,
        part_of_speech: dailyWord.part_of_speech,
        example_sentence: dailyWord.example_sentence
      } : null
    });
  } catch (err) {
    console.error('Error fetching today wordplay:', err);
    return res.status(500).json({ error: 'Failed to load today word game' });
  }
});

// POST /api/wordplay/start
// Start today's game session & timer
router.post('/start', async (req, res) => {
  try {
    const dailyWord = await getOrEnsureTodayWord();
    if (!dailyWord) {
      return res.status(400).json({ error: 'No daily word scheduled for today yet.' });
    }
    const guestSessionId = req.body.session_id || req.headers['x-guest-session'] || `guest_${Math.random().toString(36).substring(2, 10)}`;
    const userId = req.user ? req.user.id : null;
    const playerName = req.body.player_name || (req.user ? req.user.name : 'Anonymous Wordsmith');
    const playerUsn = req.body.player_usn || (req.user ? req.user.usn : null);

    let existingGame = null;

    if (userId) {
      existingGame = await getOne('SELECT * FROM word_games WHERE daily_word_id = ? AND user_id = ?', [dailyWord.id, userId]);
    } else if (guestSessionId) {
      existingGame = await getOne('SELECT * FROM word_games WHERE daily_word_id = ? AND guest_session_id = ?', [dailyWord.id, guestSessionId]);
    }

    if (existingGame) {
      if (playerName || playerUsn) {
        await execute('UPDATE word_games SET player_name = COALESCE(?, player_name), player_usn = COALESCE(?, player_usn) WHERE id = ?', [playerName, playerUsn, existingGame.id]);
        existingGame.player_name = playerName || existingGame.player_name;
        existingGame.player_usn = playerUsn || existingGame.player_usn;
      }
      return res.json({ message: 'Game already in progress or completed', game: existingGame, session_id: guestSessionId });
    }

    const now = new Date().toISOString();
    const result = await execute(
      `INSERT INTO word_games (daily_word_id, user_id, guest_session_id, player_name, player_usn, started_at, attempts, solved)
       VALUES (?, ?, ?, ?, ?, ?, 0, 0)`,
      [dailyWord.id, userId, guestSessionId, playerName, playerUsn, now]
    );

    const newGame = await getOne('SELECT * FROM word_games WHERE id = ?', [result.lastID]);

    return res.json({
      message: 'Game started',
      game: newGame,
      session_id: guestSessionId
    });
  } catch (err) {
    console.error('Error starting game:', err);
    return res.status(500).json({ error: 'Failed to start game' });
  }
});

// POST /api/wordplay/guess
// Submit a 5-letter guess for today's game
router.post('/guess', async (req, res) => {
  try {
    const { guess, session_id, player_name, player_usn } = req.body;
    const dailyWord = await getOrEnsureTodayWord();
    if (!dailyWord) {
      return res.status(400).json({ error: 'No daily word scheduled for today yet.' });
    }
    const userId = req.user ? req.user.id : null;
    const guestSessionId = session_id || req.headers['x-guest-session'];

    let game = null;
    if (userId) {
      game = await getOne('SELECT * FROM word_games WHERE daily_word_id = ? AND user_id = ?', [dailyWord.id, userId]);
    } else if (guestSessionId) {
      game = await getOne('SELECT * FROM word_games WHERE daily_word_id = ? AND guest_session_id = ?', [dailyWord.id, guestSessionId]);
    }

    if (!game) {
      return res.status(400).json({ error: 'Game not started. Please start the game first.' });
    }

    if (player_name || player_usn) {
      await execute('UPDATE word_games SET player_name = COALESCE(?, player_name), player_usn = COALESCE(?, player_usn) WHERE id = ?', [player_name, player_usn, game.id]);
    }

    if (game.solved === 1 || game.attempts >= 6 || game.completed_at !== null) {
      return res.status(400).json({ error: 'Game is already completed for today.' });
    }

    const cleanGuess = (guess || '').trim().toUpperCase();

    if (cleanGuess.length !== dailyWord.word.length) {
      return res.status(400).json({ error: `Guess must be exactly ${dailyWord.word.length} letters long.` });
    }

    // Validate against dictionary word list
    if (!isValidWord(cleanGuess) && cleanGuess !== dailyWord.word.toUpperCase()) {
      return res.status(400).json({ error: 'NOT IN WORD LIST' });
    }

    // Evaluate letter state
    const evalResult = evaluateGuess(cleanGuess, dailyWord.word);
    const nextAttempt = game.attempts + 1;
    const isCorrect = cleanGuess === dailyWord.word.toUpperCase();
    const isGameOver = isCorrect || nextAttempt >= 6;

    let completionTimeMs = null;
    let completedAt = null;

    if (isGameOver) {
      completedAt = new Date().toISOString();
      const startTime = new Date(game.started_at).getTime();
      const endTime = new Date(completedAt).getTime();
      completionTimeMs = Math.max(1000, endTime - startTime); // Minimum 1 sec guard
    }

    // Insert guess record
    await execute(
      `INSERT INTO word_guesses (game_id, guess, attempt_number, result_json)
       VALUES (?, ?, ?, ?)`,
      [game.id, cleanGuess, nextAttempt, JSON.stringify(evalResult)]
    );

    // Update game record
    await execute(
      `UPDATE word_games SET
        attempts = ?,
        solved = ?,
        completed_at = ?,
        completion_time_ms = ?
       WHERE id = ?`,
      [
        nextAttempt,
        isCorrect ? 1 : (isGameOver ? 0 : 0),
        completedAt,
        completionTimeMs,
        game.id
      ]
    );

    // Fetch all current guesses for this game
    const rows = await query('SELECT * FROM word_guesses WHERE game_id = ? ORDER BY attempt_number ASC', [game.id]);
    const allGuesses = rows.map(r => ({
      guess: r.guess,
      attempt_number: r.attempt_number,
      result: JSON.parse(r.result_json)
    }));

    // If completed, fetch rank if solved
    let rank = null;
    if (isGameOver && isCorrect) {
      const higherRanked = await getOne(
        `SELECT COUNT(*) as count FROM word_games
         WHERE daily_word_id = ? AND solved = 1 AND (attempts < ? OR (attempts = ? AND completion_time_ms < ?))`,
        [dailyWord.id, nextAttempt, nextAttempt, completionTimeMs]
      );
      rank = (higherRanked ? higherRanked.count : 0) + 1;
    }

    return res.json({
      attempt_number: nextAttempt,
      guess: cleanGuess,
      result: evalResult,
      solved: isCorrect,
      is_completed: isGameOver,
      attempts: nextAttempt,
      completion_time_ms: completionTimeMs,
      rank,
      guesses: allGuesses,
      // Reveal dictionary info upon completion ONLY
      dictionary_info: isGameOver ? {
        word: dailyWord.word,
        definition: dailyWord.definition,
        part_of_speech: dailyWord.part_of_speech,
        example_sentence: dailyWord.example_sentence
      } : null
    });
  } catch (err) {
    console.error('Error submitting guess:', err);
    return res.status(500).json({ error: 'Failed to process guess' });
  }
});

// GET /api/wordplay/leaderboard
// Period = 'today' | 'week' | 'alltime'
router.get('/leaderboard', async (req, res) => {
  try {
    const period = req.query.period || 'today';
    const dailyWord = await getOrEnsureTodayWord();

    if (!dailyWord && period === 'today') {
      return res.json({
        period,
        today_date: getTodayStr(),
        leaderboard: []
      });
    }

    let sql = `
      SELECT g.id, g.player_name, g.player_usn, g.attempts, g.completion_time_ms, g.completed_at, w.word, w.scheduled_date
      FROM word_games g
      JOIN daily_words w ON g.daily_word_id = w.id
      WHERE g.solved = 1 AND g.flagged = 0
    `;
    const params = [];

    if (period === 'today') {
      sql += ` AND g.daily_word_id = ?`;
      params.push(dailyWord.id);
    } else if (period === 'week') {
      sql += ` AND datetime(g.completed_at) >= datetime('now', '-7 days')`;
    }

    sql += ` ORDER BY g.attempts ASC, g.completion_time_ms ASC LIMIT 50`;

    const leaderboard = await query(sql, params);

    return res.json({
      period,
      today_date: dailyWord ? dailyWord.scheduled_date : getTodayStr(),
      leaderboard: leaderboard.map((row, index) => ({
        rank: index + 1,
        player_name: row.player_name || 'Anonymous Wordsmith',
        player_usn: row.player_usn || '',
        attempts: row.attempts,
        completion_time_ms: row.completion_time_ms,
        word: row.word,
        scheduled_date: row.scheduled_date
      }))
    });
  } catch (err) {
    console.error('Error fetching leaderboard:', err);
    return res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// -------------------------------------------------------------
// ADMIN ENDPOINTS (Require Authenticated Token)
// -------------------------------------------------------------

// GET /api/wordplay/admin/words
router.get('/admin/words', authenticateToken, async (req, res) => {
  try {
    const words = await query('SELECT * FROM daily_words ORDER BY scheduled_date DESC');
    const todayStr = getTodayStr();
    return res.json({ words, today_date: todayStr });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch daily words' });
  }
});

// POST /api/wordplay/admin/words
router.post('/admin/words', authenticateToken, async (req, res) => {
  try {
    const { word, definition, part_of_speech, example_sentence, difficulty, scheduled_date, published } = req.body;
    
    if (!word || !definition || !scheduled_date) {
      return res.status(400).json({ error: 'Word, definition, and scheduled date are required.' });
    }

    const cleanWord = word.trim().toUpperCase();

    const existing = await getOne('SELECT id FROM daily_words WHERE scheduled_date = ? OR word = ?', [scheduled_date, cleanWord]);
    if (existing) {
      return res.status(400).json({ error: 'A word is already scheduled for this date or this word already exists.' });
    }

    const result = await execute(
      `INSERT INTO daily_words (word, definition, part_of_speech, example_sentence, difficulty, scheduled_date, published)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cleanWord, definition, part_of_speech || 'noun', example_sentence || '', difficulty || 'MEDIUM', scheduled_date, published !== undefined ? published : 1]
    );

    await logAudit(req.user.id, req.user.name, 'CREATE_WORD', 'WORDPLAY', result.lastID, `Created daily word: ${cleanWord}`);
    const newWord = await getOne('SELECT * FROM daily_words WHERE id = ?', [result.lastID]);
    return res.json({ message: 'Daily word created successfully', word: newWord });
  } catch (err) {
    console.error('Admin create word error:', err);
    return res.status(500).json({ error: 'Failed to create daily word' });
  }
});

// PUT /api/wordplay/admin/words/:id
router.put('/admin/words/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM daily_words WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Daily word not found' });
    }

    const { word, definition, part_of_speech, example_sentence, difficulty, scheduled_date, published } = req.body;
    const cleanWord = word !== undefined ? word.trim().toUpperCase() : existing.word;

    await execute(
      `UPDATE daily_words SET
        word = ?, definition = ?, part_of_speech = ?, example_sentence = ?,
        difficulty = ?, scheduled_date = ?, published = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        cleanWord,
        definition !== undefined ? definition : existing.definition,
        part_of_speech !== undefined ? part_of_speech : existing.part_of_speech,
        example_sentence !== undefined ? example_sentence : existing.example_sentence,
        difficulty !== undefined ? difficulty : existing.difficulty,
        scheduled_date !== undefined ? scheduled_date : existing.scheduled_date,
        published !== undefined ? published : existing.published,
        id
      ]
    );

    await logAudit(req.user.id, req.user.name, 'UPDATE_WORD', 'WORDPLAY', id, `Updated daily word: ${cleanWord}`);
    const updated = await getOne('SELECT * FROM daily_words WHERE id = ?', [id]);
    return res.json({ message: 'Daily word updated successfully', word: updated });
  } catch (err) {
    console.error('Admin update word error:', err);
    return res.status(500).json({ error: 'Failed to update daily word' });
  }
});

// DELETE /api/wordplay/admin/words/:id
router.delete('/admin/words/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getOne('SELECT * FROM daily_words WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Daily word not found' });
    }

    await execute('DELETE FROM daily_words WHERE id = ?', [id]);
    await logAudit(req.user.id, req.user.name, 'DELETE_WORD', 'WORDPLAY', id, `Deleted daily word: ${existing.word}`);
    return res.json({ message: 'Daily word deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete daily word' });
  }
});

// GET /api/wordplay/admin/stats
router.get('/admin/stats', authenticateToken, async (req, res) => {
  try {
    const todayWord = await getOrEnsureTodayWord();

    let totalGames = { count: 0 };
    let solvedGames = { count: 0 };
    let avgAttempts = { avg: null };
    let avgTime = { avg: null };

    if (todayWord) {
      totalGames = await getOne('SELECT COUNT(*) as count FROM word_games WHERE daily_word_id = ?', [todayWord.id]);
      solvedGames = await getOne('SELECT COUNT(*) as count FROM word_games WHERE daily_word_id = ? AND solved = 1', [todayWord.id]);
      avgAttempts = await getOne('SELECT AVG(attempts) as avg FROM word_games WHERE daily_word_id = ? AND solved = 1', [todayWord.id]);
      avgTime = await getOne('SELECT AVG(completion_time_ms) as avg FROM word_games WHERE daily_word_id = ? AND solved = 1', [todayWord.id]);
    }

    const flaggedGames = await query(
      `SELECT g.*, w.word, w.scheduled_date FROM word_games g
       JOIN daily_words w ON g.daily_word_id = w.id
       ORDER BY g.created_at DESC LIMIT 100`
    );

    return res.json({
      today_word: todayWord || null,
      stats: {
        total_players: totalGames ? totalGames.count : 0,
        solved_count: solvedGames ? solvedGames.count : 0,
        avg_attempts: avgAttempts && avgAttempts.avg ? Number(avgAttempts.avg).toFixed(1) : '0.0',
        avg_time_ms: avgTime && avgTime.avg ? Math.round(avgTime.avg) : 0
      },
      games: flaggedGames
    });
  } catch (err) {
    console.error('Error fetching admin wordplay stats:', err);
    return res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// POST /api/wordplay/admin/flag
router.post('/admin/flag', authenticateToken, async (req, res) => {
  try {
    const { game_id, flagged, remove } = req.body;
    if (remove) {
      await execute('DELETE FROM word_games WHERE id = ?', [game_id]);
      await logAudit(req.user.id, req.user.name, 'REMOVE_GAME_RESULT', 'WORDPLAY', game_id, 'Removed game result');
      return res.json({ message: 'Result removed' });
    }

    await execute('UPDATE word_games SET flagged = ? WHERE id = ?', [flagged ? 1 : 0, game_id]);
    await logAudit(req.user.id, req.user.name, 'FLAG_GAME_RESULT', 'WORDPLAY', game_id, `Updated flag state to ${flagged}`);
    return res.json({ message: 'Flag state updated' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update result flag' });
  }
});

module.exports = router;
