import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Upload, Trash2, Copy } from 'lucide-react';

export const AdminMedia = () => {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/media');
      setMediaList(data.media || []);
    } catch (err) {
      addToast('Failed to load media library', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      await api.upload('/api/media/upload', formData);
      addToast('File uploaded to Media Library!', 'success');
      loadMedia();
    } catch (err) {
      addToast(err.message || 'File upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, filename) => {
    if (!window.confirm(`Delete media "${filename}"?`)) return;
    try {
      await api.delete(`/api/media/${id}`);
      addToast('Media deleted', 'success');
      loadMedia();
    } catch (err) {
      addToast('Delete failed', 'error');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    addToast('Media URL copied to clipboard!', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h3 className="font-bold text-base text-slate-900">Media Library Storage</h3>
          <p className="text-xs text-slate-500">Upload images, posters, and PDFs for reuse across events, albums, and pages</p>
        </div>

        <label className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition-colors shadow-sm cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Asset File'}</span>
          <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*,.pdf" disabled={uploading} />
        </label>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 font-medium">Loading Media Assets...</div>
      ) : mediaList.length === 0 ? (
        <div className="text-center py-12 text-slate-400 font-medium bg-white border border-slate-200 rounded-lg">
          No uploaded media items found. Upload your first poster or photo!
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {mediaList.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col justify-between group">
              <div className="h-32 bg-slate-100 flex items-center justify-center overflow-hidden relative">
                {item.file_type.includes('image') ? (
                  <img src={withBase(item.url)} alt={item.alt_text} className="w-full h-full object-cover" />
                ) : (
                  <div className="font-bold font-mono text-xs text-slate-500 uppercase">📄 {item.file_type}</div>
                )}
              </div>
              <div className="p-2 text-xs">
                <div className="font-bold text-slate-800 truncate" title={item.original_name}>
                  {item.original_name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">{(item.file_size / 1024).toFixed(1)} KB</div>
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
                  <button onClick={() => copyUrl(item.url)} className="p-1 text-slate-500 hover:text-slate-900" title="Copy URL">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(item.id, item.filename)} className="p-1 text-slate-500 hover:text-red-600" title="Delete File">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
