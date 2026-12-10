import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2, CheckCircle, Clock } from 'lucide-react';

export const AdminLiteraryWall = () => {
  const [pieces, setPieces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPiece, setEditingPiece] = useState(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    author_dept: '',
    category: 'POETRY',
    content: '',
    excerpt: '',
    publication_date: '',
    is_featured: false,
    status: 'published'
  });

  useEffect(() => {
    loadPieces();
  }, []);

  const loadPieces = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/literary-wall/admin/all');
      setPieces(data.pieces || []);
    } catch (err) {
      addToast('Failed to load literary pieces', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPiece(null);
    setFormData({
      title: '',
      author: '',
      author_dept: '',
      category: 'POETRY',
      content: '',
      excerpt: '',
      publication_date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase(),
      is_featured: false,
      status: 'published'
    });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingPiece(p);
    setFormData({
      title: p.title || '',
      author: p.author || '',
      author_dept: p.author_dept || '',
      category: p.category || 'POETRY',
      content: p.content || '',
      excerpt: p.excerpt || '',
      publication_date: p.publication_date || '',
      is_featured: p.is_featured === 1,
      status: p.status || 'published'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPiece) {
        await api.put(`/api/literary-wall/${editingPiece.id}`, formData);
        addToast('Literary piece updated', 'success');
      } else {
        await api.post('/api/literary-wall', formData);
        addToast('Literary piece created', 'success');
      }
      setModalOpen(false);
      loadPieces();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete piece "${title}"?`)) return;
    try {
      await api.delete(`/api/literary-wall/${id}`);
      addToast('Piece deleted', 'success');
      loadPieces();
    } catch (err) {
      addToast('Failed to delete piece', 'error');
    }
  };

  const toggleStatus = async (p) => {
    const newStatus = p.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/api/literary-wall/${p.id}`, { status: newStatus });
      addToast(`Piece state changed to ${newStatus}`, 'info');
      loadPieces();
    } catch (err) {
      addToast('Failed to change state', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Literary Wall Submissions</h3>
          <p className="text-xs text-slate-500">Manage student submissions, poetry, debate pieces, and editorial posts</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Literary Piece
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Literary Wall Entries...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Applause</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pieces.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{p.title}</td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{p.author} ({p.author_dept})</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-bold text-slate-700">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono">{p.publication_date}</td>
                    <td className="py-3 px-4 font-bold text-slate-700">👏 {p.applause_count || 0}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleStatus(p)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                          p.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : 'bg-amber-50 text-amber-700 border-amber-300'
                        }`}
                      >
                        {p.status === 'published' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {p.status.toUpperCase()}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button onClick={() => openEditModal(p)} className="p-1.5 text-slate-600 hover:text-slate-900 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.title)} className="p-1.5 text-slate-600 hover:text-red-600 rounded">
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
              <h3 className="font-bold text-base text-slate-900">{editingPiece ? 'Edit Literary Piece' : 'New Literary Piece'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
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
                  <label className="block font-bold text-slate-700 uppercase mb-1">Author Name *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Author Dept / Year</label>
                  <input
                    type="text"
                    placeholder="e.g. CSE 3rd Year"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.author_dept}
                    onChange={(e) => setFormData({ ...formData, author_dept: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Category *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="POETRY">POETRY</option>
                    <option value="DEBATE REFLECTION">DEBATE REFLECTION</option>
                    <option value="FLASH FICTION">FLASH FICTION</option>
                    <option value="MICRO HAIKU">MICRO HAIKU</option>
                    <option value="ESSAY">ESSAY</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Status</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Content Manuscript *</label>
                  <textarea
                    rows={6}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded font-serif text-sm"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white font-bold rounded">
                  Save Piece
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
