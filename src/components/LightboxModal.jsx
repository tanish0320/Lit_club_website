import { withBase } from '../utils/paths';
import React from 'react';

export const LightboxModal = ({ photo, onClose }) => {
  if (!photo) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1b1b]/85 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface-container-lowest border-2 border-[#1c1b1b] w-full max-w-2xl p-space-md shadow-[8px_8px_0px_#1c1b1b] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 bg-surface-container border-2 border-[#1c1b1b] flex items-center justify-center font-bold hover:bg-primary hover:text-on-primary transition-colors"
        >
          ✕
        </button>

        <div className="relative max-h-[60vh] overflow-hidden border-2 border-[#1c1b1b] bg-black mb-space-sm">
          <img
            className="w-full h-full object-contain max-h-[55vh] mx-auto"
            src={withBase(photo.url)}
            alt={photo.alt_text || 'Photo view'}
          />
        </div>

        <div className="flex items-center justify-between border-b border-dashed border-outline pb-1 mb-2">
          <h3 className="font-headline-sm text-lg font-bold uppercase text-on-surface">
            {photo.alt_text || photo.original_name}
          </h3>
          <span className="font-label-stamp text-xs font-bold bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 border border-[#1c1b1b]">
            CAMPUS CHRONICLES
          </span>
        </div>
      </div>
    </div>
  );
};
