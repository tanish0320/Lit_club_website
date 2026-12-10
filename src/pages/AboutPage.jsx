import React from 'react';
import { VisualManifesto } from '../components/VisualManifesto';

export const AboutPage = () => {
  return (
    <div className="w-full pt-24 pb-space-xl bg-surface min-h-screen">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin mb-space-lg">
        <div className="inline-block px-2 py-0.5 bg-primary text-on-primary font-label-stamp text-xs font-bold uppercase border border-[#1c1b1b] rotate-1 mb-2">
          ABOUT NEW HORIZON LITERARY CLUB
        </div>
        <h1 className="font-headline-lg text-4xl sm:text-6xl font-black uppercase tracking-tight text-on-surface">
          WORDS EXPRESSED, <span className="text-primary italic font-serif">EMOTIONS EMBRACED</span>
        </h1>
        <p className="font-body-sm text-base text-on-surface-variant max-w-2xl mt-2 leading-relaxed">
          Founded as the creative heartbeat of New Horizon College of Engineering, Bellandur, Bengaluru. We bridge rigorous technical logic with expressive rhetoric.
        </p>
      </div>

      <VisualManifesto />

      {/* Deep Dive Information section */}
      <section className="w-full px-margin-mobile lg:px-margin py-space-xl max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
          <div className="p-space-md bg-surface-container-lowest border-2 border-[#1c1b1b] shadow-[4px_4px_0px_#1c1b1b]">
            <span className="font-label-stamp text-xs uppercase font-bold text-primary block mb-1">
              OUR MISSION
            </span>
            <h3 className="font-headline-sm text-xl font-bold uppercase mb-2">
              Rhetoric & Free Thought
            </h3>
            <p className="font-body-sm text-sm text-on-surface-variant leading-relaxed">
              To nurture engineers and thinkers into formidable speakers, sharp debaters, compelling writers, and empathetic leaders capable of articulating ideas that shape communities.
            </p>
          </div>

          <div className="p-space-md bg-surface-container-lowest border-2 border-[#1c1b1b] shadow-[4px_4px_0px_#1c1b1b]">
            <span className="font-label-stamp text-xs uppercase font-bold text-secondary block mb-1">
              CAMPUS CULTURE
            </span>
            <h3 className="font-headline-sm text-xl font-bold uppercase mb-2">
              Inclusive & Unfiltered
            </h3>
            <p className="font-body-sm text-sm text-on-surface-variant leading-relaxed">
              Zero prerequisites. Whether you are a 1st-year introductory student or a 4th-year senior preparing for graduation, our door in Audi 2 is open to everyone across all engineering branches.
            </p>
          </div>

          <div className="p-space-md bg-surface-container-lowest border-2 border-[#1c1b1b] shadow-[4px_4px_0px_#1c1b1b]">
            <span className="font-label-stamp text-xs uppercase font-bold text-tertiary block mb-1">
              FLAGSHIPS
            </span>
            <h3 className="font-headline-sm text-xl font-bold uppercase mb-2">
              Initium & NHMUN
            </h3>
            <p className="font-body-sm text-sm text-on-surface-variant leading-relaxed">
              We organize Initium (South India’s premier inter-collegiate literary festival) and NHMUN (Model United Nations summit), drawing delegates from over 30 universities every year.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
