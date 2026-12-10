import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { HeroSection } from '../components/HeroSection';
import { VisualManifesto } from '../components/VisualManifesto';
import { ActivityWings } from '../components/ActivityWings';
import { PosterWall } from '../components/PosterWall';
import { InitiumSection } from '../components/InitiumSection';
import { NHMUNSection } from '../components/NHMUNSection';
import { LiteraryWallSection } from '../components/LiteraryWallSection';
import { CommitteePolaroids } from '../components/CommitteePolaroids';
import { GalleryScrapbook } from '../components/GalleryScrapbook';
import { EventDetailModal } from '../components/EventDetailModal';
import { animateHeroSequence, setupScrollAnimations, setupCursorInfluence } from '../utils/animations';

export const HomePage = () => {
  const [homepageData, setHomepageData] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    loadHomepageData();
  }, []);

  useEffect(() => {
    // Trigger GSAP animation sequence after render
    const timer = setTimeout(() => {
      animateHeroSequence();
      setupScrollAnimations();
      const cleanupCursor = setupCursorInfluence();
      return () => {
        if (cleanupCursor) cleanupCursor();
      };
    }, 100);
    return () => clearTimeout(timer);
  }, [homepageData]);

  const loadHomepageData = async () => {
    try {
      const data = await api.get('/api/homepage');
      setHomepageData(data.homepage);
    } catch (err) {
      console.warn('Failed to load dynamic homepage config:', err);
    }
  };

  return (
    <div className="w-full min-h-screen bg-surface">
      <HeroSection homepageData={homepageData} />
      <VisualManifesto />
      <ActivityWings />
      <PosterWall onSelectEvent={(ev) => setSelectedEvent(ev)} />
      <InitiumSection />
      <NHMUNSection />
      <LiteraryWallSection />
      <CommitteePolaroids />
      <GalleryScrapbook />

      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
};
