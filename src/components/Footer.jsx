import React, { useState } from 'react';
import { useToast } from '../context/ToastContext';

export const Footer = () => {
  const [email, setEmail] = useState('');
  const { addToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    addToast('Subscribed to NHCE Monthly Zine dispatch!', 'success');
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#EBDCBF] border-t-2 border-[#111111] py-20 lg:py-24 text-[#111111] relative">
      <div className="w-full px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-16">
          {/* Brand & Manifesto statement */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="bg-[#111111] p-1 border-2 border-[#111111] shadow-[3px_3px_0px_#E53A27] -rotate-2">
                <span className="font-serif font-black text-white px-2 py-0.5 text-base">LC</span>
              </div>
              <span className="font-mono text-xs text-[#111111] uppercase tracking-widest font-extrabold">
                LITERARY CLUB ARCHIVE
              </span>
            </div>
            <div className="inline-block self-start px-3 py-1 bg-[#FF4D97] text-white font-mono text-xs uppercase border-2 border-[#111111] rotate-1 shadow-[2px_2px_0px_#111111] font-bold">
              ISSUE 2024-25 BACK COVER ★
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] tracking-tight uppercase leading-tight font-black">
              YOUR STORY<br />
              <span className="italic font-serif text-[#E53A27]">STARTS HERE.</span>
            </h2>
            <p className="font-sans text-base text-[#111111] max-w-md leading-relaxed">
              The official creative hub, debate house, and independent literary press of New Horizon College of Engineering, Bellandur, Bengaluru. Slam poetry, MUN, zines, and everything in-between.
            </p>
          </div>

          {/* Newsletter Subscription */}
          <div className="md:col-span-4 flex flex-col justify-between gap-6">
            <div className="p-6 bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111] -rotate-1">
              <div className="font-mono text-xs uppercase text-[#FF4D97] font-black mb-2">
                LITERARY CLUB DISPATCH // MONTHLY ZINE
              </div>
              <div className="font-serif text-xl font-bold uppercase leading-tight mb-3">
                GET THE PRINT CHRONICLES
              </div>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 mt-2">
                <input
                  className="w-full px-3 py-2.5 bg-[#FAF3E0] border-2 border-[#111111] font-mono text-xs focus:outline-none focus:shadow-[2px_2px_0px_#00B4E6]"
                  placeholder="usn@nhce.edu..."
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#00B4E6] text-white border-2 border-[#111111] font-mono text-xs uppercase font-black shadow-[3px_3px_0px_#111111] hover:bg-[#FF4D97] transition-colors whitespace-nowrap"
                >
                  SUBSCRIBE
                </button>
              </form>
            </div>
          </div>

          {/* Connect & Links */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <div className="font-mono text-xs uppercase text-[#5c403f] tracking-wider font-extrabold mb-2">
              CONNECT & ARCHIVES
            </div>
            <a
              className="font-mono text-xs uppercase text-[#111111] hover:text-[#E53A27] transition-colors flex items-center justify-between py-2 border-b-2 border-dashed border-[#111111]/30 font-bold"
              href="https://www.instagram.com/literaryclubnhce/"
              target="_blank"
              rel="noreferrer"
            >
              <span>INSTAGRAM</span>
              <span className="font-sans text-xs text-[#5c403f]">@literaryclubnhce</span>
            </a>
            <a
              className="font-mono text-xs uppercase text-[#111111] hover:text-[#E53A27] transition-colors flex items-center justify-between py-2 border-b-2 border-dashed border-[#111111]/30 font-bold"
              href="https://www.linkedin.com/in/litclubnhce/"
              target="_blank"
              rel="noreferrer"
            >
              <span>LINKEDIN</span>
              <span className="font-sans text-xs text-[#5c403f]">/in/litclubnhce</span>
            </a>
            <a
              className="font-mono text-xs uppercase text-[#111111] hover:text-[#E53A27] transition-colors flex items-center justify-between py-2 border-b-2 border-dashed border-[#111111]/30 font-bold"
              href="https://newhorizonindia.edu/extra-curricular/literary/"
              target="_blank"
              rel="noreferrer"
            >
              <span>OFFICIAL NHCE SITE</span>
              <span className="font-sans text-xs text-[#5c403f]">newhorizonindia.edu</span>
            </a>
          </div>
        </div>

        {/* Footer Bottom copyright bar */}
        <div className="pt-6 border-t-2 border-dashed border-[#111111]/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono uppercase text-[#5c403f]">
          <div>© {new Date().getFullYear()} NEW HORIZON COLLEGE OF ENGINEERING LITERARY CLUB.</div>
          <div className="font-black text-[#111111]">BELLANDUR, BENGALURU — ALL RIGHTS RESERVED.</div>
        </div>
      </div>
    </footer>
  );
};
