import React, { useState } from 'react';

export const HeroSection = ({ homepageData }) => {
  const defaultVerbs = [
    { verb: 'WRITE', badge: 'FLASH FICTION & ZINES', sub: 'INK LAB // ROOM 304', desc: 'Pour unfiltered prose onto pulp. Our creative writing circle publishes the biannual print zine, hosts 20-minute rapid-fire flash fiction sprints, and turns everyday campus rumors into epic anthologies.' },
    { verb: 'ARGUE', badge: 'MODEL UNITED NATIONS', sub: 'DIPLOMATIC WING // AUDI 2', desc: 'Draft multi-state resolutions, survive midnight diplomatic crises, and negotiate global treaties under pressure in the NHMUN wing.' },
    { verb: 'PERFORM', badge: 'SPOKEN WORD & SLAM', sub: 'STAGE GUILD // AMPHITHEATER', desc: 'Grab the open mic. Bangalore performance poets train students in cadence, visceral storytelling, crowd control, and slam pacing.' },
    { verb: 'QUESTION', badge: 'PARLIAMENTARY DEBATES', sub: 'DISPUTATION ROOM // CS BLOCK', desc: 'Tear through fallacies. We challenge geopolitical orthodoxy, AI ethics, and judicial doctrine in 7-minute British Parliamentary format.' },
    { verb: 'DEBATE', badge: 'OXFORD RULES TOURNAMENT', sub: 'CROSSFIRE DERBY // SEMINAR 1', desc: 'Two sides. Zero compromise. Turncoat rounds, cross-examinations, and inter-branch rivalry where only sharp logic survives.' },
    { verb: 'CREATE', badge: 'PRINT CHRONICLES & DESIGN', sub: 'CREATIVE DESK // BELLANDUR', desc: 'Scrapbook layout artists, analog collage illustrators, and type nerds designing physical student publications that smell like real printer ink.' },
    { verb: 'STORYTELL', badge: 'OPEN MIC & ACOUSTIC', sub: 'NO-FILTER FRIDAYS // CANTEEN', desc: 'From hilarious Bangalore auto driver misadventures to heartfelt coming-of-age monologues, this is the student storytelling lounge.' },
    { verb: 'PROVOKE', badge: 'RADICAL THOUGHT LAB', sub: 'THE CRITIQUE CIRCLE', desc: 'Why follow conventional syllabus essays? We hold provocative panel teardowns of censorship, dystopian sci-fi, and intellectual rebellion.' }
  ];

  const verbs = homepageData?.verbs_json
    ? (typeof homepageData.verbs_json === 'string' ? JSON.parse(homepageData.verbs_json) : homepageData.verbs_json)
    : defaultVerbs;

  const metrics = homepageData?.metrics_json
    ? (typeof homepageData.metrics_json === 'string' ? JSON.parse(homepageData.metrics_json) : homepageData.metrics_json)
    : [
        { stat: '420+', label: 'ACTIVE WORDSMITHS' },
        { stat: '₹1 LAKH', label: 'INITIUM PRIZE POOL' },
        { stat: '08', label: 'INTER-COLLEGE TROPHIES WON' }
      ];

  const [activeVerbIndex, setActiveVerbIndex] = useState(0);
  const activeVerb = verbs[activeVerbIndex] || verbs[0];

  return (
    <section className="relative w-full pt-32 pb-20 sm:pt-40 sm:pb-28 bg-[#FAF3E0] border-b-2 border-[#111111] overflow-hidden">
      {/* Subtle Graph Grid Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-15 bg-[radial-gradient(#111111_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center text-center">
        
        {/* 1. Overline Badge */}
        <div className="hero-overline inline-flex items-center gap-2.5 px-4 py-1.5 bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111] -rotate-1 mb-8">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E53A27] animate-ping" />
          <span className="font-mono text-xs uppercase text-[#111111] tracking-wider font-bold">
            {homepageData?.hero_overline || 'OFFICIAL STUDENT COLLECTIVE // 2026-2027'}
          </span>
          <span className="px-2 py-0.5 bg-[#E53A27] text-white font-mono text-[10px] font-bold">
            VOL. 04
          </span>
        </div>

        {/* 2. Main Title */}
        <div className="w-full max-w-4xl text-center mb-8">
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-black text-[#111111] uppercase tracking-tight leading-[1.05] select-none">
            LITERARY{' '}
            <span className="relative inline-block text-[#E53A27] ml-1 sm:ml-2">
              CLUB
              {/* Highlight Bar */}
              <span className="absolute left-0 bottom-1.5 w-full h-3 sm:h-5 bg-[#F5B800] -z-10 -rotate-1 transform origin-bottom-left" />
              {/* Crown SVG */}
              <svg className="absolute -top-7 right-0 w-8 h-7 sm:w-10 sm:h-8 text-[#735c00] -rotate-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" viewBox="0 0 40 30">
                <path d="M5 25 L10 10 L20 20 L30 8 L35 25 Z" />
                <circle cx="10" cy="8" fill="currentColor" r="2" />
                <circle cx="20" cy="18" fill="currentColor" r="2" />
                <circle cx="30" cy="6" fill="currentColor" r="2" />
              </svg>
            </span>
          </h1>

          {/* 3. Subtitle Tagline */}
          <p className="hero-subtitle font-serif italic text-xl sm:text-2xl lg:text-3xl text-[#5c403f] mt-6 font-bold max-w-3xl mx-auto leading-relaxed">
            “Words expressed, <span className="text-[#00B4E6]">Emotions embraced</span>, Literature revolutionised.”
          </p>
        </div>

        {/* 4. Interactive Mechanical Verb Sandbox */}
        <div className="hero-sandbox w-full max-w-4xl mt-10 p-6 sm:p-8 bg-white border-2 border-[#111111] shadow-[8px_8px_0px_#111111] relative text-left">
          {/* Tape corners */}
          <span className="absolute -top-3.5 -left-4 w-20 h-6 bg-[#EBDCBF] border border-[#111111] -rotate-12 pointer-events-none" />
          <span className="absolute -bottom-3.5 -right-4 w-20 h-6 bg-[#EBDCBF] border border-[#111111] rotate-6 pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 border-b-2 border-dashed border-[#111111]/30 pb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E53A27] text-[22px]">psychology_alt</span>
              <span className="font-mono text-xs uppercase tracking-wider text-[#111111] font-bold">
                TAP A VERB // CHOOSE YOUR WEAPON:
              </span>
            </div>
            <span className="font-mono text-xs text-[#5c403f] uppercase bg-[#EBDCBF] px-2.5 py-1 border border-[#111111] font-bold">
              Interactive Sandbox
            </span>
          </div>

          {/* Verb Matrix Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 py-3">
            {verbs.map((v, idx) => {
              const isActive = idx === activeVerbIndex;
              return (
                <button
                  key={v.verb}
                  onClick={() => setActiveVerbIndex(idx)}
                  className={`px-4 py-2 border-2 border-[#111111] font-mono text-xs uppercase font-extrabold transition-all shadow-[2px_2px_0px_#111111] ${
                    isActive
                      ? 'bg-[#E53A27] text-white scale-105 shadow-[4px_4px_0px_#111111]'
                      : 'bg-[#FAF3E0] text-[#111111] hover:bg-[#F5B800]'
                  }`}
                >
                  {v.verb}
                </button>
              );
            })}
          </div>

          {/* Verb Detail Callout */}
          <div className="mt-6 p-6 border-2 border-[#111111] bg-[#FAF3E0] transition-all">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
              <span className="px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-bold uppercase border border-[#111111]">
                {activeVerb.badge}
              </span>
              <span className="font-mono text-xs text-[#00B4E6] font-bold tracking-wider">
                {activeVerb.sub}
              </span>
            </div>
            <p className="font-sans text-base text-[#111111] font-normal leading-relaxed mt-3 max-w-3xl">
              {activeVerb.desc}
            </p>
          </div>
        </div>

        {/* 5. Metrics Ribbon */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-6">
          {metrics.map((m, idx) => (
            <div
              key={idx}
              className={`px-8 py-4 border-2 border-[#111111] shadow-[5px_5px_0px_#111111] flex items-center gap-4 ${
                idx % 2 === 0 ? '-rotate-1 bg-[#F5B800]' : 'rotate-2 bg-[#EBDCBF]'
              }`}
            >
              <span className="font-serif text-3xl sm:text-4xl font-black text-[#E53A27] leading-none">
                {m.stat}
              </span>
              <span className="font-mono text-xs font-bold uppercase text-[#111111] leading-tight text-left">
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
