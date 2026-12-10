import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const AdminNHMUN = () => {
  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commModalOpen, setCommModalOpen] = useState(false);
  const [selectedEditionId, setSelectedEditionId] = useState(null);
  const [editingCommittee, setEditingCommittee] = useState(null);
  const { addToast } = useToast();

  const [commForm, setCommForm] = useState({
    name: '',
    code: '',
    delegate_count: '',
    description: '',
    agenda: '',
    moderator_info: '',
    badge_type: 'PRIMARY'
  });

  useEffect(() => {
    loadNHMUNData();
  }, []);

  const loadNHMUNData = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/nhmun/admin/all');
      setEditions(data.editions || []);
      if (data.editions && data.editions.length > 0) {
        setSelectedEditionId(data.editions[0].id);
      }
    } catch (err) {
      addToast('Failed to load NHMUN data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateCommittee = (editionId) => {
    setSelectedEditionId(editionId);
    setEditingCommittee(null);
    setCommForm({
      name: '',
      code: '',
      delegate_count: '80 DELEGATES',
      description: '',
      agenda: '',
      moderator_info: '',
      badge_type: 'PRIMARY'
    });
    setCommModalOpen(true);
  };

  const openEditCommittee = (comm) => {
    setEditingCommittee(comm);
    setCommForm({
      name: comm.name || '',
      code: comm.code || '',
      delegate_count: comm.delegate_count || '',
      description: comm.description || '',
      agenda: comm.agenda || '',
      moderator_info: comm.moderator_info || '',
      badge_type: comm.badge_type || 'PRIMARY'
    });
    setCommModalOpen(true);
  };

  const handleSaveCommittee = async (e) => {
    e.preventDefault();
    try {
      if (editingCommittee) {
        await api.put(`/api/nhmun/committee/${editingCommittee.id}`, commForm);
        addToast('MUN Committee updated', 'success');
      } else {
        await api.post('/api/nhmun/committee', { ...commForm, edition_id: selectedEditionId });
        addToast('MUN Committee created', 'success');
      }
      setCommModalOpen(false);
      loadNHMUNData();
    } catch (err) {
      addToast(err.message || 'Failed to save committee', 'error');
    }
  };

  const handleDeleteCommittee = async (id, name) => {
    if (!window.confirm(`Delete MUN committee "${name}"?`)) return;
    try {
      await api.delete(`/api/nhmun/committee/${id}`);
      addToast('MUN Committee deleted', 'success');
      loadNHMUNData();
    } catch (err) {
      addToast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">NHMUN Summit Management</h3>
          <p className="text-xs text-slate-500">Manage Model United Nations editions, committees, and agendas</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 font-medium">Loading NHMUN Command Center Data...</div>
      ) : (
        editions.map((ed) => (
          <div key={ed.id} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-lg text-slate-900">{ed.title} ({ed.year})</h4>
                <p className="text-xs text-slate-500">{ed.description}</p>
              </div>
              <button
                onClick={() => openCreateCommittee(ed.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Committee
              </button>
            </div>

            {/* Committee List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ed.committees && ed.committees.map((comm) => (
                <div key={comm.id} className="p-4 bg-slate-50 border border-slate-200 rounded flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs font-bold text-blue-600 px-2 py-0.5 bg-blue-50 border border-blue-200 rounded">
                        {comm.code}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">{comm.delegate_count}</span>
                    </div>
                    <h5 className="font-bold text-sm text-slate-900">{comm.name}</h5>
                    <p className="text-xs text-slate-600 mt-1">{comm.description}</p>
                    <div className="text-[11px] font-medium text-slate-500 mt-2 font-mono">
                      Agenda: {comm.agenda}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-200">
                    <button onClick={() => openEditCommittee(comm)} className="p-1 text-slate-600 hover:text-slate-900">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteCommittee(comm.id, comm.name)} className="p-1 text-slate-600 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {commModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-900">
                {editingCommittee ? 'Edit MUN Committee' : 'Add MUN Committee'}
              </h3>
              <button onClick={() => setCommModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <form onSubmit={handleSaveCommittee} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Committee Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GENERAL ASSEMBLY"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                  value={commForm.name}
                  onChange={(e) => setCommForm({ ...commForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Code / House *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UNGA - DISEC"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                  value={commForm.code}
                  onChange={(e) => setCommForm({ ...commForm, code: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Delegate Count Badge</label>
                <input
                  type="text"
                  placeholder="e.g. 80 DELEGATES"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                  value={commForm.delegate_count}
                  onChange={(e) => setCommForm({ ...commForm, delegate_count: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                  value={commForm.description}
                  onChange={(e) => setCommForm({ ...commForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Agenda Topic *</label>
                <textarea
                  rows={2}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                  value={commForm.agenda}
                  onChange={(e) => setCommForm({ ...commForm, agenda: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Moderator / Chair Info</label>
                <input
                  type="text"
                  placeholder="e.g. CHAIR CO-DIRECTORATE"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                  value={commForm.moderator_info}
                  onChange={(e) => setCommForm({ ...commForm, moderator_info: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setCommModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white font-bold rounded">
                  Save Committee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
