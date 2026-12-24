import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Calendar, MapPin, Layers, Trophy } from 'lucide-react';

export const NHMUNSection = () => {
  const [nhmunData, setNhmunData] = useState(null);
  const [committees, setCommittees] = useState([]);
  const { addToast } = useToast();

  useEffect(() => {
    loadNHMUN();
  }, []);

  const loadNHMUN = async () => {
    try {
      const data = await api.get('/api/nhmun');
      if (data.edition) {
        setNhmunData(data.edition);
        setCommittees(data.committees || []);
      }
    } catch (err) {
      console.error('Failed to load NHMUN data:', err);
    }
  };

  const defaultCommittees = [
    { name: 'GENERAL ASSEMBLY', code: 'UNGA - DISEC', delegate_count: '80 DELEGATES', description: 'Disarmament & International Security: Regulation of Autonomous AI Weapon Systems in Civil Conflicts.', moderator_info: 'CHAIR CO-DIRECTORATE', badge_type: 'PRIMARY' },
    { name: 'SECURITY COUNCIL', code: 'UNSC', delegate_count: 'CRISIS CABAL', description: 'Continuous Crisis Committee: Maritime Sovereignty, Choke-Point Disruptions & Asymmetric Escalation.', moderator_info: 'VETO POWERS ACTIVE', badge_type: 'SECONDARY' },
    { name: 'ALL INDIA MEET', code: 'AIPPM', delegate_count: 'INDIAN PARLIAMENT', description: 'Review of Inter-State Water Treaties, Federal Fiscal Autonomy, and Electoral Reform Frameworks.', moderator_info: 'BILINGUAL (EN/HINDI)', badge_type: 'TERTIARY' },
    { name: 'PRESS CORPS', code: 'IPC', delegate_count: 'FOURTH ESTATE', description: 'Investigative journalism, press conferences, leaked communiqués, photojournalism, and midnight gazettes.', moderator_info: 'CHIEF EDITORS BENCH', badge_type: 'PRIMARY' }
  ];

  const commList = committees.length > 0 ? committees : defaultCommittees;
  const secretariat = nhmunData?.secretariat_info_json
    ? (typeof nhmunData.secretariat_info_json === 'string'
        ? (() => { try { return JSON.parse(nhmunData.secretariat_info_json); } catch { return {}; } })()
        : nhmunData.secretariat_info_json)
    : {};

  const gridColsClass = commList.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#0f172a] text-white relative" id="nhmun-center">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-16 border-b border-slate-700 pb-8">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF4D97] text-white font-mono text-xs uppercase font-bold border border-slate-600 shadow-[2px_2px_0px_#ffffff]">
                <span className="material-symbols-outlined text-[16px]">flag</span>
                {nhmunData?.title || 'NHMUN 2025'} // {secretariat.dates || 'DIPLOMATIC OPERATIONS'} ★
              </div>
              {secretariat.bestDelegation && (
                <span className="px-3 py-1 bg-[#F5B800] text-[#111111] font-mono text-xs uppercase font-black border border-slate-600">
                  BEST DELEGATION: {secretariat.bestDelegation}
                </span>
              )}
            </div>
            <h2 className="font-serif text-4xl sm:text-6xl uppercase tracking-tight text-white leading-none font-black">
              NHMUN <span className="text-[#00B4E6] font-serif italic block sm:inline">COMMAND CENTER</span>
            </h2>
            <p className="font-sans text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed mt-5">
              {nhmunData?.description || 'New Horizon Model United Nations is an arena of diplomatic consensus and strategic crisis resolution. Explore committees, agendas, and background guides.'}
            </p>

            {/* Structured Conference Facts Strip */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl">
              {secretariat.dates && (
                <div className="px-3.5 py-2.5 bg-slate-900/90 border border-slate-700 shadow-[3px_3px_0px_#00B4E6]">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#00B4E6] font-bold">
                    <Calendar className="w-3.5 h-3.5" /> Dates
                  </span>
                  <span className="block font-mono text-xs font-extrabold text-white mt-1">
                    {secretariat.dates}
                  </span>
                </div>
              )}

              {secretariat.venue && (
                <div className="px-3.5 py-2.5 bg-slate-900/90 border border-slate-700 shadow-[3px_3px_0px_#FF4D97]">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#FF4D97] font-bold">
                    <MapPin className="w-3.5 h-3.5" /> Venue
                  </span>
                  <span className="block font-mono text-xs font-extrabold text-white mt-1">
                    {secretariat.venue}
                  </span>
                </div>
              )}

              {commList.length > 0 && (
                <div className="px-3.5 py-2.5 bg-slate-900/90 border border-slate-700 shadow-[3px_3px_0px_#ffffff]">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                    <Layers className="w-3.5 h-3.5" /> Committees
                  </span>
                  <span className="block font-mono text-xs font-extrabold text-white mt-1">
                    {commList.map((c) => c.code).join(' • ')}
                  </span>
                </div>
              )}

              {secretariat.bestDelegation && (
                <div className="px-3.5 py-2.5 bg-slate-900/90 border border-slate-700 shadow-[3px_3px_0px_#F5B800]">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#F5B800] font-bold">
                    <Trophy className="w-3.5 h-3.5" /> Best Delegation
                  </span>
                  <span className="block font-mono text-xs font-extrabold text-[#F5B800] mt-1">
                    {secretariat.bestDelegation}
                  </span>
                </div>
              )}
            </div>
          </div>

          {nhmunData?.hero_media_url && (
            <a
              href={withBase(nhmunData.hero_media_url)}
              target="_blank"
              rel="noreferrer"
              className="block w-48 sm:w-56 shrink-0 bg-slate-950 border-2 border-slate-600 shadow-[6px_6px_0px_#00B4E6] p-1.5 hover:scale-[1.03] transition-transform"
              title="Open NHMUN Official Poster"
            >
              <img
                src={withBase(nhmunData.hero_media_url)}
                alt={`${nhmunData.title || 'NHMUN'} Official Poster`}
                className="w-full h-56 sm:h-64 object-contain"
              />
            </a>
          )}
        </div>

        {/* Committee Cards Grid */}
        <div className={`grid ${gridColsClass} gap-6 sm:gap-8`}>
          {commList.map((c, i) => (
            <div
              key={i}
              className="p-6 sm:p-8 bg-slate-900 border-2 border-slate-700 shadow-[6px_6px_0px_#FF4D97] hover:border-[#00B4E6] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 bg-[#00B4E6] text-white font-mono text-xs font-bold uppercase border border-slate-600">
                    {c.code}
                  </span>
                  <span className="font-mono text-[11px] text-slate-300 font-bold text-right">
                    {c.delegate_count}
                  </span>
                </div>
                <h4 className="font-serif text-xl sm:text-2xl font-bold text-white mb-2 leading-tight">
                  {c.name}
                </h4>
                <p className="font-sans text-base text-slate-300 mb-6 leading-relaxed">
                  {c.description}
                </p>
              </div>
              <div className="font-mono text-xs text-[#F5B800] uppercase font-bold border-t border-slate-800 pt-3">
                {c.moderator_info}
              </div>
            </div>
          ))}
        </div>

        {/* Secretariat Inquiry & Official Reports Bar */}
        <div className="mt-16 p-8 bg-slate-800/90 border-2 border-slate-700 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[8px_8px_0px_#000000]">
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[#F5B800] text-[36px]">mark_email_read</span>
            <div>
              <div className="font-mono text-xs uppercase font-extrabold text-white tracking-wider">
                DELEGATE ENQUIRIES & SECRETARIAT DESK
              </div>
              <div className="font-sans text-base text-slate-300 mt-1">
                Reach the Secretary General directly: {secretariat.email || 'secretariat@nhmun.org'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {secretariat.reportPdfUrl && (
              <a
                href={withBase(secretariat.reportPdfUrl)}
                target="_blank"
                rel="noreferrer"
                download
                className="px-5 py-3 bg-[#00B4E6] text-white font-mono text-xs uppercase font-extrabold border-2 border-white shadow-[3px_3px_0px_#000000] hover:bg-[#0284c7] transition-colors inline-flex items-center gap-2"
              >
                <span>NHMUN 2025 REPORT (PDF)</span> 📄
              </a>
            )}
            {secretariat.orientationReportUrl && (
              <a
                href={withBase(secretariat.orientationReportUrl)}
                target="_blank"
                rel="noreferrer"
                download
                className="px-5 py-3 bg-slate-900 text-[#F5B800] font-mono text-xs uppercase font-extrabold border-2 border-[#F5B800] shadow-[3px_3px_0px_#000000] hover:bg-slate-950 transition-colors inline-flex items-center gap-2"
              >
                <span>MUNSOC ORIENTATION REPORT (PDF)</span> 📄
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
