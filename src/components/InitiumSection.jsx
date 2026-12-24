import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

export const InitiumSection = () => {
  const [editions, setEditions] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedBounty, setSelectedBounty] = useState('HOVER OR TAP AN EVENT CHIP TO VIEW REWARD');
  const { addToast } = useToast();

  useEffect(() => {
    loadInitium();
  }, []);

  const loadInitium = async () => {
    try {
      const data = await api.get('/api/initium');
      if (data.editions && data.editions.length > 0) {
        setEditions(data.editions);
        setSelectedIdx(0);
      }
    } catch (err) {
      console.error('Failed to load Initium edition:', err);
    }
  };

  const initiumData = editions[selectedIdx] || null;

  const prizeCategories = initiumData?.prize_categories_json
    ? (typeof initiumData.prize_categories_json === 'string' ? JSON.parse(initiumData.prize_categories_json) : initiumData.prize_categories_json)
    : [
        { name: 'THE GREAT DEBATE (OXFORD)', bounty: '₹15,000 CASH + BEST SPEAKER GAVEL' },
        { name: 'NATIONAL SLAM POETRY', bounty: '₹10,000 + STUDIO RECORDING CONTRACT' },
        { name: 'SHIPWRECK EXTROVERT CLASH', bounty: '₹6,000 + ROLLING PIRATE TROPHY' },
        { name: 'FLASH WRITING DERBY', bounty: '₹5,000 + PRINT ANTHOLOGY FEATURE' },
        { name: 'POP CULTURE QUIZ', bounty: '₹7,500 + RARE COMIC BOOK BOXSET' },
        { name: 'AIR CRASH DRAMA', bounty: '₹4,500 + BEST MONOLOGUE CITATION' },
        { name: 'JUST-A-MINUTE (JAM)', bounty: '₹4,000 + FASTEST TONGUE MEDAL' }
      ];

  const reports = initiumData?.reports_json
    ? (typeof initiumData.reports_json === 'string' ? JSON.parse(initiumData.reports_json) : initiumData.reports_json)
    : [];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#00B4E6] border-b-2 border-[#111111] relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white border-2 border-[#111111] p-8 lg:p-12 shadow-[10px_10px_0px_#111111] relative">
          
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 border-b-2 border-[#111111] pb-8 mb-8">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 bg-[#FF4D97] text-white font-mono text-xs font-black uppercase border border-[#111111] shadow-[2px_2px_0px_#111111]">
                  FLAGSHIP NATIONAL LIT FEST ★
                </span>
                {initiumData?.theme && (
                  <span className="px-3 py-1 bg-[#F5B800] text-[#111111] font-mono text-xs font-black uppercase border border-[#111111] shadow-[2px_2px_0px_#111111]">
                    THEME: {initiumData.theme}
                  </span>
                )}
              </div>
              <h2 className="font-serif text-4xl sm:text-6xl font-black uppercase text-[#111111] tracking-tight leading-none mt-3">
                {initiumData?.title || 'INITIUM \'26'}{' '}
                <span className="text-[#E53A27] font-serif italic block sm:inline">CARNIVAL</span>
              </h2>
              <p className="font-sans text-base text-[#111111] max-w-2xl mt-3 leading-relaxed font-normal">
                {initiumData?.description || 'The grand flagship carnival of rhetoric and literature! 15+ flagship competitions, prominent guest judges, slam poetry showcases, and 800+ delegates from 30+ universities across South India.'}
              </p>

              {/* Edition Switcher */}
              {editions.length > 1 && (
                <div className="inline-flex flex-wrap items-center p-1.5 bg-[#FAF3E0] border-2 border-[#111111] shadow-[4px_4px_0px_#111111] mt-6">
                  {editions.map((ed, idx) => {
                    const isActive = idx === selectedIdx;
                    return (
                      <button
                        key={ed.id || ed.year}
                        onClick={() => {
                          setSelectedIdx(idx);
                          setSelectedBounty('HOVER OR TAP AN EVENT CHIP TO VIEW REWARD');
                        }}
                        className={`px-3.5 py-2 font-mono text-xs font-extrabold uppercase transition-all ${
                          isActive
                            ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111] border border-[#111111]'
                            : 'hover:bg-[#EBDCBF] text-[#111111]'
                        }`}
                      >
                        {ed.title}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
              {initiumData?.hero_poster_url && (
                <a
                  href={withBase(initiumData.hero_poster_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-44 sm:w-52 bg-slate-950 border-2 border-[#111111] shadow-[5px_5px_0px_#111111] p-1.5 hover:scale-[1.03] transition-transform"
                  title={`Open ${initiumData.title} Poster`}
                >
                  <img
                    src={withBase(initiumData.hero_poster_url)}
                    alt={`${initiumData.title} Official Poster`}
                    className="w-full h-56 sm:h-64 object-contain"
                  />
                </a>
              )}
              <div className="flex flex-col items-start lg:items-end gap-1">
                <span className="font-mono text-xs uppercase font-extrabold text-[#5c403f]">
                  {initiumData?.year === 2026 ? 'GRAND PRIZE POOL' : `EDITION ARCHIVE // ${initiumData?.year || ''}`}
                </span>
                <span className="font-serif text-2xl sm:text-3xl font-black text-[#E53A27] bg-[#F5B800] px-4 py-1.5 border-2 border-[#111111] shadow-[4px_4px_0px_#111111]">
                  {initiumData?.year === 2026 ? '₹1 LAKH RUPEES' : (initiumData?.theme || 'FESTIVAL').toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Category Chips Bar */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
              <span className="font-mono text-xs font-black uppercase tracking-wider text-[#111111]">
                CONFIRMED STAGE CATEGORIES (HOVER/TAP FOR RESULTS & BOUNTY):
              </span>
              <div className="font-mono text-xs bg-[#E53A27] text-white px-3 py-1.5 border-2 border-[#111111] font-bold shadow-[2px_2px_0px_#111111]">
                {selectedBounty}
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 mt-3">
              {prizeCategories.map((c, i) => (
                <span
                  key={i}
                  onMouseEnter={() => setSelectedBounty(`${c.name}: ${c.bounty}`)}
                  onClick={() => setSelectedBounty(`${c.name}: ${c.bounty}`)}
                  className="fest-chip cursor-pointer px-3 py-2 bg-[#FAF3E0] border-2 border-[#111111] font-mono text-xs uppercase font-extrabold hover:bg-[#E53A27] hover:text-white transition-all shadow-[2px_2px_0px_#111111]"
                >
                  {c.name}
                </span>
              ))}
            </div>
          </div>

          {/* Action CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-4 border-t-2 border-dashed border-[#111111]/20">
            {reports.length > 0 ? (
              reports.map((rep, idx) => (
                <a
                  key={idx}
                  href={withBase(rep.url)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-6 py-3.5 bg-white text-[#111111] font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-[#FAF3E0] transition-colors btn-tactile inline-flex items-center gap-2"
                >
                  <span>{rep.title} (PDF)</span> 📄
                </a>
              ))
            ) : (
              <a
                href={withBase(initiumData?.rules_pdf_url || '/uploads/initium-2026-report.pdf')}
                target="_blank"
                rel="noreferrer"
                download
                className="px-6 py-3.5 bg-white text-[#111111] font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-[#FAF3E0] transition-colors btn-tactile inline-flex items-center gap-2"
              >
                <span>DOWNLOAD FESTIVAL REPORT (PDF)</span> 📄
              </a>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};
