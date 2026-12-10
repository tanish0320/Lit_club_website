import React from 'react';

export const VisualManifesto = () => {
  return (
    <section className="w-full py-20 lg:py-28 bg-[#EBDCBF] border-b-2 border-[#111111] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Kinetic Words Manifesto */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="inline-block self-start px-3.5 py-1.5 bg-[#E53A27] text-white font-mono text-xs font-extrabold uppercase border-2 border-[#111111] rotate-1 shadow-[3px_3px_0px_#111111]">
            NO BORING ESSAYS. NO POLITE SILENCE.
          </div>

          <div className="font-serif text-3xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[1.1] font-black space-y-1.5 my-2">
            <span className="manifesto-line block text-[#111111] hover:text-[#E53A27] transition-colors">
              WE WRITE.
            </span>
            <span className="manifesto-line block text-[#00B4E6] italic pl-4 lg:pl-8">
              WE ARGUE.
            </span>
            <span className="manifesto-line block text-[#111111] pl-8 lg:pl-16">
              WE PERFORM.
            </span>
            <span className="manifesto-line inline-block bg-[#FF4D97] text-white px-3.5 py-1 border-2 border-[#111111] -rotate-1 shadow-[3px_3px_0px_#111111]">
              WE QUESTION.
            </span>
            <span className="manifesto-line block text-[#00B4E6] pl-10 lg:pl-20">
              WE CREATE.
            </span>
            <span className="manifesto-line block text-[#E53A27] italic font-serif pl-6">
              WE LISTEN & WE THINK.
            </span>
            <span className="manifesto-line block text-[#111111] font-sans font-bold text-2xl sm:text-4xl pl-12 lg:pl-28">
              WE TELL STORIES.
            </span>
          </div>

          <div className="mt-4">
            <div className="inline-block px-5 py-2.5 bg-[#111111] text-white font-serif text-lg sm:text-xl uppercase font-bold tracking-tight shadow-[5px_5px_0px_#FF4D97]">
              THIS IS THE LITERARY CLUB.
            </div>
          </div>
        </div>

        {/* Authentic Collage Card Intro */}
        <div className="lg:col-span-5 relative">
          <div className="p-8 lg:p-10 bg-white border-2 border-[#111111] shadow-[8px_8px_0px_#111111] rotate-1 relative">
            {/* Tape strip top */}
            <div className="absolute -top-3.5 left-10 w-28 h-6 bg-[#FF4D97] border border-[#111111] text-white font-mono text-[10px] font-bold flex items-center justify-center -rotate-3 pointer-events-none">
              ★ HEROES ★
            </div>

            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-4 mb-5">
              <span className="font-mono text-xs uppercase tracking-wider text-[#E53A27] font-black">
                DISPATCH FROM BELLANDUR
              </span>
              <span className="font-mono text-xs uppercase font-bold text-[#111111]">
                VOL. NHCE // 2025
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight mb-4 text-[#111111]">
              Where engineers drop code for cadences.
            </h3>

            <p className="font-sans text-base text-[#111111] leading-relaxed mb-6 max-w-md">
              We are the official literary & debate society of New Horizon College of Engineering. Founded by rebels who believe logic without rhetoric is hollow, we gather poets, policy debaters, slam performers, trivia masters, and storytellers under one chaotic, beautiful roof.
            </p>

            <div className="p-4 bg-[#FAF3E0] border-2 border-[#111111] flex items-start gap-3.5 mb-6">
              <span className="material-symbols-outlined text-[#00B4E6] text-[24px] shrink-0 mt-0.5">verified</span>
              <div className="font-sans text-xs sm:text-sm text-[#111111] font-medium leading-relaxed">
                Open to all departments: CSE, AIML, Mech, Civil, ECE & beyond. Zero audition anxiety. Just bring your mind and a pen.
              </div>
            </div>

            <div className="pt-4 border-t-2 border-dashed border-[#111111]/30 flex flex-wrap items-center justify-between text-xs font-mono font-bold text-[#111111] gap-2">
              <span className="text-[#5c403f]">TUESDAY & THURSDAY 4:45 PM</span>
              <span className="text-[#E53A27] bg-[#F5B800] px-2.5 py-1 border border-[#111111] font-black">AUDITORIUM 2</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
