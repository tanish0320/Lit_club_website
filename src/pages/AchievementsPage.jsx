import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Trophy, Award, Calendar, Users, Sparkles, X, FileText } from 'lucide-react';

const DEFAULT_ACADEMIC_YEARS = ['ALL', '2026 - 2027', '2025 - 2026', '2024 - 2025', '2023 - 2024'];
const CATEGORIES = ['ALL', 'Debate', 'MUN', 'Poetry', 'Quiz', 'Writing', 'Open Mic', 'General'];

export const AchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/achievements');
      setAchievements(data.achievements || []);
    } catch (err) {
      console.error('Failed to load achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  // Combine default academic years with any custom years present in the database
  const academicYears = [
    'ALL',
    ...Array.from(
      new Set([
        ...DEFAULT_ACADEMIC_YEARS.slice(1),
        ...achievements.map((a) => a.academic_year).filter(Boolean)
      ])
    ).sort((a, b) => b.localeCompare(a))
  ];

  const filtered = achievements.filter((item) => {
    const yearMatch = selectedYear === 'ALL' || item.academic_year === selectedYear;
    const catMatch = selectedCategory === 'ALL' || item.category === selectedCategory;
    return yearMatch && catMatch;
  });

  const tilts = ['-rotate-1', 'rotate-1', '-rotate-1', 'rotate-1'];
  const cardBgs = ['bg-[#fffdfa]', 'bg-[#f4f7fc]', 'bg-[#fff5f5]', 'bg-[#fffef0]'];

  return (
    <div className="w-full pt-24 min-h-screen bg-[#FAF3E0]">
      <section className="w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24 bg-[#EBDCBF] border-b-2 border-[#111111] relative">
        <div className="max-w-7xl mx-auto">
          {/* Header & Year Switcher */}
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-12">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5B800] text-[#111111] font-mono text-xs font-black border-2 border-[#111111] uppercase -rotate-1 shadow-[2px_2px_0px_#111111]">
                  <Trophy className="w-3.5 h-3.5" />
                  HALL OF HONORS // ARCHIVE
                </span>
                <span className="font-mono text-xs text-[#E53A27] uppercase font-bold tracking-wider">
                  LAURELS, TROPHIES &amp; MILESTONES
                </span>
              </div>
              <h1 className="font-serif text-4xl sm:text-6xl uppercase tracking-tight text-[#111111] font-black leading-none mt-2">
                CLUB{' '}
                <span className="text-[#E53A27] font-serif italic block sm:inline mt-1 sm:mt-0">
                  ACHIEVEMENTS
                </span>
              </h1>
              <p className="font-sans text-base text-[#2b2b2b] max-w-2xl mt-4 leading-relaxed">
                Celebrating the debates won, gavels earned, poems published, and intercollegiate titles brought home by the NHCE Literary Club.
              </p>
            </div>

            {/* Academic Year Switcher */}
            <div className="flex flex-wrap items-center p-1.5 bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111]">
              {academicYears.map((yr) => {
                const isActive = selectedYear === yr;
                return (
                  <button
                    key={yr}
                    onClick={() => setSelectedYear(yr)}
                    className={`px-3.5 py-2 font-mono text-xs font-extrabold uppercase whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111] border border-[#111111]'
                        : 'hover:bg-[#EBDCBF] text-[#111111]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter Strip */}
          <div className="flex flex-wrap items-center gap-2 mb-12">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 font-mono text-xs font-extrabold uppercase border-2 border-[#111111] transition-all ${
                    isActive
                      ? 'bg-[#111111] text-white shadow-[2px_2px_0px_#E53A27]'
                      : 'bg-white text-[#111111] hover:bg-[#F5B800] shadow-[2px_2px_0px_#111111]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Achievements Grid */}
          {loading ? (
            <div className="text-center py-20 font-mono text-lg uppercase text-[#111111] animate-pulse font-bold">
              Polishing Trophy Shelf...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 px-6 sm:px-10 bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111] max-w-2xl mx-auto">
              <div className="w-14 h-14 mx-auto mb-4 bg-[#F5B800] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] flex items-center justify-center -rotate-2">
                <Trophy className="w-7 h-7 text-[#111111]" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl uppercase font-black text-[#111111]">
                {selectedYear === 'ALL' && selectedCategory === 'ALL'
                  ? 'No Achievements Posted Yet'
                  : `No Achievements Recorded for ${selectedYear === 'ALL' ? selectedCategory : selectedYear}`}
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#5c403f] mt-3 leading-relaxed">
                Club directors can publish awards, competition victories, and milestones from the Admin CMS panel, and they will appear right here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 items-stretch">
              {filtered.map((item, i) => {
                const tiltClass = tilts[i % tilts.length];
                const bgColor = cardBgs[i % cardBgs.length];

                return (
                  <article
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`h-full cursor-pointer transform ${tiltClass} hover:rotate-0 hover:scale-[1.02] transition-all duration-300 relative ${bgColor} border-2 border-[#111111] p-5 sm:p-6 shadow-[8px_8px_0px_#111111] hover:shadow-[12px_12px_0px_#111111] flex flex-col justify-between group`}
                  >
                    {/* Top Tape Strip */}
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#F5B800]/90 border border-[#111111] -rotate-1 pointer-events-none z-20" />

                    <div>
                      {/* Achievement Photo (uniform height slot even when no photo uploaded) */}
                      <div className="w-full h-56 relative mb-5 overflow-hidden border-2 border-[#111111] bg-slate-950 shadow-[3px_3px_0px_#111111] flex items-center justify-center">
                        {item.image_url ? (
                          <img
                            src={withBase(item.image_url)}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center px-4">
                            <Trophy className="w-10 h-10 text-[#F5B800] mb-2" />
                            <span className="font-mono text-[11px] uppercase font-black text-white tracking-wider">
                              {item.award_title || 'CLUB HONOR'}
                            </span>
                          </div>
                        )}
                        {item.is_featured === 1 && (
                          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-[#F5B800] text-[#111111] font-mono text-[10px] font-black uppercase border border-[#111111] shadow-[2px_2px_0px_#111111] inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> FEATURED
                          </span>
                        )}
                        {item.report_pdf_url && (
                          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-[#111111] text-[#F5B800] font-mono text-[10px] font-black uppercase border border-[#F5B800] shadow-[2px_2px_0px_#111111] inline-flex items-center gap-1">
                            <FileText className="w-3 h-3" /> REPORT PDF
                          </span>
                        )}
                      </div>

                      {/* Award & Category Badges */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#E53A27] text-white font-mono text-[11px] font-black uppercase border border-[#111111] shadow-[2px_2px_0px_#111111]">
                          <Award className="w-3.5 h-3.5" />
                          {item.award_title || 'Winner'}
                        </span>
                        <span className="px-2 py-1 bg-[#00B4E6] text-white font-mono text-[10px] font-bold uppercase border border-[#111111]">
                          {item.category}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#5c403f]">
                          {item.academic_year}
                        </span>
                      </div>

                      {/* Title & Event */}
                      <h3 className="font-serif text-xl sm:text-2xl font-black uppercase leading-tight text-[#111111] group-hover:text-[#E53A27] transition-colors mb-2">
                        {item.title}
                      </h3>

                      {item.event_name && (
                        <div className="font-mono text-xs font-bold uppercase text-[#00B4E6] mb-3">
                          {item.event_name}
                        </div>
                      )}

                      <p className="font-sans text-sm text-[#2b2b2b] leading-relaxed mb-5 line-clamp-3">
                        {item.description}
                      </p>
                    </div>

                    {/* Footer Metadata */}
                    <div className="space-y-2 pt-3 border-t-2 border-dashed border-[#111111]/30 font-mono text-xs">
                      <div className="flex items-start justify-between gap-2 font-bold">
                        <span className="text-[#5c403f] inline-flex items-center gap-1 shrink-0">
                          <Users className="w-3.5 h-3.5" /> WINNERS:
                        </span>
                        <span className="text-[#111111] font-black text-right">{item.recipients}</span>
                      </div>
                      {item.achievement_date && (
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span className="text-[#5c403f] inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> DATE:
                          </span>
                          <span className="text-[#E53A27] font-black">{item.achievement_date}</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Achievement Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-[#FAF3E0] border-4 border-[#111111] shadow-[8px_8px_0px_#111111] max-w-2xl w-full max-h-[90vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#111111] text-white px-5 py-4 flex items-center justify-between z-10 border-b-2 border-[#111111]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#E53A27] text-white font-mono text-[11px] font-black uppercase">
                  {selectedItem.award_title || 'Winner'}
                </span>
                <span className="font-mono text-xs text-[#F5B800] font-bold">
                  {selectedItem.academic_year}
                </span>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 bg-white/10 hover:bg-[#E53A27] text-white flex items-center justify-center transition-colors"
                aria-label="Close achievement details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-3xl font-black uppercase text-[#111111] leading-tight">
                {selectedItem.title}
              </h2>

              {selectedItem.event_name && (
                <div className="font-mono text-xs font-extrabold uppercase text-[#00B4E6]">
                  {selectedItem.event_name}
                </div>
              )}

              {selectedItem.image_url && (
                <div className="w-full border-2 border-[#111111] shadow-[4px_4px_0px_#111111] bg-slate-950 overflow-hidden">
                  <img
                    src={withBase(selectedItem.image_url)}
                    alt={selectedItem.title}
                    className="w-full max-h-[420px] object-contain mx-auto"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 border-2 border-[#111111] shadow-[3px_3px_0px_#111111] font-mono text-xs">
                <div>
                  <span className="text-[#5c403f] font-bold block uppercase">Recipients</span>
                  <span className="font-black text-[#111111]">{selectedItem.recipients}</span>
                </div>
                <div>
                  <span className="text-[#5c403f] font-bold block uppercase">Category</span>
                  <span className="font-black text-[#E53A27] uppercase">{selectedItem.category}</span>
                </div>
                {selectedItem.achievement_date && (
                  <div>
                    <span className="text-[#5c403f] font-bold block uppercase">Date</span>
                    <span className="font-black text-[#111111]">{selectedItem.achievement_date}</span>
                  </div>
                )}
                <div>
                  <span className="text-[#5c403f] font-bold block uppercase">Academic Year</span>
                  <span className="font-black text-[#111111]">{selectedItem.academic_year}</span>
                </div>
              </div>

              <div className="bg-white p-5 border-2 border-[#111111] shadow-[3px_3px_0px_#111111]">
                <p className="font-sans text-base text-[#111111] leading-relaxed whitespace-pre-wrap">
                  {selectedItem.description}
                </p>
              </div>

              {selectedItem.report_pdf_url && (
                <div className="pt-1">
                  <a
                    href={withBase(selectedItem.report_pdf_url)}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="w-full py-3 bg-[#E53A27] text-white font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-[#111111] shadow-[4px_4px_0px_#111111] hover:bg-[#c92f1f] transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Download Official Achievement Report PDF</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
