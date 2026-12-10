import React from 'react';
import { useToast } from '../context/ToastContext';

export const ActivityWings = () => {
  const { addToast } = useToast();

  const wings = [
    {
      title: 'DEBATES',
      sub: 'Parliamentary • Oxford • Turncoat',
      badge: 'SHARP TONGUES',
      icon: 'gavel',
      badgeBg: 'bg-primary text-on-primary',
      desc: 'High-velocity clash of logic and rhetoric. Weekly parliamentary sessions dissecting tech ethics, geopolitics, and philosophical paradoxes.',
      prompt: 'PROMPT: “This House would ban algorithmic emotional detection in job interviews.”',
      actionText: 'EXPLORE DEBATES →',
      onAction: () => addToast('Debate Sessions: Every Tuesday 5:00 PM at Audi 2. Drop in without prep!', 'info')
    },
    {
      title: 'NHMUN',
      sub: 'Diplomacy • Crisis • Treaties',
      badge: 'GLOBAL SUMMIT',
      icon: 'public',
      badgeBg: 'bg-secondary text-on-secondary',
      desc: 'Our premier Model United Nations wing. Simulate international security cabinets, pass binding resolutions, and negotiate multi-party peace pacts.',
      prompt: 'ACTIVE AGENDA: UN Security Council: Crisis in maritime choke-points.',
      actionText: 'ENTER MUN COMMAND →',
      onAction: () => {
        const el = document.getElementById('nhmun-center');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      title: 'POETRY & SLAM',
      sub: 'Spoken Word • Meter • Verses',
      badge: '3-MINUTE TRUTHS',
      icon: 'mic',
      badgeBg: 'bg-tertiary-fixed text-on-tertiary-fixed',
      desc: 'Raw verses, cadence, and heart-gripping meter. Bangalore slam champions teach stage presence, breathing control, and metaphorical punches.',
      prompt: 'CHALLENGE: Write an ode to Bangalore rain using zero weather words.',
      actionText: 'READ SLAM RECAPS →',
      onAction: () => addToast('Poetry Circle meets every Friday under the canteen amphitheater at 5 PM.', 'info')
    },
    {
      title: 'LIT & GEN QUIZ',
      sub: 'Pop Culture • Sci-Fi • Trivia',
      badge: 'BRAIN BATTLES',
      icon: 'quiz',
      badgeBg: 'bg-tertiary text-on-tertiary',
      desc: 'Fast-paced buzzer matches spanning obscure mythological lore, cinema, Dystopian literature, graphic novels, and current affairs.',
      prompt: 'SAMPLE: “Which Booker Prize winner\'s protagonist survived on a lifeboat with a Bengal tiger?”',
      actionText: 'TEST YOUR TRIVIA →',
      onAction: () => addToast('Answer: Yann Martel (Life of Pi). Next Quiz round on Thursday at 4:30 PM!', 'info')
    },
    {
      title: 'CREATIVE WRITING',
      sub: 'Flash Fiction • Zines • Speculative',
      badge: 'PRINT ZINE PRESS',
      icon: 'history_edu',
      badgeBg: 'bg-on-surface text-surface',
      desc: 'The writers\' forge. We build the physical college zine, teach world-building craft, and publish original student manuscripts every semester.',
      prompt: 'ANTHOLOGIES: Explore original prose, micro-fiction, and student manuscripts.',
      actionText: 'READ LITERARY ARCHIVE →',
      onAction: () => {
        const el = document.getElementById('literary-wall-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      title: 'OPEN MIC SESSIONS',
      sub: 'Storytelling • Acoustic • Monologues',
      badge: 'NO FILTERS',
      icon: 'theater_comedy',
      badgeBg: 'bg-primary-container text-on-primary-container',
      desc: 'A safe, uncensored spotlight. Stand-up comedy testing campus bits, melancholic guitar ballads, and storytelling sessions under fairy lights.',
      prompt: 'CAMPUS SPOTLIGHT: 5-minute sets covering satire, acoustic verse, and monologues.',
      actionText: 'EXPLORE RECENT SESSIONS →',
      onAction: () => {
        const el = document.querySelector('.event-poster-card');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#FAF3E0] border-b-2 border-[#111111]" id="activities-section">
      <div className="max-w-7xl mx-auto">
        {/* Section Header with generous whitespace */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <div className="inline-block px-3 py-1 bg-[#00B4E6] text-white font-mono text-xs font-bold uppercase border-2 border-[#111111] -rotate-1 shadow-[2px_2px_0px_#111111] mb-3">
              SIX WAYS TO START AN ARGUMENT
            </div>
            <h2 className="font-serif text-4xl sm:text-6xl font-black uppercase text-[#111111] tracking-tight leading-none">
              WHAT HAPPENS{' '}
              <span className="text-[#E53A27] italic font-serif block sm:inline mt-1 sm:mt-0">
                HERE?
              </span>
            </h2>
          </div>
          <p className="font-sans text-base sm:text-lg text-[#111111] max-w-xl leading-relaxed">
            Pick your battleground. Whether you want to tear down foreign policies in a suit or recite raw verses in torn sneakers, we have a desk waiting for you.
          </p>
        </div>

        {/* 6 Distinct Activity Wings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          {/* 1. DEBATES */}
          <div className="activity-card bg-white border-2 border-[#111111] p-6 sm:p-8 shadow-[6px_6px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] hover:-translate-y-1 transition-all flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-bold border border-[#111111] uppercase rotate-2 shadow-[2px_2px_0px_#111111]">
              SHARP TONGUES
            </div>
            <div>
              <div className="w-12 h-12 bg-[#F5B800] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-[#111111] text-[26px]">gavel</span>
              </div>
              <h3 className="font-serif text-2xl font-black uppercase text-[#111111] mb-1">
                DEBATES
              </h3>
              <span className="font-mono text-xs font-bold uppercase text-[#00B4E6] block mb-4">
                Parliamentary • Oxford • Turncoat
              </span>
              <p className="font-sans text-base text-[#111111] leading-relaxed mb-6">
                High-velocity clash of logic and rhetoric. Weekly parliamentary sessions dissecting tech ethics, geopolitics, and philosophical paradoxes.
              </p>
              <div className="p-4 bg-[#F5B800] border-2 border-[#111111] font-mono text-xs font-bold text-[#111111] shadow-[3px_3px_0px_#111111] mb-6">
                PROMPT: “This House would ban algorithmic emotional detection in job interviews.”
              </div>
            </div>
            <button
              onClick={() => addToast('Debate Sessions: Every Tuesday 5:00 PM at Audi 2. Drop in without prep!', 'info')}
              className="w-full py-3 bg-[#111111] text-white font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#E53A27] hover:bg-[#E53A27] transition-colors btn-tactile"
            >
              EXPLORE DEBATES →
            </button>
          </div>

          {/* 2. NHMUN */}
          <div className="activity-card bg-[#0f172a] text-white border-2 border-[#111111] p-6 sm:p-8 shadow-[6px_6px_0px_#00B4E6] hover:shadow-[10px_10px_0px_#00B4E6] hover:-translate-y-1 transition-all flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-[#00B4E6] text-white font-mono text-xs font-bold border border-slate-700 uppercase -rotate-1 shadow-[2px_2px_0px_#ffffff]">
              GLOBAL SUMMIT
            </div>
            <div>
              <div className="w-12 h-12 bg-[#00B4E6] border-2 border-white flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-white text-[26px]">public</span>
              </div>
              <h3 className="font-serif text-2xl font-black uppercase text-white mb-1">
                NHMUN COMMAND
              </h3>
              <span className="font-mono text-xs font-bold uppercase text-secondary-fixed block mb-4">
                Diplomacy • Crisis • Treaties
              </span>
              <p className="font-sans text-base text-slate-200 leading-relaxed mb-6">
                Our premier Model United Nations wing. Simulate international security cabinets, pass binding resolutions, and negotiate multi-party peace pacts.
              </p>
              <div className="p-4 bg-slate-900 border border-slate-700 font-mono text-xs font-bold text-slate-300 mb-6">
                ACTIVE AGENDA: UN Security Council: Crisis in maritime choke-points.
              </div>
            </div>
            <button
              onClick={() => {
                const el = document.getElementById('nhmun-center');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-3 bg-[#00B4E6] text-white font-mono text-xs uppercase font-extrabold border-2 border-white shadow-[3px_3px_0px_#ffffff] hover:bg-blue-600 transition-colors btn-tactile"
            >
              ENTER MUN COMMAND →
            </button>
          </div>

          {/* 3. POETRY & SLAM */}
          <div className="activity-card bg-[#fffdf0] border-2 border-[#111111] p-6 sm:p-8 shadow-[6px_6px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] hover:-translate-y-1 transition-all flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-[#F5B800] text-[#111111] font-mono text-xs font-bold border border-[#111111] uppercase rotate-3 shadow-[2px_2px_0px_#111111]">
              3-MINUTE TRUTHS
            </div>
            <div>
              <div className="w-12 h-12 bg-[#E53A27] text-white border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-[26px]">mic</span>
              </div>
              <h3 className="font-serif text-2xl font-black uppercase text-[#111111] mb-1">
                POETRY & SLAM
              </h3>
              <span className="font-mono text-xs font-bold uppercase text-[#E53A27] block mb-4">
                Spoken Word • Meter • Verses
              </span>
              <blockquote className="font-serif italic text-base text-[#111111] leading-relaxed mb-4 border-l-4 border-[#E53A27] pl-3">
                “Raw verses, cadence, and metaphorical punches delivered on an open amphitheater stage.”
              </blockquote>
              <div className="p-3 bg-[#EBDCBF] border border-[#111111] font-mono text-xs font-bold text-[#111111] mb-6">
                CHALLENGE: Write an ode to Bangalore rain using zero weather words.
              </div>
            </div>
            <button
              onClick={() => addToast('Poetry Circle meets every Friday under the canteen amphitheater at 5 PM.', 'info')}
              className="w-full py-3 bg-[#E53A27] text-white font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-black transition-colors btn-tactile"
            >
              READ SLAM RECAPS →
            </button>
          </div>

          {/* 4. LIT & GEN QUIZ */}
          <div className="activity-card bg-[#e3f2fd] border-2 border-[#111111] p-6 sm:p-8 shadow-[6px_6px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] hover:-translate-y-1 transition-all flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-[#00B4E6] text-white font-mono text-xs font-bold border border-[#111111] uppercase -rotate-2 shadow-[2px_2px_0px_#111111]">
              BRAIN BATTLES
            </div>
            <div>
              <div className="w-12 h-12 bg-white border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-[#00B4E6] text-[26px]">quiz</span>
              </div>
              <h3 className="font-serif text-2xl font-black uppercase text-[#111111] mb-1">
                LIT & GEN QUIZ
              </h3>
              <span className="font-mono text-xs font-bold uppercase text-[#00B4E6] block mb-4">
                Pop Culture • Sci-Fi • Trivia
              </span>
              <p className="font-sans text-base text-[#111111] leading-relaxed mb-4">
                Fast-paced buzzer matches spanning obscure mythological lore, cinema, dystopian literature, graphic novels, and current affairs.
              </p>
              <div className="p-4 bg-white border-2 border-[#111111] font-mono text-xs font-bold text-[#111111] shadow-[2px_2px_0px_#111111] mb-6">
                SAMPLE: “Which Booker Prize winner’s protagonist survived on a lifeboat with a Bengal tiger?”
              </div>
            </div>
            <button
              onClick={() => addToast('Answer: Yann Martel (Life of Pi). Next Quiz round on Thursday at 4:30 PM!', 'info')}
              className="w-full py-3 bg-[#00B4E6] text-white font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-[#111111] transition-colors btn-tactile"
            >
              TEST YOUR TRIVIA →
            </button>
          </div>

          {/* 5. CREATIVE WRITING */}
          <div className="activity-card bg-[#fff9c4] border-2 border-[#111111] p-6 sm:p-8 shadow-[6px_6px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] hover:-translate-y-1 transition-all flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-[#111111] text-white font-mono text-xs font-bold border border-[#111111] uppercase rotate-1 shadow-[2px_2px_0px_#E53A27]">
              PRINT ZINE PRESS
            </div>
            <div>
              <div className="w-12 h-12 bg-[#F5B800] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-[#111111] text-[26px]">history_edu</span>
              </div>
              <h3 className="font-serif text-2xl font-black uppercase text-[#111111] mb-1">
                CREATIVE WRITING
              </h3>
              <span className="font-mono text-xs font-bold uppercase text-[#5c403f] block mb-4">
                Flash Fiction • Zines • Speculative
              </span>
              <p className="font-sans text-base text-[#111111] leading-relaxed mb-4">
                The writers’ forge. We build the physical college zine, teach world-building craft, and publish original student manuscripts every semester.
              </p>
              <div className="p-3 bg-white border border-[#111111] font-mono text-xs font-bold text-[#111111] mb-6">
                ANTHOLOGIES: Explore original prose, micro-fiction, and student manuscripts.
              </div>
            </div>
            <button
              onClick={() => {
                const el = document.getElementById('literary-wall-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-3 bg-[#F5B800] text-[#111111] font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#111111] hover:bg-[#E53A27] hover:text-white transition-colors btn-tactile"
            >
              READ LITERARY ARCHIVE →
            </button>
          </div>

          {/* 6. OPEN MIC SESSIONS */}
          <div className="activity-card bg-[#ffebee] border-2 border-[#111111] p-6 sm:p-8 shadow-[6px_6px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] hover:-translate-y-1 transition-all flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-bold border border-[#111111] uppercase -rotate-1 shadow-[2px_2px_0px_#111111]">
              5 MINUTES. NO PRESSURE.
            </div>
            <div>
              <div className="w-12 h-12 bg-white border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-[#E53A27] text-[26px]">theater_comedy</span>
              </div>
              <h3 className="font-serif text-2xl font-black uppercase text-[#111111] mb-1">
                OPEN MIC SESSIONS
              </h3>
              <span className="font-mono text-xs font-bold uppercase text-[#E53A27] block mb-4">
                Storytelling • Acoustic • Monologues
              </span>
              <p className="font-sans text-base text-[#111111] leading-relaxed mb-4">
                A safe, uncensored spotlight. Stand-up comedy testing campus bits, melancholic guitar ballads, and storytelling sessions under canteen fairy lights.
              </p>
              <div className="p-3 bg-white border border-[#111111] font-mono text-xs font-bold text-[#111111] mb-6">
                CAMPUS SPOTLIGHT: 5-minute sets covering satire, acoustic verse, and monologues.
              </div>
            </div>
            <button
              onClick={() => {
                const el = document.querySelector('.event-poster-card');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-3 bg-[#111111] text-white font-mono text-xs uppercase font-extrabold border-2 border-[#111111] shadow-[3px_3px_0px_#E53A27] hover:bg-[#E53A27] transition-colors btn-tactile"
            >
              EXPLORE RECENT SESSIONS →
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
