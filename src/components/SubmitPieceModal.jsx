import React, { useState } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

export const SubmitPieceModal = ({ isOpen, onClose, onSubmitted }) => {
  if (!isOpen) return null;

  const [author, setAuthor] = useState('');
  const [authorDept, setAuthorDept] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('POETRY');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/api/literary-wall/submit', {
        author,
        author_dept: authorDept,
        title,
        category,
        content
      });
      addToast('Draft pinned to Literary Wall!', 'success');
      onSubmitted();
      onClose();
      // Reset form
      setAuthor('');
      setAuthorDept('');
      setTitle('');
      setContent('');
    } catch (err) {
      addToast(err.message || 'Failed to submit draft', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1b1b]/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface-container-lowest border-2 border-[#1c1b1b] w-full max-w-lg p-space-lg shadow-[8px_8px_0px_#1c1b1b] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-surface-container border-2 border-[#1c1b1b] flex items-center justify-center font-bold hover:bg-primary hover:text-on-primary transition-colors"
        >
          ✕
        </button>

        <div className="inline-block px-2 py-0.5 bg-primary text-on-primary font-label-stamp text-xs font-bold uppercase border border-[#1c1b1b] mb-2">
          OPEN MICRO-SUBMISSIONS
        </div>

        <h3 className="font-headline-sm text-xl font-black uppercase text-on-surface leading-tight mb-1">
          PIN YOUR WORK ON THE WALL
        </h3>
        <p className="font-body-sm text-xs text-on-surface-variant mb-space-sm leading-relaxed">
          Poems, debate excerpts, flash stories, or campus confessions. The editor board reviews entries weekly.
        </p>

        <form onSubmit={handleSubmit} className="space-y-space-xs text-xs font-label-stamp">
          <div>
            <label className="uppercase text-on-surface block mb-1 font-bold">YOUR NAME & USN / BRANCH</label>
            <input
              className="w-full px-space-sm py-2 bg-surface-container-low border-2 border-[#1c1b1b] font-body-sm text-sm focus:outline-none focus:shadow-[2px_2px_0px_#b30027]"
              placeholder="e.g. Varun K. • 1NH22CS045"
              required
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>

          <div>
            <label className="uppercase text-on-surface block mb-1 font-bold">BRANCH & YEAR</label>
            <input
              className="w-full px-space-sm py-2 bg-surface-container-low border-2 border-[#1c1b1b] font-body-sm text-sm focus:outline-none"
              placeholder="e.g. 3rd Yr CSE"
              type="text"
              value={authorDept}
              onChange={(e) => setAuthorDept(e.target.value)}
            />
          </div>

          <div>
            <label className="uppercase text-on-surface block mb-1 font-bold">TITLE & CATEGORY</label>
            <div className="grid grid-cols-3 gap-2">
              <input
                className="col-span-2 px-space-sm py-2 bg-surface-container-low border-2 border-[#1c1b1b] font-body-sm text-sm focus:outline-none"
                placeholder="Piece Title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <select
                className="px-space-xs py-2 bg-surface-container-low border-2 border-[#1c1b1b] font-label-stamp text-xs uppercase font-bold"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="POETRY">POETRY</option>
                <option value="DEBATE REFLECTION">DEBATE</option>
                <option value="FLASH FICTION">FLASH PROSE</option>
                <option value="MICRO HAIKU">CAMPUS HAIKU</option>
                <option value="ESSAY">ESSAY</option>
              </select>
            </div>
          </div>

          <div>
            <label className="uppercase text-on-surface block mb-1 font-bold">YOUR SNIPPET (MAX 150 WORDS)</label>
            <textarea
              className="w-full px-space-sm py-2 bg-surface-container-low border-2 border-[#1c1b1b] font-body-sm text-sm focus:outline-none focus:shadow-[2px_2px_0px_#b30027]"
              placeholder="Type or paste your verses / excerpt..."
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <button
            disabled={submitting}
            className="w-full py-2.5 bg-primary text-on-primary font-label-badge text-xs uppercase font-bold border-2 border-[#1c1b1b] shadow-[3px_3px_0px_#1c1b1b] hover:bg-on-primary-fixed-variant transition-colors mt-2 btn-tactile"
            type="submit"
          >
            {submitting ? 'PINNING...' : 'PIN TO WALL 📌'}
          </button>
        </form>
      </div>
    </div>
  );
};
