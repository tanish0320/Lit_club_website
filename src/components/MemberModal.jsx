import { withBase } from '../utils/paths';
import React from 'react';

export const MemberModal = ({ member, onClose }) => {
  if (!member) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1b1b]/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface-container-lowest border-2 border-[#1c1b1b] w-full max-w-lg p-space-lg shadow-[8px_8px_0px_#1c1b1b] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-surface-container border-2 border-[#1c1b1b] flex items-center justify-center font-bold hover:bg-primary hover:text-on-primary transition-colors"
        >
          ✕
        </button>

        <div className="flex items-start gap-space-md">
          <img
            className="w-24 h-28 object-cover border-2 border-[#1c1b1b] shadow-[3px_3px_0px_#1c1b1b] bg-surface-container"
            src={withBase(member.photograph_url)}
            alt={member.name}
          />
          <div className="flex-1">
            <div className="inline-block px-2 py-0.5 bg-primary text-on-primary font-label-stamp text-xs font-bold uppercase border border-[#1c1b1b] mb-1">
              {member.department}
            </div>
            <h3 className="font-headline-md text-2xl font-black uppercase text-on-surface leading-tight">
              {member.name}
            </h3>
            <span className="font-label-stamp text-xs text-secondary font-bold uppercase block mt-0.5">
              {member.role}
            </span>
          </div>
        </div>

        <div className="mt-space-md p-space-sm bg-surface-container-low border border-dashed border-outline">
          {member.quote && (
            <div className="font-body-sm text-sm text-primary font-serif italic mb-2">
              “{member.quote}”
            </div>
          )}
          <div className="font-body-sm text-xs text-on-surface leading-relaxed font-medium">
            {member.short_bio}
          </div>
        </div>

        {member.favorite_book && (
          <div className="mt-space-sm flex items-center justify-between text-xs font-label-stamp uppercase border-t border-[#1c1b1b]/30 pt-space-xs font-bold">
            <span className="text-on-surface-variant">FAVORITE READ:</span>
            <span className="text-primary">{member.favorite_book}</span>
          </div>
        )}
      </div>
    </div>
  );
};
