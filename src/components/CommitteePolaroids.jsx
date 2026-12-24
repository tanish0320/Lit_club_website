import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { MemberModal } from './MemberModal';

export const CommitteePolaroids = () => {
  const [members, setMembers] = useState([]);
  const [selectedTenure, setSelectedTenure] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/committee');
      const list = data.members || [];
      setMembers(list);
      const uniqueTenures = [...new Set(list.map((m) => m.academic_year).filter(Boolean))].sort((a, b) => b.localeCompare(a));
      if (uniqueTenures.length > 0) {
        setSelectedTenure(uniqueTenures[0]);
      }
    } catch (err) {
      console.error('Failed to load committee members:', err);
    } finally {
      setLoading(false);
    }
  };

  const tenures = [...new Set(members.map((m) => m.academic_year).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  const visibleMembers = selectedTenure
    ? members.filter((m) => m.academic_year === selectedTenure)
    : members;

  const tilts = ['-rotate-2', 'rotate-2', '-rotate-1', 'rotate-3'];
  const badgeColors = ['bg-primary text-on-primary', 'bg-secondary text-on-secondary', 'bg-tertiary-fixed text-on-tertiary-fixed', 'bg-primary-container text-on-primary-container'];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#EBDCBF] border-b-2 border-[#111111] relative" id="people-section">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="inline-block px-3 py-1 bg-[#00B4E6] text-white font-mono text-xs font-bold uppercase border-2 border-[#111111] -rotate-1 shadow-[2px_2px_0px_#111111] mb-3">
              EXECUTIVE CABINET {selectedTenure || '2026-27'}
            </div>
            <h2 className="font-serif text-4xl sm:text-6xl uppercase tracking-tight text-[#111111] font-black leading-none">
              MEET THE{' '}
              <span className="text-[#E53A27] font-serif italic block sm:inline mt-1 sm:mt-0">
                CURATORS
              </span>{' '}
              OF CHAOS
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <p className="font-sans text-base text-[#111111] max-w-md leading-relaxed lg:text-right">
              Run by students, loved by faculty, powered by excessive canteen chai and midnight WhatsApp voice notes.
            </p>
            {tenures.length > 1 && (
              <div className="flex flex-wrap items-center p-1.5 bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111]" id="tenure-controls">
                {tenures.map((t) => {
                  const isActive = selectedTenure === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setSelectedTenure(t)}
                      className={`px-3.5 py-2 font-mono text-xs font-extrabold uppercase transition-all ${
                        isActive
                          ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111] border border-[#111111]'
                          : 'hover:bg-[#EBDCBF] text-[#111111]'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Polaroid Cards Grid */}
        {loading ? (
          <div className="text-center py-20 font-mono text-lg uppercase text-[#111111] animate-pulse font-bold">
            Developing Executive Polaroids...
          </div>
        ) : visibleMembers.length === 0 ? (
          <div className="text-center py-16 p-10 bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111]">
            <p className="font-serif text-2xl uppercase font-bold text-[#111111]">
              No active committee cabinet members configured.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {visibleMembers.map((m, i) => {
              const tiltClass = tilts[i % tilts.length];
              const badgeBgs = ['bg-[#E53A27] text-white', 'bg-[#00B4E6] text-white', 'bg-[#F5B800] text-[#111111]', 'bg-[#111111] text-white'];
              const badgeBg = badgeBgs[i % badgeBgs.length];

              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMember(m)}
                  className={`polaroid-card cursor-pointer bg-white border-2 border-[#111111] p-4 pb-6 shadow-[6px_6px_0px_#111111] ${tiltClass} hover:rotate-0 hover:scale-105 transition-all relative flex flex-col justify-between`}
                >
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#F5B800]/90 border border-[#111111] rotate-1 pointer-events-none" />

                  <div>
                    <div className="w-full h-60 overflow-hidden border-2 border-[#111111] mb-4 bg-[#EBDCBF]">
                      <img
                        className="w-full h-full object-cover"
                        src={withBase(m.photograph_url)}
                        alt={m.name}
                      />
                    </div>

                    <div className="px-1 text-center">
                      <h4 className="font-serif text-2xl font-black leading-tight text-[#111111]">
                        {m.name}
                      </h4>
                      <span className={`font-mono text-xs uppercase font-extrabold px-2.5 py-1 ${badgeBg} inline-block my-2 border border-[#111111] shadow-[1px_1px_0px_#111111]`}>
                        {m.role}
                      </span>
                      {m.quote && (
                        <div className="font-serif italic text-sm text-[#111111] mt-2 line-clamp-3 leading-relaxed">
                          “{m.quote}”
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="font-mono text-xs font-bold text-[#00B4E6] text-center mt-4 border-t-2 border-dashed border-[#111111]/30 pt-2">
                    {m.department}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <MemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />
    </section>
  );
};
