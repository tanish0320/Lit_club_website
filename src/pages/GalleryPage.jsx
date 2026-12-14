import React from 'react';
import { GalleryScrapbook } from '../components/GalleryScrapbook';

export const GalleryPage = () => {
  return (
    <div className="w-full pt-24 min-h-screen bg-surface">
      <GalleryScrapbook showAll />
    </div>
  );
};
