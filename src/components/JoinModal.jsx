import React from 'react';
import { useToast } from '../context/ToastContext';

export const JoinModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const { addToast } = useToast();

  const handleJoinClick = () => {
    addToast('Welcome! Check out our active campus WhatsApp announcement group: bit.ly/nhce-lit-2025', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1b1b]/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-tertiary-fixed border-2 border-[#1c1b1b] w-full max-w-lg p-space-lg shadow-[8px_8px_0px_#1c1b1b] relative text-[#231b00]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-surface-container border-2 border-[#1c1b1b] flex items-center justify-center font-bold hover:bg-primary hover:text-on-primary transition-colors text-on-surface"
        >
          ✕
        </button>

        <div className="font-label-stamp text-xs uppercase tracking-wider font-bold text-on-tertiary-fixed">
          NEW HORIZON STUDENTS ONLY
        </div>

        <h3 className="font-headline-md text-3xl font-black uppercase leading-none mt-2 text-on-tertiary-fixed">
          Ready to join the table?
        </h3>

        <p className="font-body-sm text-sm font-medium mt-3 leading-relaxed text-on-tertiary-fixed">
          No formal prerequisites or audition anxiety. Walk into Auditorium 2 this Thursday at 4:45 PM or join our student Discord & WhatsApp community.
        </p>

        <div className="mt-space-md p-space-sm bg-white/90 border-2 border-[#1c1b1b] space-y-2 text-xs font-label-stamp font-bold">
          <div className="flex items-center justify-between border-b border-dashed border-[#1c1b1b]/40 pb-1">
            <span>WEEKLY MEETINGS:</span>
            <span className="text-primary">TUESDAY & THURSDAY 4:45 PM</span>
          </div>
          <div className="flex items-center justify-between border-b border-dashed border-[#1c1b1b]/40 pb-1">
            <span>LOCATION:</span>
            <span>AUDITORIUM 2 (CS BLOCK)</span>
          </div>
          <div className="flex items-center justify-between">
            <span>ELIGIBILITY:</span>
            <span className="text-secondary">ALL DEPARTMENTS & SEMESTERS</span>
          </div>
        </div>

        <button
          onClick={handleJoinClick}
          className="w-full mt-space-md py-3 bg-primary text-on-primary font-label-badge text-xs uppercase font-bold border-2 border-[#1c1b1b] shadow-[4px_4px_0px_#1c1b1b] hover:bg-on-primary-fixed-variant transition-colors btn-tactile"
        >
          GET INDUCTION PASS 🚀
        </button>
      </div>
    </div>
  );
};
