import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Trophy, Share2, HelpCircle, Sparkles, LogIn, Clock, RefreshCw, AlertCircle, User, Edit3 } from 'lucide-react';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE']
];

export const WordplayPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { user } = useAuth();

  // Session & Game State
  const [sessionId, setSessionId] = useState(() => {
    return localStorage.getItem('wordplay_session') || `guest_${Math.random().toString(36).substring(2, 10)}`;
  });

  // Player Identity State (USN & Name required before guessing)
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('wordplay_player_name') || (user ? user.name : ''));
  const [playerUsn, setPlayerUsn] = useState(() => localStorage.getItem('wordplay_player_usn') || '');
  const [showIdentityModal, setShowIdentityModal] = useState(() => {
    return !localStorage.getItem('wordplay_player_name') || !localStorage.getItem('wordplay_player_usn');
  });
  const [inputName, setInputName] = useState(() => localStorage.getItem('wordplay_player_name') || (user ? user.name : ''));
  const [inputUsn, setInputUsn] = useState(() => localStorage.getItem('wordplay_player_usn') || '');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [todayData, setTodayData] = useState(null);
  
  // Game Board State
  const [guesses, setGuesses] = useState([]); // [{ guess: 'DRAFT', result: ['correct', 'present', ...] }]
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameStatus, setGameStatus] = useState('IN_PROGRESS'); // 'IN_PROGRESS' | 'SOLVED' | 'FAILED'
  const [dictionaryInfo, setDictionaryInfo] = useState(null);
  const [gameResultDetails, setGameResultDetails] = useState(null);

  // Timer State
  const [timerActive, setTimerActive] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startTimeMs, setStartTimeMs] = useState(null);

  // Leaderboard State
  const [leaderboardPeriod, setLeaderboardPeriod] = useState('today');
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  // Save guest session ID
  useEffect(() => {
    localStorage.setItem('wordplay_session', sessionId);
  }, [sessionId]);

  // Load Today's Word & Session Progress
  useEffect(() => {
    loadTodayGame();
    loadLeaderboard('today');
  }, []);

  // Timer Ticker
  useEffect(() => {
    let interval = null;
    if (timerActive && gameStatus === 'IN_PROGRESS') {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, gameStatus]);

  const loadTodayGame = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/api/wordplay/today?session_id=${sessionId}`);
      setTodayData(data);

      if (data.game) {
        setGuesses(data.guesses || []);
        
        if (data.game.is_completed) {
          setGameStatus(data.game.solved ? 'SOLVED' : 'FAILED');
          setDictionaryInfo(data.dictionary_info);
          setTimerActive(false);
          if (data.game.completion_time_ms) {
            setElapsedSeconds(Math.round(data.game.completion_time_ms / 1000));
          }
        } else if (data.guesses && data.guesses.length > 0) {
          setTimerActive(true);
        }
      }
    } catch (err) {
      console.error('Failed to load today wordplay game:', err);
      addToast('Failed to load today\'s word game', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadLeaderboard = async (period) => {
    setLeaderboardLoading(true);
    try {
      const data = await api.get(`/api/wordplay/leaderboard?period=${period}`);
      setLeaderboard(data.leaderboard || []);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const handleSaveIdentity = (e) => {
    if (e) e.preventDefault();
    if (!inputName.trim() || !inputUsn.trim()) {
      addToast('Please enter both your Full Name and College USN!', 'error');
      return;
    }
    const cleanName = inputName.trim();
    const cleanUsn = inputUsn.trim().toUpperCase();
    setPlayerName(cleanName);
    setPlayerUsn(cleanUsn);
    localStorage.setItem('wordplay_player_name', cleanName);
    localStorage.setItem('wordplay_player_usn', cleanUsn);
    setShowIdentityModal(false);
    addToast(`Wordsmith registered: ${cleanName} (${cleanUsn})`, 'success');

    // Automatically register game session with these credentials
    api.post('/api/wordplay/start', {
      session_id: sessionId,
      player_name: cleanName,
      player_usn: cleanUsn
    }).catch(() => {});
  };

  const handleCancelIdentity = () => {
    if (playerName && playerUsn) {
      setShowIdentityModal(false);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const startTimerIfNeeded = async () => {
    if (!timerActive && gameStatus === 'IN_PROGRESS') {
      setTimerActive(true);
      setStartTimeMs(Date.now());
      try {
        await api.post('/api/wordplay/start', {
          session_id: sessionId,
          player_name: playerName || (user ? user.name : 'Anonymous Wordsmith'),
          player_usn: playerUsn || null
        });
      } catch (err) {
        // Continue gracefully even if started record exists
      }
    }
  };

  // Keyboard Handlers
  const handleKeyPress = useCallback(
    (key) => {
      if (gameStatus !== 'IN_PROGRESS' || submitting || todayData?.no_word) return;

      // Enforce entering USN and Name before playing
      if (!playerName || !playerUsn) {
        setShowIdentityModal(true);
        addToast('Please enter your Name and USN before guessing!', 'info');
        return;
      }

      const upperKey = key.toUpperCase();

      if (upperKey === 'ENTER') {
        submitGuess();
      } else if (upperKey === 'BACKSPACE' || upperKey === 'DELETE' || upperKey === '⌫') {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (/^[A-Z]$/.test(upperKey)) {
        if (currentGuess.length < 5) {
          startTimerIfNeeded();
          setCurrentGuess((prev) => prev + upperKey);
        }
      }
    },
    [currentGuess, gameStatus, submitting, timerActive, playerName, playerUsn]
  );

  // Physical Keyboard Listener
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Enter') handleKeyPress('ENTER');
      else if (e.key === 'Backspace') handleKeyPress('BACKSPACE');
      else if (/^[a-zA-Z]$/.test(e.key)) handleKeyPress(e.key);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyPress]);

  const submitGuess = async () => {
    if (!playerName || !playerUsn) {
      setShowIdentityModal(true);
      addToast('Please enter your Name and USN before guessing!', 'error');
      return;
    }

    if (currentGuess.length < 5) {
      addToast('Word must be 5 letters long!', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.post('/api/wordplay/guess', {
        guess: currentGuess,
        session_id: sessionId,
        player_name: playerName,
        player_usn: playerUsn
      });

      setGuesses(data.guesses);
      setCurrentGuess('');

      if (data.is_completed) {
        setTimerActive(false);
        setGameStatus(data.solved ? 'SOLVED' : 'FAILED');
        setDictionaryInfo(data.dictionary_info);
        setGameResultDetails(data);
        if (data.completion_time_ms) {
          setElapsedSeconds(Math.round(data.completion_time_ms / 1000));
        }

        // Refresh leaderboard
        loadLeaderboard(leaderboardPeriod);

        if (data.solved) {
          addToast(`Brilliant! Solved in ${data.attempts} attempts! 🎉`, 'success');
        } else {
          addToast('The word got away! Check the definition below.', 'info');
        }
      }
    } catch (err) {
      const msg = err.message || 'Failed to submit guess';
      addToast(msg.toUpperCase(), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Compute key states (correct > present > absent)
  const keyStates = {};
  guesses.forEach((g) => {
    g.guess.split('').forEach((letter, i) => {
      const res = g.result[i];
      if (res === 'correct') {
        keyStates[letter] = 'correct';
      } else if (res === 'present' && keyStates[letter] !== 'correct') {
        keyStates[letter] = 'present';
      } else if (res === 'absent' && !keyStates[letter]) {
        keyStates[letter] = 'absent';
      }
    });
  });

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleShareResult = () => {
    if (!guesses.length) return;
    
    let emojiGrid = `WORDPLAY #${todayData?.daily_word_id || 1}\n`;
    guesses.forEach((g) => {
      const line = g.result
        .map((r) => (r === 'correct' ? '🟥' : r === 'present' ? '🟨' : '⬛'))
        .join('');
      emojiGrid += `${line}\n`;
    });
    emojiGrid += `\n${gameStatus === 'SOLVED' ? guesses.length : 'X'}/6 | ${formatTimer(elapsedSeconds)}\nnhceliteraryclub.com/wordplay`;

    navigator.clipboard.writeText(emojiGrid);
    addToast('Result grid copied to clipboard! 📋', 'success');
  };

  return (
    <div className="w-full pt-28 pb-32 bg-[#FAF3E0] min-h-screen border-b-2 border-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ==================================================
            1. EDITORIAL HERO SECTION
            ================================================== */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border-2 border-[#111111] shadow-[3px_3px_0px_#111111] -rotate-1 mb-6">
            <Sparkles className="w-4 h-4 text-[#E53A27]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
              DAILY WORD GAME // WORDPLAY
            </span>
          </div>

          {/* Main Mixed Title */}
          <h1 className="font-sans text-5xl sm:text-7xl font-black uppercase text-[#111111] tracking-tight leading-none mb-4 select-none">
            WORD<span className="font-serif italic text-[#E53A27] font-normal ml-1">PLAY</span>
          </h1>

          {/* Supporting Copy */}
          <p className="font-serif text-lg sm:text-xl italic text-[#5c403f] font-bold max-w-xl mx-auto leading-relaxed">
            “Six guesses. One word. Try not to embarrass the English department.”
          </p>

          {/* Editorial Annotation */}
          <div className="mt-3 inline-block px-3 py-1 bg-[#F5B800] border border-[#111111] rotate-2 shadow-[2px_2px_0px_#111111] font-mono text-xs font-bold text-[#111111]">
            today's little brain exercise →
          </div>
        </div>

        {/* ==================================================
            MAIN CONTENT LAYOUT (2 Columns on Desktop)
            ================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT COLUMN: GAME BOARD & KEYBOARD */}
          <div className="lg:col-span-7 flex flex-col items-center">
            
            {/* PLAYER CREDENTIALS STATUS BAR */}
            <div className="w-full max-w-md bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111] p-3 mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 bg-[#111111] text-white flex items-center justify-center font-mono font-black text-xs shrink-0 border border-[#111111]">
                  USN
                </div>
                {playerName && playerUsn ? (
                  <div className="truncate">
                    <span className="font-mono text-xs font-black uppercase text-[#111111] block truncate leading-tight">
                      {playerName}
                    </span>
                    <span className="font-mono text-[11px] text-[#E53A27] font-bold uppercase tracking-wide">
                      {playerUsn}
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="font-mono text-xs font-black uppercase text-[#E53A27] block leading-tight">
                      IDENTITY REQUIRED
                    </span>
                    <span className="font-mono text-[10px] text-[#5c403f] block">
                      Enter USN & Name before guessing
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  setInputName(playerName);
                  setInputUsn(playerUsn);
                  setShowIdentityModal(true);
                }}
                className="px-3 py-1.5 bg-[#F5B800] hover:bg-[#E53A27] hover:text-white border-2 border-[#111111] text-[#111111] font-mono text-[10px] font-black uppercase shadow-[2px_2px_0px_#111111] flex items-center gap-1.5 transition-colors shrink-0"
              >
                <Edit3 className="w-3 h-3" />
                {playerName && playerUsn ? 'CHANGE' : 'ENTER INFO'}
              </button>
            </div>

            {/* GAME HEADER & TIMER BAR */}
            <div className="w-full max-w-md bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111] p-4 mb-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-[#E53A27] text-white font-mono text-xs font-black uppercase border border-[#111111]">
                  6 GUESSES
                </span>
                <span className="font-mono text-xs font-bold uppercase text-[#00B4E6]">
                  5 LETTERS
                </span>
              </div>

              {/* Solving Timer Display */}
              <div className="flex items-center gap-1.5 px-3 py-1 bg-[#FAF3E0] border border-[#111111] font-mono text-xs font-extrabold text-[#111111]">
                <Clock className="w-3.5 h-3.5 text-[#E53A27]" />
                <span>TIME {formatTimer(elapsedSeconds)}</span>
              </div>
            </div>

            {/* ==================================================
                GAME BOARD GRID (5 cols x 6 rows)
                ================================================== */}
            {loading ? (
              <div className="py-20 font-mono text-base uppercase font-bold text-[#111111] animate-pulse">
                Unboxing Today's Word Matrix...
              </div>
            ) : todayData?.no_word ? (
              <div className="w-full max-w-md p-8 bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111] text-center mb-8 -rotate-1">
                <span className="px-3 py-1 bg-[#F5B800] text-[#111111] font-mono text-xs font-black uppercase border border-[#111111] inline-block mb-3 shadow-[2px_2px_0px_#111111]">
                  NEXT DISPATCH PENDING ★
                </span>
                <h3 className="font-serif text-2xl font-black uppercase text-[#111111] mb-2">
                  NO WORD SCHEDULED FOR TODAY
                </h3>
                <p className="font-sans text-xs text-[#5c403f] leading-relaxed font-bold">
                  Club directors will schedule today's word challenge shortly. Check back soon or visit the campus events and literary wall!
                </p>
              </div>
            ) : (
              <div className="w-full max-w-md space-y-3 mb-8">
                {Array.from({ length: 6 }).map((_, rowIndex) => {
                  const guessObj = guesses[rowIndex];
                  const isCurrentRow = rowIndex === guesses.length && gameStatus === 'IN_PROGRESS';
                  const rowWord = guessObj ? guessObj.guess : (isCurrentRow ? currentGuess.padEnd(5, ' ') : '     ');

                  return (
                    <div key={rowIndex} className="grid grid-cols-5 gap-2.5 sm:gap-3">
                      {Array.from({ length: 5 }).map((_, colIndex) => {
                        const letter = rowWord[colIndex] ? rowWord[colIndex].trim() : '';
                        const evaluation = guessObj ? guessObj.result[colIndex] : null;

                        let tileStyle = 'bg-white text-[#111111] border-2 border-[#111111] shadow-[3px_3px_0px_#111111]';

                        if (evaluation === 'correct') {
                          tileStyle = 'bg-[#00B4E6] text-white border-2 border-[#111111] shadow-[3px_3px_0px_#111111]';
                        } else if (evaluation === 'present') {
                          tileStyle = 'bg-[#FF4D97] text-white border-2 border-[#111111] shadow-[3px_3px_0px_#111111]';
                        } else if (evaluation === 'absent') {
                          tileStyle = 'bg-[#111111] text-white border-2 border-[#111111] shadow-[3px_3px_0px_#111111]';
                        } else if (isCurrentRow && letter) {
                          tileStyle = 'bg-[#F5B800] text-[#111111] border-2 border-[#111111] scale-105 shadow-[4px_4px_0px_#111111]';
                        }

                        return (
                          <div
                            key={colIndex}
                            className={`h-14 sm:h-16 flex items-center justify-center font-mono text-2xl sm:text-3xl font-black uppercase transition-all duration-300 ${tileStyle}`}
                            aria-label={`Letter ${colIndex + 1} ${evaluation ? evaluation : 'empty'}`}
                          >
                            {letter}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ==================================================
                ON-SCREEN KEYBOARD
                ================================================== */}
            <div className="w-full max-w-lg bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111] p-3 sm:p-5 space-y-2 mb-8">
              {KEYBOARD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                  {row.map((key) => {
                    const status = keyStates[key];
                    let keyClass = 'bg-[#FAF3E0] text-[#111111] hover:bg-[#F5B800]';

                    if (status === 'correct') {
                      keyClass = 'bg-[#00B4E6] text-white';
                    } else if (status === 'present') {
                      keyClass = 'bg-[#FF4D97] text-white';
                    } else if (status === 'absent') {
                      keyClass = 'bg-[#111111] text-white opacity-60';
                    }

                    const isSpecial = key === 'ENTER' || key === 'BACKSPACE';
                    const displayLabel = key === 'BACKSPACE' ? '⌫' : key;

                    return (
                      <button
                        key={key}
                        disabled={gameStatus !== 'IN_PROGRESS' || submitting}
                        onClick={() => handleKeyPress(key)}
                        className={`font-mono font-bold uppercase transition-all border-2 border-[#111111] shadow-[2px_2px_0px_#111111] active:translate-x-0.5 active:translate-y-0.5 btn-tactile ${
                          isSpecial ? 'px-3 sm:px-4 text-xs bg-[#00B4E6] text-white hover:bg-black' : 'w-8 sm:w-10 h-11 text-sm sm:text-base'
                        } ${keyClass}`}
                      >
                        {displayLabel}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* RESULT COMPACT PANEL (Appears on Win/Loss) */}
            {gameStatus !== 'IN_PROGRESS' && (
              <div className="w-full max-w-md bg-white border-2 border-[#111111] shadow-[8px_8px_0px_#111111] p-6 sm:p-8 relative text-center -rotate-1 mb-8 animate-fadeIn">
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-black uppercase border border-[#111111] rotate-1">
                  GAME DISPATCH
                </span>

                <h3 className="font-serif text-3xl font-black uppercase text-[#111111] mb-2 mt-2">
                  {gameStatus === 'SOLVED' ? 'YOU GOT IT! ⚡' : 'THE WORD GOT AWAY.'}
                </h3>

                <p className="font-mono text-xs uppercase font-bold text-[#00B4E6] mb-6">
                  {gameStatus === 'SOLVED' ? `${guesses.length} GUESSES • TIME ${formatTimer(elapsedSeconds)}` : '6 GUESSES ATTEMPTED'}
                </p>

                {gameResultDetails?.rank && (
                  <div className="inline-block px-4 py-2 bg-[#F5B800] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] font-mono text-xs font-black text-[#111111] mb-6">
                    YOUR RESULT: #{gameResultDetails.rank} TODAY
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={handleShareResult}
                    className="px-5 py-2.5 bg-[#00B4E6] text-white font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-black transition-colors flex items-center justify-center gap-2 btn-tactile"
                  >
                    <Share2 className="w-4 h-4" />
                    SHARE RESULT
                  </button>
                  <button
                    onClick={() => {
                      const el = document.getElementById('leaderboard-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 bg-[#F5B800] text-[#111111] font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-[#E53A27] hover:text-white transition-colors btn-tactile"
                  >
                    VIEW LEADERBOARD
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: DICTIONARY CLIPPING & LEADERBOARD */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* ==================================================
                WORD DEFINITION / LITERARY CONTEXT CLIPPING
                ================================================== */}
            {dictionaryInfo ? (
              <div className="bg-white border-2 border-[#111111] p-6 sm:p-8 shadow-[8px_8px_0px_#111111] rotate-1 relative">
                {/* Tape strip */}
                <div className="absolute -top-3.5 left-8 w-24 h-6 bg-[#F5B800] border border-[#111111] -rotate-2 pointer-events-none" />

                <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3 mb-4">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#E53A27] font-black">
                    DICTIONARY CLIPPING
                  </span>
                  <span className="font-mono text-xs font-bold text-[#00B4E6] uppercase">
                    VOL. NHCE LIT
                  </span>
                </div>

                <div className="flex items-baseline gap-3 mb-2">
                  <h2 className="font-serif text-3xl font-black uppercase text-[#111111] tracking-tight">
                    {dictionaryInfo.word}
                  </h2>
                  <span className="font-serif italic text-sm text-[#5c403f] font-bold">
                    /{dictionaryInfo.part_of_speech}/
                  </span>
                </div>

                <p className="font-sans text-base text-[#111111] leading-relaxed mb-4">
                  “{dictionaryInfo.definition}”
                </p>

                {dictionaryInfo.example_sentence && (
                  <div className="p-4 bg-[#FAF3E0] border-2 border-[#111111] font-mono text-xs text-[#111111]">
                    <span className="font-bold text-[#E53A27] block mb-1">IN A SENTENCE:</span>
                    “{dictionaryInfo.example_sentence}”
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#EBDCBF] border-2 border-[#111111] p-6 shadow-[6px_6px_0px_#111111] flex items-center gap-3">
                <HelpCircle className="w-6 h-6 text-[#00B4E6] shrink-0" />
                <p className="font-sans text-xs text-[#111111] leading-relaxed">
                  Finish today's word game to unlock the official literary dictionary clipping and example sentence.
                </p>
              </div>
            )}

            {/* ==================================================
                LEADERBOARD SECTION
                ================================================== */}
            <div className="bg-white border-2 border-[#111111] p-6 sm:p-8 shadow-[8px_8px_0px_#111111]" id="leaderboard-section">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-[#111111] pb-4 mb-6">
                <div>
                  <div className="inline-block px-2.5 py-0.5 bg-[#E53A27] text-white font-mono text-[10px] font-bold uppercase border border-[#111111] -rotate-1 mb-1">
                    LIVE RANKINGS
                  </div>
                  <h3 className="font-serif text-2xl font-black uppercase text-[#111111]">
                    WHO'S GOT WORDS?
                  </h3>
                </div>

                {/* Leaderboard Period Tabs */}
                <div className="flex items-center p-1 bg-[#FAF3E0] border-2 border-[#111111]">
                  {['today', 'week', 'alltime'].map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setLeaderboardPeriod(p);
                        loadLeaderboard(p);
                      }}
                      className={`px-3 py-1 font-mono text-[10px] uppercase font-black transition-all ${
                        leaderboardPeriod === p
                          ? 'bg-[#111111] text-white shadow-[1px_1px_0px_#E53A27]'
                          : 'text-[#111111] hover:bg-[#F5B800]'
                      }`}
                    >
                      {p === 'today' ? 'TODAY' : p === 'week' ? 'THIS WEEK' : 'ALL TIME'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wordsmith Active Banner */}
              <div className="mb-6 p-3 bg-[#FAF3E0] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-between gap-2">
                <div className="font-mono text-xs text-[#111111]">
                  <span className="font-bold">STATUS: </span>
                  {playerName && playerUsn ? (
                    <span>Ranked as <strong className="text-[#E53A27] uppercase">{playerName}</strong> ({playerUsn})</span>
                  ) : (
                    <span className="text-[#E53A27] font-bold">Unregistered — Enter Name & USN to rank!</span>
                  )}
                </div>
                <button
                  onClick={() => {
                    setInputName(playerName);
                    setInputUsn(playerUsn);
                    setShowIdentityModal(true);
                  }}
                  className="px-2.5 py-1 bg-[#F5B800] border border-[#111111] font-mono text-[10px] uppercase font-bold text-[#111111] hover:bg-[#E53A27] hover:text-white transition-colors"
                >
                  {playerName && playerUsn ? 'Edit' : 'Register'}
                </button>
              </div>

              {/* Leaderboard Table List */}
              {leaderboardLoading ? (
                <div className="py-12 text-center font-mono text-xs uppercase font-bold text-[#111111] animate-pulse">
                  Tallying Wordsmith Scores...
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs uppercase text-[#5c403f] border-2 border-dashed border-[#111111]/30 p-4">
                  No records yet for this period. Be the first to solve today's word!
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {leaderboard.map((item) => (
                    <div
                      key={item.rank}
                      className={`p-3 border-2 border-[#111111] shadow-[3px_3px_0px_#111111] flex items-center justify-between gap-3 ${
                        item.rank === 1 ? 'bg-[#F5B800]' : item.rank === 2 ? 'bg-[#EBDCBF]' : 'bg-[#FAF3E0]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 bg-[#111111] text-white font-mono text-xs font-black flex items-center justify-center border border-[#111111]">
                          {String(item.rank).padStart(2, '0')}
                        </span>
                        <div>
                          <span className="font-mono text-xs font-extrabold uppercase text-[#111111] block leading-tight">
                            {item.player_name}
                          </span>
                          {item.player_usn ? (
                            <span className="font-mono text-[10px] text-[#E53A27] font-black uppercase tracking-wider block">
                              USN: {item.player_usn}
                            </span>
                          ) : null}
                          <span className="font-mono text-[10px] text-[#5c403f] uppercase font-bold">
                            {item.scheduled_date || 'TODAY'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="px-2 py-0.5 bg-[#E53A27] text-white font-mono text-[10px] font-bold uppercase border border-[#111111] inline-block mb-0.5">
                          {item.attempts} GUESSES
                        </span>
                        <span className="font-mono text-[10px] font-extrabold text-[#00B4E6] block">
                          TIME {formatTimer(Math.round((item.completion_time_ms || 0) / 1000))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* ==================================================
          USN & NAME REGISTRATION MODAL
          ================================================== */}
      {showIdentityModal && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF3E0] border-4 border-[#111111] shadow-[8px_8px_0px_#111111] max-w-md w-full p-6 sm:p-8 relative animate-fadeIn">
            <div className="inline-block px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-black uppercase border-2 border-[#111111] -rotate-1 mb-4 shadow-[2px_2px_0px_#111111]">
              LEADERBOARD REGISTRATION ★
            </div>

            <h3 className="font-serif text-3xl font-black uppercase text-[#111111] tracking-tight mb-2">
              ENTER WORDSMITH INFO
            </h3>

            <p className="font-sans text-sm text-[#5c403f] leading-relaxed mb-6 font-medium">
              Before guessing your words, enter your <strong>Full Name</strong> and <strong>College USN</strong> so your solve score updates directly on the live leaderboard.
            </p>

            <form onSubmit={handleSaveIdentity} className="space-y-4">
              <div>
                <label className="block font-mono text-xs font-black uppercase text-[#111111] mb-1">
                  FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#111111] font-mono text-sm text-[#111111] shadow-[2px_2px_0px_#111111] focus:outline-none focus:bg-[#FFFDE6]"
                  autoFocus
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-black uppercase text-[#111111] mb-1">
                  COLLEGE USN *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your USN"
                  value={inputUsn}
                  onChange={(e) => setInputUsn(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#111111] font-mono text-sm text-[#111111] shadow-[2px_2px_0px_#111111] focus:outline-none focus:bg-[#FFFDE6] uppercase tracking-wider"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleCancelIdentity}
                  className="sm:w-1/3 py-3 bg-white hover:bg-[#EBDCBF] text-[#111111] font-mono text-xs uppercase font-black border-2 border-[#111111] shadow-[4px_4px_0px_#111111] active:translate-x-0.5 active:translate-y-0.5 transition-all text-center"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="sm:flex-1 py-3 bg-[#F5B800] hover:bg-[#00B4E6] hover:text-white text-[#111111] font-mono text-xs uppercase font-black border-2 border-[#111111] shadow-[4px_4px_0px_#111111] active:translate-x-0.5 active:translate-y-0.5 transition-all text-center"
                >
                  START GUESSING WORDS →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
