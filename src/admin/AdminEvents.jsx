import { withBase } from '../utils/paths';
import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { EventDetailModal } from '../components/EventDetailModal';
import { Plus, Edit, Copy, Trash2, CheckCircle, Clock, Eye, Upload, Check, Loader2, Image as ImageIcon, FileText, ArrowUp, ArrowDown } from 'lucide-react';

export const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedPreviewEvent, setSelectedPreviewEvent] = useState(null);
  const { addToast } = useToast();

  // Drag & Drop / Upload State
  const [uploading, setUploading] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedYearFilter, setSelectedYearFilter] = useState('ALL');
  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    date_start: '',
    date_end: '',
    year: 2026,
    category: 'Debate',
    venue: '',
    short_description: '',
    full_description: '',
    poster_url: '',
    report_pdf_url: '',
    prize_info: '',
    rules: '',
    registration_link: '',
    is_featured: false,
    status: 'published',
    display_order: 0
  });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/events/admin/all');
      setEvents(data.events || []);
    } catch (err) {
      addToast(err.message || 'Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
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
      dataForm.append('alt_text', `Event Poster: ${formData.title || 'Event'}`);

      const res = await api.upload('/api/media/upload', dataForm);
      if (res && res.media && res.media.url) {
        setFormData((prev) => ({ ...prev, poster_url: res.media.url }));
        addToast('Event poster uploaded successfully! 🎨', 'success');
      }
    } catch (err) {
      console.error('File upload error:', err);
      addToast(err.message || 'Poster upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Upload Report PDF helper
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
      dataForm.append('alt_text', `Event Report PDF: ${formData.title || 'Event'}`);

      const res = await api.upload('/api/media/upload', dataForm);
      if (res && res.media && res.media.url) {
        setFormData((prev) => ({ ...prev, report_pdf_url: res.media.url }));
        addToast('Event report PDF uploaded successfully!', 'success');
      }
    } catch (err) {
      console.error('PDF upload error:', err);
      addToast(err.message || 'PDF upload failed', 'error');
    } finally {
      setUploadingPdf(false);
    }
  };

  // Move event up/down within its academic year
  const handleReorder = async (ev, direction) => {
    const yearGroup = events.filter((item) => item.year === ev.year);
    const idx = yearGroup.findIndex((item) => item.id === ev.id);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= yearGroup.length) return;

    const reordered = [...yearGroup];
    [reordered[idx], reordered[targetIdx]] = [reordered[targetIdx], reordered[idx]];

    try {
      await Promise.all(
        reordered.map((item, i) =>
          api.put(`/api/events/${item.id}`, { display_order: i + 1 })
        )
      );
      addToast('Event order updated', 'success');
      loadEvents();
    } catch (err) {
      addToast('Failed to reorder events', 'error');
    }
  };

  const availableYears = ['ALL', ...Array.from(new Set(events.map((e) => String(e.year)))).sort((a, b) => Number(b) - Number(a))];
  const visibleEvents = selectedYearFilter === 'ALL'
    ? events
    : events.filter((e) => String(e.year) === selectedYearFilter);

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

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      date_start: '',
      date_end: '',
      year: 2026,
      category: 'Debate',
      venue: '',
      short_description: '',
      full_description: '',
      poster_url: '',
      report_pdf_url: '',
      prize_info: '',
      rules: '',
      registration_link: '',
      is_featured: false,
      status: 'published',
      display_order: 0
    });
    setModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingEvent(ev);
    setFormData({
      title: ev.title || '',
      date_start: ev.date_start || '',
      date_end: ev.date_end || '',
      year: ev.year || 2025,
      category: ev.category || 'Debate',
      venue: ev.venue || '',
      short_description: ev.short_description || '',
      full_description: ev.full_description || '',
      poster_url: ev.poster_url || '',
      report_pdf_url: ev.report_pdf_url || '',
      prize_info: ev.prize_info || '',
      rules: ev.rules || '',
      registration_link: ev.registration_link || '',
      is_featured: ev.is_featured === 1,
      status: ev.status || 'published',
      display_order: ev.display_order || 0
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await api.put(`/api/events/${editingEvent.id}`, formData);
        addToast('Event updated successfully', 'success');
      } else {
        await api.post('/api/events', formData);
        addToast('Event created successfully', 'success');
      }
      setModalOpen(false);
      loadEvents();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await api.post(`/api/events/${id}/duplicate`, {});
      addToast('Event duplicated as draft', 'success');
      loadEvents();
    } catch (err) {
      addToast(err.message || 'Failed to duplicate event', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await api.delete(`/api/events/${id}`);
      addToast('Event deleted', 'success');
      loadEvents();
    } catch (err) {
      addToast(err.message || 'Failed to delete event', 'error');
    }
  };

  const toggleStatus = async (ev) => {
    const newStatus = ev.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/api/events/${ev.id}`, { status: newStatus });
      addToast(`Event state updated to ${newStatus}`, 'info');
      loadEvents();
    } catch (err) {
      addToast('Failed to change state', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Events Management</h3>
          <p className="text-xs text-slate-500">Create events, upload posters &amp; report PDFs, and reorder within each academic year</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded border border-slate-200">
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYearFilter(yr)}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded transition-colors ${
                  selectedYearFilter === yr
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {yr === 'ALL' ? 'ALL' : `${yr}-${Number(yr) + 1}`}
              </button>
            ))}
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Create New Event
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-slate-400 font-medium">Loading Events Database...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-slate-400 font-medium">No events found in database.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-bold">
                  <th className="py-3 px-4">Poster</th>
                  <th className="py-3 px-4">Event Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Academic Year</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleEvents.map((ev) => {
                  const yearGroup = events.filter((item) => item.year === ev.year);
                  const posInYear = yearGroup.findIndex((item) => item.id === ev.id);
                  return (
                  <tr key={ev.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4">
                      {ev.poster_url ? (
                        <img
                          src={withBase(ev.poster_url)}
                          alt={ev.title}
                          onClick={() => setSelectedPreviewEvent(ev)}
                          className="w-12 h-14 object-cover rounded border border-slate-300 bg-slate-900 cursor-pointer hover:opacity-80 transition-opacity"
                        />
                      ) : (
                        <div className="w-12 h-14 bg-slate-100 border border-slate-200 rounded flex flex-col items-center justify-center text-slate-400">
                          <ImageIcon className="w-4 h-4" />
                          <span className="text-[9px] font-mono mt-0.5">None</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <button
                        onClick={() => setSelectedPreviewEvent(ev)}
                        className="hover:underline text-left block"
                      >
                        {ev.title}
                      </button>
                      {ev.report_pdf_url && (
                        <a
                          href={withBase(ev.report_pdf_url)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-red-600 hover:text-red-700 font-mono mt-0.5"
                        >
                          <FileText className="w-3 h-3 inline" /> Report PDF
                        </a>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-semibold text-slate-700">
                        {ev.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                      {ev.year} - {Number(ev.year) + 1}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{ev.date_start}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-[150px] truncate">{ev.venue}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleStatus(ev)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                          ev.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        {ev.status === 'published' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {ev.status.toUpperCase()}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                      <button
                        onClick={() => handleReorder(ev, 'up')}
                        disabled={posInYear <= 0}
                        title="Move Up in Academic Year"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorder(ev, 'down')}
                        disabled={posInYear >= yearGroup.length - 1}
                        title="Move Down in Academic Year"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedPreviewEvent(ev)}
                        title="View Poster & Dossier Summary"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(ev)}
                        title="Edit Event"
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(ev.id)}
                        title="Duplicate Event"
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(ev.id, ev.title)}
                        title="Delete Event"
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

      {/* Modal / Drawer for Event Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-slate-900">
                {editingEvent ? 'Edit Event' : 'Create New Event'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* DRAG & DROP POSTER UPLOAD ZONE */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700 uppercase">
                  Event Poster Image *
                </label>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-slate-900 bg-slate-100 scale-[1.01]'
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
                    <div className="flex flex-col items-center gap-2 text-slate-900">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="font-mono font-bold">Uploading Event Poster...</span>
                    </div>
                  ) : formData.poster_url ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 text-left">
                      <img
                        src={withBase(formData.poster_url)}
                        alt="Event Poster Preview"
                        className="w-24 h-32 object-cover rounded border-2 border-slate-900 shadow"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                          <Check className="w-4 h-4" /> Poster Uploaded / Selected
                        </div>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs font-mono">
                          {formData.poster_url}
                        </p>
                        <span className="inline-block px-2.5 py-1 bg-slate-900 text-white text-[10px] font-mono font-bold rounded uppercase hover:bg-slate-800">
                          Click or Drag to replace poster
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-600">
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-700">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Click to browse</span> or <span className="font-bold text-blue-600">drag & drop poster image here</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        PNG, JPG, WEBP, or SVG up to 10MB
                      </span>
                    </div>
                  )}
                </div>

                {/* Direct URL Fallback */}
                <div className="pt-1">
                  <span className="text-[10px] text-slate-500 block mb-1 font-mono uppercase">
                    OR Paste Direct Poster URL:
                  </span>
                  <input
                    type="text"
                    placeholder="https://..."
                    className="w-full px-3 py-1.5 border border-slate-300 rounded font-mono text-slate-700"
                    value={formData.poster_url}
                    onChange={(e) => setFormData({ ...formData, poster_url: e.target.value })}
                  />
                </div>
              </div>

              {/* FORM FIELDS */}
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Event Title *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium text-slate-900"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Start Date *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MARCH 28, 2025"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.date_start}
                    onChange={(e) => setFormData({ ...formData, date_start: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">End Date (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. MARCH 29, 2025"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.date_end}
                    onChange={(e) => setFormData({ ...formData, date_end: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Academic Year *</label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded font-medium"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value, 10) })}
                  >
                    {[2027, 2026, 2025, 2024, 2023, 2022].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr} - {yr + 1}
                      </option>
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
                    <option value="Debate">Debate</option>
                    <option value="MUN">MUN</option>
                    <option value="Poetry">Poetry</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Writing">Writing</option>
                    <option value="Open Mic">Open Mic</option>
                    <option value="Activity">Activity</option>
                    <option value="Design">Design</option>
                    <option value="Flagship Fest">Flagship Fest</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Venue Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CAMPUS MAIN AUDITORIUM"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Short Description / Poster Summary *</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Brief summary sentence that appears on event cards and overview"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.short_description}
                    onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Full Description / Dossier</label>
                  <textarea
                    rows={4}
                    placeholder="Detailed explanation, background, agenda, or overview of the event"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.full_description}
                    onChange={(e) => setFormData({ ...formData, full_description: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Prize Pool Info</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹50,000 CASH"
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.prize_info}
                    onChange={(e) => setFormData({ ...formData, prize_info: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Registration Link</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                    value={formData.registration_link}
                    onChange={(e) => setFormData({ ...formData, registration_link: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Official Event Report PDF</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handlePdfUpload(e.target.files[0]);
                        }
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
                      placeholder="/uploads/event-report.pdf"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded font-mono text-xs"
                      value={formData.report_pdf_url}
                      onChange={(e) => setFormData({ ...formData, report_pdf_url: e.target.value })}
                    />
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase mb-1">Rules & Guidelines</label>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono"
                    value={formData.rules}
                    onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Display Order (0 = Auto-append)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value, 10) || 0 })}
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
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Detail Modal Preview */}
      {selectedPreviewEvent && (
        <EventDetailModal
          event={selectedPreviewEvent}
          onClose={() => setSelectedPreviewEvent(null)}
        />
      )}
    </div>
  );
};

