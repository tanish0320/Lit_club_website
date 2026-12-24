import { withBase } from '../utils/paths';
import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2, Upload, Image as ImageIcon, Check, X, Loader2, ArrowUp, ArrowDown, GripVertical } from 'lucide-react';

export const AdminCommittee = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [draggedRowIndex, setDraggedRowIndex] = useState(null);
  const { addToast } = useToast();

  // Drag & Drop / Upload state
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    academic_year: '2024-25',
    department: '',
    photograph_url: '',
    short_bio: '',
    quote: '',
    favorite_book: '',
    display_order: 0,
    status: 'active'
  });

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/committee/admin/all');
      setMembers(data.members || []);
    } catch (err) {
      addToast('Failed to load committee members', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingMember(null);
    setFormData({
      name: '',
      role: 'PRESIDENT // LIT CLUB',
      academic_year: '2024-25',
      department: 'CSE \'25',
      photograph_url: '',
      short_bio: '',
      quote: '',
      favorite_book: '',
      display_order: members.length + 1,
      status: 'active'
    });
    setModalOpen(true);
  };

  const openEditModal = (m) => {
    setEditingMember(m);
    setFormData({
      name: m.name || '',
      role: m.role || '',
      academic_year: m.academic_year || '2024-25',
      department: m.department || '',
      photograph_url: m.photograph_url || '',
      short_bio: m.short_bio || '',
      quote: m.quote || '',
      favorite_book: m.favorite_book || '',
      display_order: m.display_order || 0,
      status: m.status || 'active'
    });
    setModalOpen(true);
  };

  // Upload file helper
  const handleFileUpload = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file (PNG, JPG, WEBP, SVG)', 'error');
      return;
    }

    setUploading(true);
    try {
      const dataForm = new FormData();
      dataForm.append('file', file);
      dataForm.append('alt_text', `Committee Member Photo: ${formData.name || 'Member'}`);

      const res = await api.upload('/api/media/upload', dataForm);
      if (res && res.media && res.media.url) {
        setFormData((prev) => ({ ...prev, photograph_url: res.media.url }));
        addToast('Photo uploaded successfully! 📸', 'success');
      }
    } catch (err) {
      console.error('File upload error:', err);
      addToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Drag & Drop Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMember) {
        await api.put(`/api/committee/${editingMember.id}`, formData);
        addToast('Member profile updated', 'success');
      } else {
        await api.post('/api/committee', formData);
        addToast('Committee member created', 'success');
      }
      setModalOpen(false);
      loadMembers();
    } catch (err) {
      addToast(err.message || 'Save failed', 'error');
    }
  };

  const saveReorder = async (updatedList) => {
    const reordered = updatedList.map((m, idx) => ({ ...m, display_order: idx + 1 }));
    setMembers(reordered);
    try {
      await api.put('/api/committee/reorder', {
        items: reordered.map((m) => ({ id: m.id, display_order: m.display_order }))
      });
      addToast('Committee members display order updated', 'success');
    } catch (err) {
      addToast('Failed to update display order', 'error');
      loadMembers();
    }
  };

  const moveMember = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= members.length) return;
    const updated = [...members];
    const [movedItem] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, movedItem);
    saveReorder(updated);
  };

  const handleRowDragStart = (e, index) => {
    setDraggedRowIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleRowDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleRowDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedRowIndex === null || draggedRowIndex === targetIndex) return;
    const updated = [...members];
    const [movedItem] = updated.splice(draggedRowIndex, 1);
    updated.splice(targetIndex, 0, movedItem);
    setDraggedRowIndex(null);
    saveReorder(updated);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete committee member "${name}"?`)) return;
    try {
      await api.delete(`/api/committee/${id}`);
      addToast('Committee member deleted', 'success');
      loadMembers();
    } catch (err) {
      addToast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Executive Committee Members</h3>
          <p className="text-xs text-slate-500">Manage student executive cabinet polaroids, reorder display order, upload member photos, and edit bios</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Cabinet Member
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Executive Cabinet...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4 w-32">Display Order</th>
                  <th className="py-3 px-4">Photo</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Dept / Year</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m, index) => (
                  <tr
                    key={m.id}
                    draggable
                    onDragStart={(e) => handleRowDragStart(e, index)}
                    onDragOver={handleRowDragOver}
                    onDrop={(e) => handleRowDrop(e, index)}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      draggedRowIndex === index ? 'opacity-40 bg-slate-100' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <GripVertical className="w-4 h-4 text-slate-400 cursor-grab hover:text-slate-700 active:cursor-grabbing flex-shrink-0" title="Drag to reorder" />
                        <span className="font-mono font-bold text-xs bg-slate-100 border border-slate-300 text-slate-800 px-2 py-0.5 rounded min-w-[28px] text-center">
                          #{index + 1}
                        </span>
                        <div className="flex flex-col gap-0.5 ml-1">
                          <button
                            type="button"
                            onClick={() => moveMember(index, -1)}
                            disabled={index === 0}
                            className="p-0.5 text-slate-500 hover:text-slate-900 disabled:opacity-20 disabled:hover:text-slate-500 rounded hover:bg-slate-200"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMember(index, 1)}
                            disabled={index === members.length - 1}
                            className="p-0.5 text-slate-500 hover:text-slate-900 disabled:opacity-20 disabled:hover:text-slate-500 rounded hover:bg-slate-200"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      <img
                        src={withBase(m.photograph_url || 'https://via.placeholder.com/150')}
                        alt={m.name}
                        className="w-10 h-12 object-cover rounded border border-slate-300 bg-slate-100"
                      />
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{m.name}</td>
                    <td className="py-3 px-4 font-bold text-primary">{m.role}</td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{m.department}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold rounded">
                        {m.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button onClick={() => openEditModal(m)} className="p-1.5 text-slate-600 hover:text-slate-900 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(m.id, m.name)} className="p-1.5 text-slate-600 hover:text-red-600 rounded">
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
              <h3 className="font-bold text-base text-slate-900">
                {editingMember ? 'Edit Cabinet Member' : 'Add Cabinet Member'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* DRAG & DROP PHOTO UPLOAD ZONE */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700 uppercase">
                  Committee Member Photograph *
                </label>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-primary bg-primary/5 scale-[1.01]'
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />

                  {uploading ? (
                    <div className="flex flex-col items-center gap-2 text-primary">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="font-mono font-bold">Uploading Photo to Server...</span>
                    </div>
                  ) : formData.photograph_url ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 text-left">
                      <img
                        src={withBase(formData.photograph_url)}
                        alt="Preview"
                        className="w-20 h-24 object-cover rounded border-2 border-slate-900 shadow"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                          <Check className="w-4 h-4" /> Photo Uploaded / Set
                        </div>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs font-mono">
                          {formData.photograph_url}
                        </p>
                        <span className="inline-block px-2.5 py-1 bg-slate-900 text-white text-[10px] font-mono font-bold rounded uppercase hover:bg-primary">
                          Click or Drag to replace photo
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-600">
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-700">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Click to browse</span> or <span className="font-bold text-primary">drag and drop image file here</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        PNG, JPG, WEBP, or SVG up to 10MB
                      </span>
                    </div>
                  )}
                </div>

                {/* Direct URL Input Fallback */}
                <div className="pt-1">
                  <span className="text-[10px] text-slate-500 block mb-1 font-mono uppercase">
                    OR Paste direct image URL:
                  </span>
                  <input
                    type="text"
                    placeholder="https://..."
                    className="w-full px-3 py-1.5 border border-slate-300 rounded font-mono text-slate-700"
                    value={formData.photograph_url}
                    onChange={(e) => setFormData({ ...formData, photograph_url: e.target.value })}
                  />
                </div>
              </div>

              {/* FORM FIELDS */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PRESIDENT // LIT CLUB"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Department & Grad Year *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CSE '25"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Academic Year</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Personal Quote</label>
                  <input
                    type="text"
                    placeholder="e.g. Kafka wrote it, I just execute it."
                    className="w-full px-3 py-2 border border-slate-300 rounded font-serif italic"
                    value={formData.quote}
                    onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Short Bio *</label>
                  <textarea
                    rows={3}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.short_bio}
                    onChange={(e) => setFormData({ ...formData, short_bio: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Favorite Book</label>
                  <input
                    type="text"
                    placeholder="e.g. The Trial by Franz Kafka"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.favorite_book}
                    onChange={(e) => setFormData({ ...formData, favorite_book: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Display Order Position</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                  />
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                    Lower numbers appear first on the public website pages (1 = top position).
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white font-bold rounded hover:bg-slate-800">
                  Save Member Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
