import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Save } from 'lucide-react';

export const AdminHomepage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    hero_overline: '',
    hero_title: '',
    hero_subtitle: '',
    manifesto_quote: '',
    dispatch_title: '',
    dispatch_subtitle: '',
    dispatch_text: '',
    metrics_json: '',
    verbs_json: ''
  });

  useEffect(() => {
    loadHomepageConfig();
  }, []);

  const loadHomepageConfig = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/homepage');
      const hp = data.homepage;
      if (hp) {
        setFormData({
          hero_overline: hp.hero_overline || '',
          hero_title: hp.hero_title || '',
          hero_subtitle: hp.hero_subtitle || '',
          manifesto_quote: hp.manifesto_quote || '',
          dispatch_title: hp.dispatch_title || '',
          dispatch_subtitle: hp.dispatch_subtitle || '',
          dispatch_text: hp.dispatch_text || '',
          metrics_json: typeof hp.metrics_json === 'object' ? JSON.stringify(hp.metrics_json, null, 2) : hp.metrics_json,
          verbs_json: typeof hp.verbs_json === 'object' ? JSON.stringify(hp.verbs_json, null, 2) : hp.verbs_json
        });
      }
    } catch (err) {
      addToast('Failed to load homepage configuration', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let metrics = [];
      let verbs = [];
      if (formData.metrics_json) {
        try { metrics = JSON.parse(formData.metrics_json); } catch (err) { addToast('Invalid Metrics JSON syntax', 'error'); setSaving(false); return; }
      }
      if (formData.verbs_json) {
        try { verbs = JSON.parse(formData.verbs_json); } catch (err) { addToast('Invalid Verbs Matrix JSON syntax', 'error'); setSaving(false); return; }
      }

      await api.put('/api/homepage', {
        ...formData,
        metrics_json: metrics,
        verbs_json: verbs
      });
      addToast('Homepage editable content updated!', 'success');
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-slate-400 font-medium">Loading Homepage Config...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Homepage Content Control</h3>
          <p className="text-xs text-slate-500">Edit homepage hero taglines, verb sandbox matrix, and dispatch card content without altering visual layout</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block font-bold text-slate-700 uppercase mb-1">Hero Overline Badge *</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
              value={formData.hero_overline}
              onChange={(e) => setFormData({ ...formData, hero_overline: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Hero Main Title *</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
              value={formData.hero_title}
              onChange={(e) => setFormData({ ...formData, hero_title: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Hero Subtitle *</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded font-serif italic"
              value={formData.hero_subtitle}
              onChange={(e) => setFormData({ ...formData, hero_subtitle: e.target.value })}
            />
          </div>

          <div className="col-span-2">
            <label className="block font-bold text-slate-700 uppercase mb-1">Dispatch Card Title & Subtitle</label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                value={formData.dispatch_title}
                onChange={(e) => setFormData({ ...formData, dispatch_title: e.target.value })}
              />
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded font-bold"
                value={formData.dispatch_subtitle}
                onChange={(e) => setFormData({ ...formData, dispatch_subtitle: e.target.value })}
              />
            </div>
          </div>

          <div className="col-span-2">
            <label className="block font-bold text-slate-700 uppercase mb-1">Dispatch Card Paragraph Text</label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded"
              value={formData.dispatch_text}
              onChange={(e) => setFormData({ ...formData, dispatch_text: e.target.value })}
            />
          </div>

          <div className="col-span-2">
            <label className="block font-bold text-slate-700 uppercase mb-1">Verb Matrix Cards (JSON Array)</label>
            <textarea
              rows={6}
              className="w-full px-3 py-2 border border-slate-300 rounded font-mono text-[11px]"
              value={formData.verbs_json}
              onChange={(e) => setFormData({ ...formData, verbs_json: e.target.value })}
            />
          </div>

          <div className="col-span-2">
            <label className="block font-bold text-slate-700 uppercase mb-1">Metrics Ribbon Stats (JSON Array)</label>
            <textarea
              rows={4}
              className="w-full px-3 py-2 border border-slate-300 rounded font-mono text-[11px]"
              value={formData.metrics_json}
              onChange={(e) => setFormData({ ...formData, metrics_json: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white font-bold rounded hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Homepage Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
