import { withBase } from '../utils/paths';
import React from 'react';
import { Calendar, MapPin, Award, ExternalLink, FileText } from 'lucide-react';

export const EventDetailModal = ({ event, onClose }) => {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border-2 border-slate-900 w-full max-w-2xl shadow-[8px_8px_0px_#111111] relative max-h-[90vh] overflow-y-auto rounded-lg">
        {/* Header bar */}
        <div className="sticky top-0 bg-slate-900 text-white p-4 flex items-center justify-between z-10 border-b-2 border-slate-900">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded">
              {event.category || 'EVENT'}
            </span>
            <span className="font-mono text-xs text-slate-300 font-semibold">
              {event.year ? `${event.year} - ${Number(event.year) + 1}` : '2026 - 2027'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 bg-slate-800 hover:bg-red-600 text-white font-bold rounded flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Main Title */}
          <h3 className="font-serif text-2xl sm:text-3xl font-black uppercase text-slate-900 leading-tight">
            {event.title}
          </h3>

          {/* Event Poster Image */}
          {event.poster_url ? (
            <div className="w-full bg-slate-950 rounded-lg border-2 border-slate-900 shadow-[4px_4px_0px_#111111] p-3 flex flex-col items-center justify-center relative">
              <img
                src={withBase(event.poster_url)}
                alt={`${event.title} Poster`}
                className="max-h-[580px] w-auto max-w-full object-contain rounded shadow-lg"
              />
              <div className="mt-2.5 flex items-center justify-between w-full px-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">
                  Official Poster Artwork
                </span>
                <a
                  href={withBase(event.poster_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-mono font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                >
                  <span>Open Full Size Artwork</span>
                  <ExternalLink className="w-3.5 h-3.5 inline" />
                </a>
              </div>
            </div>
          ) : (
            <div className="w-full h-32 bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 font-mono text-xs">
              <FileText className="w-8 h-8 mb-1 opacity-50" />
              <span>No Event Poster Uploaded</span>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 border border-slate-200 rounded-lg text-xs font-mono">
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-slate-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-slate-500 font-bold block uppercase">Date & Time:</span>
                <span className="font-bold text-slate-900">
                  {event.date_start} {event.date_end ? `- ${event.date_end}` : ''}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-slate-500 font-bold block uppercase">Venue:</span>
                <span className="font-bold text-slate-900">{event.venue}</span>
              </div>
            </div>

            {event.prize_info && (
              <div className="col-span-1 sm:col-span-2 flex items-start gap-2 pt-2 border-t border-slate-200">
                <Award className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-slate-500 font-bold block uppercase">Prizes & Bounties:</span>
                  <span className="font-bold text-emerald-700">{event.prize_info}</span>
                </div>
              </div>
            )}
          </div>

          {/* Summary & Descriptions */}
          <div className="space-y-4 text-xs">
            <div>
              <span className="font-bold text-slate-700 uppercase tracking-wider block mb-1 font-mono">
                Event Short Summary:
              </span>
              <p className="text-slate-800 font-medium leading-relaxed bg-amber-50/60 p-3 border border-amber-200 rounded">
                {event.short_description}
              </p>
            </div>

            {event.full_description && (
              <div>
                <span className="font-bold text-slate-700 uppercase tracking-wider block mb-1 font-mono">
                  Full Dossier & Detailed Overview:
                </span>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 border border-slate-200 rounded">
                  {event.full_description}
                </p>
              </div>
            )}

            {event.rules && (
              <div>
                <span className="font-bold text-slate-700 uppercase tracking-wider block mb-1 font-mono">
                  Rules & Guidelines:
                </span>
                <p className="text-slate-700 font-mono text-[11px] leading-relaxed whitespace-pre-wrap bg-slate-100 p-3 border border-slate-200 rounded">
                  {event.rules}
                </p>
              </div>
            )}
          </div>

          {/* Action Links & Official Report PDF */}
          {event.report_pdf_url && (
            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-3">
              <a
                href={withBase(event.report_pdf_url)}
                target="_blank"
                rel="noreferrer"
                download
                className="w-full py-2.5 bg-[#E53A27] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 rounded hover:bg-[#c92f1f] transition-colors shadow border border-[#111111]"
              >
                <FileText className="w-4 h-4" />
                <span>Download Event Report PDF</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
