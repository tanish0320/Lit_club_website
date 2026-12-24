import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';

export const PosterWall = ({ onSelectEvent }) => {
  const [allEvents, setAllEvents] = useState([]);
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/events');
      setAllEvents(data.events || []);
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  };

  const defaultYears = ['2026', '2025', '2024', '2023'];
  const years = [
    'ALL',
    ...Array.from(
      new Set([
        ...defaultYears,
        ...allEvents.map((ev) => String(ev.year)).filter(Boolean)
      ])
    ).sort((a, b) => Number(b) - Number(a))
  ];

  const events = selectedYear === 'ALL'
    ? allEvents
    : allEvents.filter((ev) => String(ev.year) === selectedYear);
  const formatAcademicYear = (y) => {
    if (!y || y === 'ALL') return 'ALL';
    const num = Number(y);
    return Number.isNaN(num) ? String(y) : `${num} - ${num + 1}`;
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#EBDCBF] border-y-2 border-[#111111] relative">
      <div className="max-w-7xl mx-auto">
        {/* Corkboard Bulletin Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-[#F5B800] text-[#111111] font-mono text-xs font-black border-2 border-[#111111] uppercase rotate-1 shadow-[2px_2px_0px_#111111]">
                BULLETIN BOARD // LIVE CALENDAR
              </span>
              <span className="font-mono text-xs text-[#E53A27] uppercase font-bold tracking-wider">
                CLICK POSTERS TO INSPECT RULES ⚡
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-6xl uppercase tracking-tight text-[#111111] font-black leading-none mt-2">
              CAMPUS EVENT{' '}
              <span className="text-[#E53A27] font-serif italic block sm:inline mt-1 sm:mt-0">
                POSTER WALL
              </span>
            </h2>
          </div>

          {/* Year Timeline Milestone Switcher */}
          <div className="flex flex-wrap items-center p-1.5 bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111]" id="timeline-controls">
            {years.map((y) => {
              const isActive = selectedYear === y;
              return (
                <button
                  key={y}
                  onClick={() => setSelectedYear(y)}
                  className={`px-3.5 py-2 font-mono text-xs font-extrabold uppercase whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111] border border-[#111111]'
                      : 'hover:bg-[#EBDCBF] text-[#111111]'
                  }`}
                >
                  {formatAcademicYear(y)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tilted, Overlapping Posters Collage Wall */}
        {loading ? (
          <div className="text-center py-20 font-mono text-lg uppercase text-[#111111] animate-pulse font-bold">
            Unpinning Corkboard Posters...
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 p-10 bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111]">
            <p className="font-serif text-2xl uppercase font-bold text-[#111111]">
              No published events recorded for {formatAcademicYear(selectedYear)} yet.
            </p>
            <p className="font-sans text-base text-[#5c403f] mt-2">
              Check back soon as campus directors update the official lineup!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 items-stretch relative">
            {events.map((ev, i) => {
              const tilts = ['-rotate-1', 'rotate-1', '-rotate-1', 'rotate-1'];
              const tiltClass = tilts[i % tilts.length];
              const bgColors = ['bg-[#fffdfa]', 'bg-[#f4f7fc]', 'bg-[#fff5f5]', 'bg-[#fffef0]'];
              const bgColor = bgColors[i % bgColors.length];

              return (
                <div
                  key={ev.id}
                  onClick={() => onSelectEvent(ev)}
                  className={`event-poster-card h-full cursor-pointer transform ${tiltClass} hover:rotate-0 hover:scale-[1.02] transition-all duration-300 relative ${bgColor} border-2 border-[#111111] p-5 sm:p-6 shadow-[8px_8px_0px_#111111] hover:shadow-[12px_12px_0px_#111111] flex flex-col justify-between group`}
                >
                  {/* Scotch Tape at top */}
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#EBDCBF]/90 border border-[#111111] rotate-1 pointer-events-none z-20" />

                  <div>
                    {/* Direct In-Frame Event Poster Showcase (uniform height even if no poster uploaded) */}
                    <div className="w-full relative mb-5 overflow-hidden border-2 border-[#111111] bg-slate-950 shadow-[3px_3px_0px_#111111] rounded">
                      <div className="w-full h-80 sm:h-96 md:h-[420px] flex items-center justify-center p-2 bg-gradient-to-b from-slate-900 to-black">
                        {ev.poster_url ? (
                          <img
                            src={withBase(ev.poster_url)}
                            alt={`${ev.title} Poster`}
                            className="max-h-full max-w-full w-auto h-auto object-contain drop-shadow-2xl transition-transform duration-300 group-hover:scale-[1.02]"
                            loading="lazy"
                          />
                        ) : (
                          <div className="text-center px-6 py-8">
                            <span className="font-mono text-[11px] uppercase tracking-widest text-[#F5B800] font-bold block mb-2">
                              NHCE LITERARY CLUB
                            </span>
                            <span className="font-serif text-2xl font-black uppercase text-white leading-tight block">
                              {ev.title}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Top Badges */}
                      <div className="absolute top-2.5 left-2.5 z-10">
                        <span className="font-mono text-[10px] sm:text-xs tracking-wider uppercase font-black bg-[#E53A27] text-white px-2.5 py-1 border border-[#111111] shadow-[2px_2px_0px_#111111]">
                          {ev.category}
                        </span>
                      </div>
                      {ev.report_pdf_url && (
                        <div className="absolute top-2.5 right-2.5 z-10">
                          <span className="font-mono text-[10px] uppercase font-black bg-[#F5B800] text-[#111111] px-2 py-1 border border-[#111111] shadow-[2px_2px_0px_#111111]">
                            REPORT PDF ⚡
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Event Header Information */}
                    <div className="mb-4">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#E53A27] font-extrabold break-words">
                          📍 {ev.venue}
                        </span>
                        <span className="font-mono text-[11px] text-[#5c403f] font-bold">
                          • {formatAcademicYear(ev.year)}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl font-black tracking-tight uppercase leading-tight text-[#111111] group-hover:text-[#E53A27] transition-colors break-words">
                        {ev.title}
                      </h3>
                    </div>

                    <p className="font-sans text-sm text-[#2b2b2b] leading-relaxed mb-5 line-clamp-3 font-normal">
                      {ev.short_description}
                    </p>

                    <div className="space-y-2 mb-6 font-mono text-xs">
                      <div className="flex justify-between border-b-2 border-dashed border-[#111111]/30 pb-2 font-bold">
                        <span className="text-[#5c403f]">DATES:</span>
                        <span className="text-[#E53A27] font-black">{ev.date_start} {ev.date_end ? `- ${ev.date_end}` : ''}</span>
                      </div>
                      {ev.prize_info && (
                        <div className="flex justify-between border-b-2 border-dashed border-[#111111]/30 pb-2 font-bold">
                          <span className="text-[#5c403f]">PRIZE POOL:</span>
                          <span className="text-[#111111] font-black">{ev.prize_info}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3 bg-[#F5B800] text-[#111111] border-2 border-[#111111] font-mono text-xs uppercase text-center font-black shadow-[2px_2px_0px_#111111] group-hover:bg-[#00B4E6] group-hover:text-white transition-colors flex items-center justify-center gap-1.5">
                    <span>INSPECT DOSSIER & REPORT</span> ⚡
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
