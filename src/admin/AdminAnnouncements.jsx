import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnc, setEditingAnc] = useState(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    cta_text: '',
    cta_url: '',
    status: 'active'
  });

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/announcements/admin/all');
      setAnnouncements(data.announcements || []);
    } catch (err) {
      addToast('Failed to load announcements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingAnc(null);
    setFormData({
      title: '',
      message: '',
      cta_text: 'REGISTER NOW',
      cta_url: '',
      status: 'active'
    });
    setModalOpen(true);
  };

  const openEditModal = (anc) => {
    setEditingAnc(anc);
    setFormData({
      title: anc.title || '',
      message: anc.message || '',
      cta_text: anc.cta_text || '',
      cta_url: anc.cta_url || '',
      status: anc.status || 'active'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAnc) {
        await api.put(`/api/announcements/${editingAnc.id}`, formData);
        addToast('Announcement updated', 'success');
      } else {
        await api.post('/api/announcements', formData);
        addToast('Announcement created', 'success');
      }
      setModalOpen(false);
      loadAnnouncements();
    } catch (err) {
      addToast(err.message || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete announcement "${title}"?`)) return;
    try {
      await api.delete(`/api/announcements/${id}`);
      addToast('Announcement deleted', 'success');
      loadAnnouncements();
    } catch (err) {
      addToast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Announcements System</h3>
          <p className="text-xs text-slate-500">Manage active site notices and callouts across public pages</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Announcement
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Announcements...</div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-12 text-slate-400 font-medium">No announcements recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Message</th>
                  <th className="py-3 px-4">CTA Action</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {announcements.map((anc) => (
                  <tr key={anc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{anc.title}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{anc.message}</td>
                    <td className="py-3 px-4 font-bold text-primary">{anc.cta_text}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold rounded">
                        {anc.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button onClick={() => openEditModal(anc)} className="p-1.5 text-slate-600 hover:text-slate-900 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(anc.id, anc.title)} className="p-1.5 text-slate-600 hover:text-red-600 rounded">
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
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-900">{editingAnc ? 'Edit Announcement' : 'New Announcement'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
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
                <label className="block font-bold text-slate-700 uppercase mb-1">Notice Message *</label>
                <textarea
                  rows={3}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">CTA Text</label>
                  <input
                    type="text"
                    placeholder="e.g. REGISTER NOW"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.cta_text}
                    onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">CTA URL Target</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.cta_url}
                    onChange={(e) => setFormData({ ...formData, cta_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white font-bold rounded">
                  Save Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
