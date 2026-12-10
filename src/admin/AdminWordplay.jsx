import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2, ShieldAlert, Sparkles, Calendar, CheckCircle2, AlertTriangle, Eye, EyeOff } from 'lucide-react';

export const AdminWordplay = () => {
  const { addToast } = useToast();
  
  const [activeTab, setActiveTab] = useState('words'); // 'words' | 'stats'
  const [loading, setLoading] = useState(true);
  const [words, setWords] = useState([]);
  const [todayDate, setTodayDate] = useState('');
  
  // Stats state
  const [statsData, setStatsData] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState(null);
  const [formData, setFormData] = useState({
    word: '',
    definition: '',
    part_of_speech: 'noun',
    example_sentence: '',
    difficulty: 'MEDIUM',
    scheduled_date: new Date().toISOString().split('T')[0],
    published: 1
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'words') {
        const data = await api.get('/api/wordplay/admin/words');
        setWords(data.words || []);
        setTodayDate(data.today_date);
      } else {
        const data = await api.get('/api/wordplay/admin/stats');
        setStatsData(data);
      }
    } catch (err) {
      console.error('Failed to load admin wordplay data:', err);
      addToast('Failed to load Wordplay admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (wordItem = null) => {
    if (wordItem) {
      setEditingWord(wordItem);
      setFormData({
        word: wordItem.word,
        definition: wordItem.definition,
        part_of_speech: wordItem.part_of_speech,
        example_sentence: wordItem.example_sentence,
        difficulty: wordItem.difficulty,
        scheduled_date: wordItem.scheduled_date,
        published: wordItem.published
      });
    } else {
      setEditingWord(null);
      setFormData({
        word: '',
        definition: '',
        part_of_speech: 'noun',
        example_sentence: '',
        difficulty: 'MEDIUM',
        scheduled_date: new Date().toISOString().split('T')[0],
        published: 1
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.word || !formData.definition || !formData.scheduled_date) {
      addToast('Word, definition, and date are required', 'error');
      return;
    }

    try {
      if (editingWord) {
        await api.put(`/api/wordplay/admin/words/${editingWord.id}`, formData);
        addToast('Daily word updated successfully', 'success');
      } else {
        await api.post('/api/wordplay/admin/words', formData);
        addToast('New daily word scheduled successfully', 'success');
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      addToast(err.message || 'Failed to save word', 'error');
    }
  };

  const handleDelete = async (id, wordText) => {
    if (!window.confirm(`Are you sure you want to delete the daily word "${wordText}"?`)) return;

    try {
      await api.delete(`/api/wordplay/admin/words/${id}`);
      addToast('Daily word deleted', 'info');
      loadData();
    } catch (err) {
      addToast('Failed to delete daily word', 'error');
    }
  };

  const handleFlagGame = async (gameId, currentFlagged) => {
    try {
      await api.post('/api/wordplay/admin/flag', {
        game_id: gameId,
        flagged: !currentFlagged
      });
      addToast(currentFlagged ? 'Result unflagged' : 'Result flagged as suspicious', 'info');
      loadData();
    } catch (err) {
      addToast('Failed to update result flag', 'error');
    }
  };

  const handleRemoveGame = async (gameId) => {
    if (!window.confirm('Are you sure you want to permanently remove this score result from the leaderboard?')) return;

    try {
      await api.post('/api/wordplay/admin/flag', {
        game_id: gameId,
        remove: true
      });
      addToast('Score result removed', 'info');
      loadData();
    } catch (err) {
      addToast('Failed to remove score result', 'error');
    }
  };

  const todayWordItem = words.find(w => w.scheduled_date === todayDate);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="font-mono text-xs uppercase text-amber-400 font-bold">CMS CONTROL // WORDPLAY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">
            Daily Literary Wordplay Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Schedule daily words, inspect dictionary definitions, and review live player statistics & leaderboards.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1 bg-slate-900 border border-slate-700 rounded-md">
          <button
            onClick={() => setActiveTab('words')}
            className={`px-4 py-2 font-mono text-xs uppercase font-bold rounded ${
              activeTab === 'words' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Daily Words
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 font-mono text-xs uppercase font-bold rounded ${
              activeTab === 'stats' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Stats & Leaderboard
          </button>
        </div>
      </div>

      {/* TODAY'S WORD LIVE CONTROL CARD */}
      {todayWordItem && (
        <div className="p-6 bg-gradient-to-r from-slate-900 to-rose-950 border-2 border-rose-500/50 rounded-lg shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 bg-emerald-500 text-slate-950 font-mono text-xs font-black uppercase rounded">
                ● LIVE TODAY ({todayDate})
              </span>
              <span className="text-xs font-mono text-slate-300">
                Difficulty: {todayWordItem.difficulty}
              </span>
            </div>
            <h2 className="font-serif text-3xl font-bold text-white uppercase tracking-wider">
              {todayWordItem.word} <span className="text-sm font-sans italic text-slate-400 font-normal">({todayWordItem.part_of_speech})</span>
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl italic">
              “{todayWordItem.definition}”
            </p>
          </div>

          <button
            onClick={() => {
              if (window.confirm('⚠️ WARNING: Editing today\'s live word while players are actively submitting guesses may affect live sessions. Proceed to edit?')) {
                handleOpenModal(todayWordItem);
              }
            }}
            className="px-4 py-2.5 bg-rose-600 text-white font-mono text-xs font-bold uppercase rounded border border-rose-400 hover:bg-rose-700 transition flex items-center gap-2 shrink-0"
          >
            <Edit className="w-4 h-4" />
            Edit Today's Word
          </button>
        </div>
      )}

      {/* TAB 1: DAILY WORDS QUEUE */}
      {activeTab === 'words' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white font-serif">Scheduled Word Queue</h2>
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2.5 bg-rose-600 text-white font-mono text-xs font-bold uppercase rounded hover:bg-rose-700 transition flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              Schedule New Word
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 font-mono text-sm animate-pulse">
              Loading word queue...
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-xl">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-800 text-slate-400 font-mono text-xs uppercase border-b border-slate-700">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Word</th>
                    <th className="p-4">Part of Speech</th>
                    <th className="p-4">Difficulty</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {words.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/50 transition">
                      <td className="p-4 font-mono font-bold text-white">{item.scheduled_date}</td>
                      <td className="p-4 font-serif font-bold text-lg text-rose-400 uppercase">{item.word}</td>
                      <td className="p-4 text-slate-400 italic">{item.part_of_speech}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-slate-300 rounded">
                          {item.difficulty}
                        </span>
                      </td>
                      <td className="p-4">
                        {item.published ? (
                          <span className="text-emerald-400 text-xs font-mono font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Published
                          </span>
                        ) : (
                          <span className="text-amber-400 text-xs font-mono font-bold">Draft</span>
                        )}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenModal(item)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.word)}
                          className="p-1.5 bg-rose-950 hover:bg-rose-900 text-rose-400 rounded transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: STATS & LEADERBOARD AUDIT */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          {loading ? (
            <div className="py-12 text-center text-slate-400 font-mono text-sm animate-pulse">
              Computing solver metrics...
            </div>
          ) : statsData && (
            <>
              {/* Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg">
                  <span className="text-slate-400 text-xs font-mono font-bold uppercase block mb-1">TOTAL PLAYERS TODAY</span>
                  <span className="text-3xl font-black text-white font-serif">{statsData.stats.total_players}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg">
                  <span className="text-slate-400 text-xs font-mono font-bold uppercase block mb-1">SOLVED PUZZLES</span>
                  <span className="text-3xl font-black text-emerald-400 font-serif">{statsData.stats.solved_count}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg">
                  <span className="text-slate-400 text-xs font-mono font-bold uppercase block mb-1">AVG ATTEMPTS</span>
                  <span className="text-3xl font-black text-amber-400 font-serif">{statsData.stats.avg_attempts}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg">
                  <span className="text-slate-400 text-xs font-mono font-bold uppercase block mb-1">AVG TIME (SEC)</span>
                  <span className="text-3xl font-black text-blue-400 font-serif">
                    {Math.round(statsData.stats.avg_time_ms / 1000)}s
                  </span>
                </div>
              </div>

              {/* Games Audit Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white font-serif">Recent Game Submissions & Integrity Audit</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800 text-slate-400 font-mono text-xs uppercase border-b border-slate-700">
                      <tr>
                        <th className="p-3">Player</th>
                        <th className="p-3">Word / Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Attempts</th>
                        <th className="p-3">Solving Time</th>
                        <th className="p-3 text-right">Integrity Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {statsData.games.map((g) => (
                        <tr key={g.id} className={g.flagged ? 'bg-amber-950/20' : 'hover:bg-slate-800/50'}>
                          <td className="p-3 font-mono font-bold text-white">{g.player_name}</td>
                          <td className="p-3 font-mono text-xs text-slate-400">{g.word} ({g.scheduled_date})</td>
                          <td className="p-3">
                            {g.solved ? (
                              <span className="text-emerald-400 text-xs font-mono font-bold">SOLVED</span>
                            ) : (
                              <span className="text-rose-400 text-xs font-mono font-bold">FAILED</span>
                            )}
                          </td>
                          <td className="p-3 font-mono">{g.attempts} / 6</td>
                          <td className="p-3 font-mono">{Math.round((g.completion_time_ms || 0) / 1000)}s</td>
                          <td className="p-3 text-right space-x-2">
                            <button
                              onClick={() => handleFlagGame(g.id, g.flagged)}
                              className={`px-2.5 py-1 text-xs font-mono font-bold rounded border ${
                                g.flagged
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-amber-950 hover:text-amber-400'
                              }`}
                            >
                              {g.flagged ? 'FLAGGED' : 'FLAG'}
                            </button>
                            <button
                              onClick={() => handleRemoveGame(g.id)}
                              className="px-2.5 py-1 text-xs font-mono font-bold bg-rose-950 text-rose-400 border border-rose-800 rounded hover:bg-rose-900"
                            >
                              REMOVE
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* CREATE / EDIT WORD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-slate-700 rounded-lg max-w-xl w-full p-6 shadow-2xl space-y-5 relative">
            <h3 className="text-xl font-bold text-white font-serif">
              {editingWord ? 'Edit Daily Word' : 'Schedule New Daily Word'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase text-slate-400 mb-1">5-Letter Word *</label>
                  <input
                    type="text"
                    maxLength={5}
                    required
                    value={formData.word}
                    onChange={(e) => setFormData({ ...formData, word: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white font-mono font-bold uppercase rounded focus:border-rose-500 outline-none"
                    placeholder="PROSE"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-slate-400 mb-1">Scheduled Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white font-mono rounded focus:border-rose-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase text-slate-400 mb-1">Part of Speech</label>
                  <select
                    value={formData.part_of_speech}
                    onChange={(e) => setFormData({ ...formData, part_of_speech: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white font-mono rounded focus:border-rose-500 outline-none"
                  >
                    <option value="noun">noun</option>
                    <option value="verb">verb</option>
                    <option value="adjective">adjective</option>
                    <option value="adverb">adverb</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-slate-400 mb-1">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white font-mono rounded focus:border-rose-500 outline-none"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                    <option value="EXPERT">EXPERT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-slate-400 mb-1">Definition *</label>
                <textarea
                  rows={2}
                  required
                  value={formData.definition}
                  onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white font-sans text-sm rounded focus:border-rose-500 outline-none"
                  placeholder="Written or spoken language in its ordinary form..."
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-slate-400 mb-1">Example Sentence</label>
                <textarea
                  rows={2}
                  value={formData.example_sentence}
                  onChange={(e) => setFormData({ ...formData, example_sentence: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white font-sans text-sm rounded focus:border-rose-500 outline-none"
                  placeholder="She preferred writing raw prose over traditional free verse poetry."
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="pub-check"
                  checked={formData.published === 1}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked ? 1 : 0 })}
                  className="w-4 h-4 accent-rose-600 rounded"
                />
                <label htmlFor="pub-check" className="font-mono text-xs uppercase text-slate-300 font-bold">
                  Published & Ready for Game Play
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-mono text-xs font-bold uppercase rounded hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 text-white font-mono text-xs font-bold uppercase rounded hover:bg-rose-700"
                >
                  Save Word
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
