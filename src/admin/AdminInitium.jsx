import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const AdminInitium = () => {
  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEdition, setEditingEdition] = useState(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    title: 'INITIUM \'25',
    year: 2025,
    theme: 'National Literary Extravaganza',
    description: '',
    hero_poster_url: '',
    prize_categories_json: '',
    status: 'published'
  });

  useEffect(() => {
    loadEditions();
  }, []);

  const loadEditions = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/initium/admin/all');
      setEditions(data.editions || []);
    } catch (err) {
      addToast('Failed to load Initium editions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingEdition(null);
    setFormData({
      title: 'INITIUM \'26',
      year: 2026,
      theme: 'Rhetoric & Resonance',
      description: '',
      hero_poster_url: '',
      prize_categories_json: JSON.stringify([
        { name: 'THE GREAT DEBATE', bounty: '₹15,000 CASH' }
      ], null, 2),
      status: 'published'
    });
    setModalOpen(true);
  };

  const openEditModal = (ed) => {
    setEditingEdition(ed);
    let cats = ed.prize_categories_json;
    if (typeof cats === 'string') {
      try { cats = JSON.stringify(JSON.parse(cats), null, 2); } catch (e) {}
    }
    setFormData({
      title: ed.title || '',
      year: ed.year || 2025,
      theme: ed.theme || '',
      description: ed.description || '',
      hero_poster_url: ed.hero_poster_url || '',
      prize_categories_json: cats || '',
      status: ed.status || 'published'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let parsedCategories = [];
      if (formData.prize_categories_json) {
        try {
          parsedCategories = JSON.parse(formData.prize_categories_json);
        } catch (err) {
          addToast('Invalid JSON syntax for Prize Categories', 'error');
          return;
        }
      }

      const payload = { ...formData, prize_categories_json: parsedCategories };

      if (editingEdition) {
        await api.put(`/api/initium/${editingEdition.id}`, payload);
        addToast('Initium edition updated', 'success');
      } else {
        await api.post('/api/initium', payload);
        addToast('Initium edition created', 'success');
      }
      setModalOpen(false);
      loadEditions();
    } catch (err) {
      addToast(err.message || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete Initium edition "${title}"?`)) return;
    try {
      await api.delete(`/api/initium/${id}`);
      addToast('Initium edition deleted', 'success');
      loadEditions();
    } catch (err) {
      addToast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Initium Fest Editions</h3>
          <p className="text-xs text-slate-500">Manage annual flagship fest editions, prize bounties, and themes</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Initium Edition
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Initium Editions...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4">Edition Title</th>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Theme</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {editions.map((ed) => (
                  <tr key={ed.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{ed.title}</td>
                    <td className="py-3 px-4 font-bold text-slate-700">{ed.year}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{ed.theme}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold rounded">
                        {ed.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button onClick={() => openEditModal(ed)} className="p-1.5 text-slate-600 hover:text-slate-900 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(ed.id, ed.title)} className="p-1.5 text-slate-600 hover:text-red-600 rounded">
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-900">{editingEdition ? 'Edit Initium Edition' : 'New Initium Edition'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Year *</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Theme Tagline *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.theme}
                    onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Description *</label>
                  <textarea
                    rows={3}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Prize Categories (JSON Array)</label>
                  <textarea
                    rows={5}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono text-[11px]"
                    value={formData.prize_categories_json}
                    onChange={(e) => setFormData({ ...formData, prize_categories_json: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white font-bold rounded">
                  Save Edition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
