import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2, Upload, Loader2 } from 'lucide-react';

export const AdminGallery = () => {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [uploadingAlbumId, setUploadingAlbumId] = useState(null);
  const photoInputRef = useRef(null);
  const targetAlbumIdRef = useRef(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    date_str: '',
    description: '',
    cover_image_url: '',
    status: 'published'
  });

  useEffect(() => {
    loadAlbums();
  }, []);

  const loadAlbums = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/gallery/admin/all');
      setAlbums(data.albums || []);
    } catch (err) {
      addToast('Failed to load gallery albums', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingAlbum(null);
    setFormData({
      title: '',
      date_str: 'October 2024',
      description: '',
      cover_image_url: '',
      status: 'published'
    });
    setModalOpen(true);
  };

  const openEditModal = (alb) => {
    setEditingAlbum(alb);
    setFormData({
      title: alb.title || '',
      date_str: alb.date_str || '',
      description: alb.description || '',
      cover_image_url: alb.cover_image_url || '',
      status: alb.status || 'published'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAlbum) {
        await api.put(`/api/gallery/album/${editingAlbum.id}`, formData);
        addToast('Album updated', 'success');
      } else {
        await api.post('/api/gallery/album', formData);
        addToast('Album created', 'success');
      }
      setModalOpen(false);
      loadAlbums();
    } catch (err) {
      addToast(err.message || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete album "${title}"?`)) return;
    try {
      await api.delete(`/api/gallery/album/${id}`);
      addToast('Album deleted', 'success');
      loadAlbums();
    } catch (err) {
      addToast('Delete failed', 'error');
    }
  };

  const triggerPhotoUpload = (albumId) => {
    targetAlbumIdRef.current = albumId;
    photoInputRef.current?.click();
  };

  const handlePhotoUpload = async (files) => {
    const albumId = targetAlbumIdRef.current;
    if (!albumId || !files || files.length === 0) return;

    setUploadingAlbumId(albumId);
    try {
      for (const file of Array.from(files)) {
        const dataForm = new FormData();
        dataForm.append('file', file);
        dataForm.append('album_id', String(albumId));
        dataForm.append('alt_text', file.name.replace(/\.[^/.]+$/, ''));
        await api.upload('/api/media/upload', dataForm);
      }
      addToast(`Uploaded ${files.length} photo(s) to album!`, 'success');
      loadAlbums();
    } catch (err) {
      addToast(err.message || 'Photo upload failed', 'error');
    } finally {
      setUploadingAlbumId(null);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Gallery Albums</h3>
          <p className="text-xs text-slate-500">Manage photo albums and campus archives</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Album
        </button>
      </div>

      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handlePhotoUpload(e.target.files)}
      />

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Albums...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4">Album Title</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Photos Count</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {albums.map((alb) => (
                  <tr key={alb.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{alb.title}</td>
                    <td className="py-3 px-4 text-slate-600">{alb.date_str}</td>
                    <td className="py-3 px-4 font-bold text-slate-700">📸 {alb.photos?.length || 0}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold rounded">
                        {alb.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => triggerPhotoUpload(alb.id)}
                        disabled={uploadingAlbumId === alb.id}
                        title="Upload Photos to Album"
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 text-white text-[11px] font-bold rounded hover:bg-slate-800 disabled:opacity-50"
                      >
                        {uploadingAlbumId === alb.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>Add Photos</span>
                      </button>
                      <button onClick={() => openEditModal(alb)} className="p-1.5 text-slate-600 hover:text-slate-900 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(alb.id, alb.title)} className="p-1.5 text-slate-600 hover:text-red-600 rounded">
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
              <h3 className="font-bold text-base text-slate-900">{editingAlbum ? 'Edit Album' : 'New Album'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Album Title *</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Date String *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. October 2024"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                  value={formData.date_str}
                  onChange={(e) => setFormData({ ...formData, date_str: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Description</label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white font-bold rounded">
                  Save Album
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
