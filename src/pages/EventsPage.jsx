import React, { useState } from 'react';
import { PosterWall } from '../components/PosterWall';
import { EventDetailModal } from '../components/EventDetailModal';

export const EventsPage = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <div className="w-full pt-24 min-h-screen bg-surface">
      <PosterWall onSelectEvent={(ev) => setSelectedEvent(ev)} />
      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
};
