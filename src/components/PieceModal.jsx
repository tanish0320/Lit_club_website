import React, { useState } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

export const PieceModal = ({ piece, onClose }) => {
  if (!piece) return null;

  const [applause, setApplause] = useState(piece.applause_count || 128);
  const { addToast } = useToast();

  const handleApplause = async () => {
    setApplause(prev => prev + 1);
    addToast('Clapped for this piece! Kudos recorded.', 'success');
    try {
      await api.post(`/api/literary-wall/${piece.id}/applaud`, {});
    } catch (err) {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1b1b]/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#fffdf8] border-2 border-[#1c1b1b] w-full max-w-lg p-space-lg shadow-[8px_8px_0px_#1c1b1b] relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-surface-container border-2 border-[#1c1b1b] flex items-center justify-center font-bold hover:bg-primary hover:text-on-primary transition-colors"
        >
          ✕
        </button>

        <div className="inline-block px-2 py-0.5 bg-tertiary-fixed text-on-tertiary-fixed font-label-stamp text-xs font-bold uppercase border border-[#1c1b1b] mb-2">
          {piece.category}
        </div>

        <h3 className="font-headline-md text-2xl font-black uppercase text-on-surface leading-tight mb-1">
          {piece.title}
        </h3>

        <div className="font-label-stamp text-xs font-bold uppercase text-on-surface-variant mb-space-sm">
          By {piece.author} • {piece.author_dept}
        </div>

        <div className="p-space-md bg-surface-container-low border border-dashed border-[#1c1b1b] mb-space-md max-h-72 overflow-y-auto">
          <p className="font-body-md text-sm text-on-surface leading-relaxed whitespace-pre-line font-serif">
            {piece.content}
          </p>
        </div>

        <div className="flex items-center justify-between font-label-stamp text-xs font-bold text-on-surface-variant">
          <span>CURATED BY NHCE LIT BOARD</span>
          <button
            onClick={handleApplause}
            className="px-3 py-1.5 bg-surface-container border border-[#1c1b1b] hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-1 font-bold btn-tactile"
          >
            👏 APPLAUD ({applause})
          </button>
        </div>
      </div>
    </div>
  );
};
