import { withBase } from '../utils/paths';
import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2, CheckCircle, Clock, Upload, Check, Loader2, Trophy, Star, FileText, ArrowUp, ArrowDown } from 'lucide-react';

const ACADEMIC_YEAR_OPTIONS = [
  '2027 - 2028',
  '2026 - 2027',
  '2025 - 2026',
  '2024 - 2025',
  '2023 - 2024',
  '2022 - 2023'
];

const CATEGORY_OPTIONS = ['Debate', 'MUN', 'Poetry', 'Quiz', 'Writing', 'Open Mic', 'General'];

export const AdminAchievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    award_title: '1st Place',
    event_name: '',
    recipients: '',
    academic_year: '2026 - 2027',
    achievement_date: '',
    category: 'Debate',
    description: '',
    image_url: '',
    report_pdf_url: '',
    is_featured: false,
    status: 'published',
    display_order: 0
  });

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/achievements/admin/all');
      setAchievements(data.achievements || []);
    } catch (err) {
      addToast(err.message || 'Failed to load achievements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file (PNG, JPG, WEBP)', 'error');
      return;
    }

    setUploading(true);
    try {
      const dataForm = new FormData();
      dataForm.append('file', file);
      dataForm.append('alt_text', `Achievement: ${formData.title || 'Club Achievement'}`);
      const res = await api.upload('/api/media/upload', dataForm);
      if (res?.media?.url) {
        setFormData((prev) => ({ ...prev, image_url: res.media.url }));
        addToast('Achievement photo uploaded!', 'success');
      }
    } catch (err) {
      addToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handlePdfUpload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      addToast('Please upload a PDF file (.pdf)', 'error');
      return;
    }

    setUploadingPdf(true);
    try {
      const dataForm = new FormData();
      dataForm.append('file', file);
      dataForm.append('alt_text', `Achievement Report PDF: ${formData.title || 'Achievement'}`);
      const res = await api.upload('/api/media/upload', dataForm);
      if (res?.media?.url) {
        setFormData((prev) => ({ ...prev, report_pdf_url: res.media.url }));
        addToast('Achievement report PDF uploaded!', 'success');
      }
    } catch (err) {
      addToast(err.message || 'PDF upload failed', 'error');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleReorder = async (item, direction) => {
    const yearGroup = achievements.filter((a) => a.academic_year === item.academic_year);
    const idx = yearGroup.findIndex((a) => a.id === item.id);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= yearGroup.length) return;

    const reordered = [...yearGroup];
    [reordered[idx], reordered[targetIdx]] = [reordered[targetIdx], reordered[idx]];

    try {
      await Promise.all(
        reordered.map((a, i) =>
          api.put(`/api/achievements/${a.id}`, { display_order: i + 1 })
        )
      );
      addToast('Achievement order updated', 'success');
      loadAchievements();
    } catch (err) {
      addToast('Failed to reorder achievements', 'error');
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      award_title: '1st Place',
      event_name: '',
      recipients: '',
      academic_year: '2026 - 2027',
      achievement_date: '',
      category: 'Debate',
      description: '',
      image_url: '',
      report_pdf_url: '',
      is_featured: false,
      status: 'published',
      display_order: 0
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      award_title: item.award_title || 'Winner',
      event_name: item.event_name || '',
      recipients: item.recipients || '',
      academic_year: item.academic_year || '2026 - 2027',
      achievement_date: item.achievement_date || '',
      category: item.category || 'Debate',
      description: item.description || '',
      image_url: item.image_url || '',
      report_pdf_url: item.report_pdf_url || '',
      is_featured: item.is_featured === 1,
      status: item.status || 'published',
      display_order: item.display_order || 0
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/api/achievements/${editingItem.id}`, formData);
        addToast('Achievement updated successfully', 'success');
      } else {
        await api.post('/api/achievements', formData);
        addToast('Achievement published successfully', 'success');
      }
      setModalOpen(false);
      loadAchievements();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await api.delete(`/api/achievements/${id}`);
      addToast('Achievement deleted', 'success');
      loadAchievements();
    } catch (err) {
      addToast(err.message || 'Failed to delete achievement', 'error');
    }
  };

  const toggleStatus = async (item) => {
    const newStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/api/achievements/${item.id}`, { status: newStatus });
      addToast(`Achievement set to ${newStatus}`, 'info');
      loadAchievements();
    } catch (err) {
      addToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Achievements Management</h3>
          <p className="text-xs text-slate-500">Post competition wins, club awards, MUN gavels, and milestones</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Post Achievement
        </button>
      </div>

      {/* Achievements Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Achievements...</div>
        ) : achievements.length === 0 ? (
          <div className="text-center py-12 text-slate-400 font-medium">
            No achievements posted yet. Click "Post Achievement" to add the first one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4">Photo</th>
                  <th className="py-3 px-4">Achievement</th>
                  <th className="py-3 px-4">Award</th>
                  <th className="py-3 px-4">Recipients</th>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {achievements.map((item) => {
                  const yearGroup = achievements.filter((a) => a.academic_year === item.academic_year);
                  const posInYear = yearGroup.findIndex((a) => a.id === item.id);
                  return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4">
                      {item.image_url ? (
                        <img
                          src={withBase(item.image_url)}
                          alt={item.title}
                          className="w-12 h-12 object-cover rounded border border-slate-300"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded flex items-center justify-center text-amber-600">
                          <Trophy className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{item.title}</span>
                        {item.is_featured === 1 && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                      </div>
                      {item.event_name && (
                        <span className="text-[11px] text-slate-500 block">{item.event_name}</span>
                      )}
                      {item.report_pdf_url && (
                        <a
                          href={withBase(item.report_pdf_url)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-red-600 hover:text-red-700 font-mono mt-0.5"
                        >
                          <FileText className="w-3 h-3 inline" /> Report PDF
                        </a>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded font-bold">
                        {item.award_title}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 max-w-[180px] truncate">{item.recipients}</td>
                    <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">{item.academic_year}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleStatus(item)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                          item.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        {item.status === 'published' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {item.status.toUpperCase()}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                      <button
                        onClick={() => handleReorder(item, 'up')}
                        disabled={posInYear <= 0}
                        title="Move Up"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorder(item, 'down')}
                        disabled={posInYear >= yearGroup.length - 1}
                        title="Move Down"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(item)}
                        title="Edit Achievement"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        title="Delete Achievement"
                        className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-900">
                {editingItem ? 'Edit Achievement' : 'Post New Achievement'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Image Upload */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700 uppercase">Achievement Photo (Optional)</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-lg p-4 text-center cursor-pointer transition-all"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                    }}
                  />
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2 text-slate-900">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="font-mono font-bold">Uploading Photo...</span>
                    </div>
                  ) : formData.image_url ? (
                    <div className="flex items-center gap-4 text-left">
                      <img
                        src={withBase(formData.image_url)}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded border border-slate-300"
                      />
                      <div>
                        <div className="flex items-center gap-1 text-emerald-600 font-bold">
                          <Check className="w-4 h-4" /> Photo Selected
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono truncate max-w-xs">{formData.image_url}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-slate-900 text-white text-[10px] font-mono rounded">
                          Click to replace
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-slate-600">
                      <Upload className="w-5 h-5" />
                      <span>Click to upload award or team photo</span>
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Or paste direct image URL (https://...)"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded font-mono text-slate-700"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Achievement Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Best Delegation at Bangalore Intercollegiate MUN"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium text-slate-900"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Award / Position *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1st Place, Best Delegate, Gold Medal"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.award_title}
                    onChange={(e) => setFormData({ ...formData, award_title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Competition / Host Event</label>
                  <input
                    type="text"
                    placeholder="e.g. National Parliamentary Debate 2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.event_name}
                    onChange={(e) => setFormData({ ...formData, event_name: e.target.value })}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Recipients / Winners *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Club Debate Team / Member Names"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.recipients}
                    onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Academic Year *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                  >
                    {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Category *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Date (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. OCTOBER 2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.achievement_date}
                    onChange={(e) => setFormData({ ...formData, achievement_date: e.target.value })}
                  />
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

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Official Achievement Report PDF (Optional)</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handlePdfUpload(e.target.files[0]);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => pdfInputRef.current?.click()}
                      disabled={uploadingPdf}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 text-white font-bold rounded hover:bg-slate-800 transition-colors shrink-0 disabled:opacity-50"
                    >
                      {uploadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>{uploadingPdf ? 'Uploading PDF...' : 'Upload PDF'}</span>
                    </button>
                    <input
                      type="text"
                      placeholder="/uploads/achievement-report.pdf"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded font-mono text-xs"
                      value={formData.report_pdf_url}
                      onChange={(e) => setFormData({ ...formData, report_pdf_url: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Description / Story *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe the achievement, competition highlights, and significance..."
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                  <input
                    id="achievement-featured"
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                  />
                  <label htmlFor="achievement-featured" className="font-bold text-slate-700 cursor-pointer">
                    Mark as Featured Achievement
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white font-bold rounded hover:bg-slate-800"
                >
                  Save Achievement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
