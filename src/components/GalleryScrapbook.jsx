import { withBase } from '../utils/paths';
import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { LightboxModal } from './LightboxModal';

export const GalleryScrapbook = ({ showAll = false }) => {
  const [albums, setAlbums] = useState([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState('ALL');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/gallery');
      setAlbums(data.albums || []);
    } catch (err) {
      console.error('Failed to load gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  const allPhotos = albums.flatMap((a) =>
    (a.photos || []).map((p) => ({
      ...p,
      sub: p.sub || a.date_str,
      albumTitle: a.title,
      albumId: a.id
    }))
  );

  const defaultPhotos = [
    { id: 1, url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7VfBqo0eQ_PA5wg8w-O2T-yMHM0LMkNR5B00dv0gYgTJDo661TQiFSIAIeBr5psuuRtX3q-A1mRX57SXfDWzVI-D4uy-zan9KD9tzeMyigdZXpRNMlJgJ5e53xl7DM5aBWs2-nnNODFqJrRgOTdiSzDYm1kAD92IC3mPjOgKdf7p-Dv4aDM92KNoMi7wzaUz7HJQAzZTOajqh116IYrh2fAjb66u4LuxobLt_fQsvfm5fAY-1E8tk7Q', title: 'Open Mic Under Bangalore Skies', sub: 'OCT \'24', desc: 'Over 140 students packed the canteen steps for unfiltered monologues.' },
    { id: 2, url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDfKGXZzupitp4V6f_d27HNjwm-NVy-uob2ESEYaFFFzjp1dGGGezO0b8XFx70c73RdQl3HQbYv1Jev1jBzUIk8KSuT_q-a5852FlfdXlnQ6ZILfp3LnInh-fhMbJVNAM-EmU6Zf14dTzWoCZ9h7945AiMmg4NtKpUbh01CvRC5nTgFJzKIh0IvLwHTwo3VL_yOeFqe7ybUiZZaMl_yOZ2KUItKvw1rm2P4fJQv2vvedR4mFxbpi9RERg', title: 'Initium \'24 Grand Finale', sub: 'BEST DELEGATION', desc: 'Champions of the South India Inter-Varsity Parliamentary Clash.' },
    { id: 3, url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwzAXdk-j-sPBq148k8y3kdiOeIPE7MJfT9sUD3ls3xsnlbQBW_eCskwTIFN-28Hc1Q35_9Uj-2FnmyJCHTXGXRERU9hODnuintl92GPXfuWoZbEdbtDpeCZrd3Ji5g4aaQ2L788h9C9jdgL83p7gLxa5TApn6KzaoW6kz2dczroUnmAPJed1V6rgUqqQaxIIcdg1Aus412ejiyw_08_jRRxOuN5eG2yvPzMQiNcPxsrEfyxrXHr4Shg', title: 'Zine Printing Marathon // Issue 08', sub: 'DEC \'24', desc: '400 copies hand-stapled in the library basement before semester exams.' }
  ];

  const filteredPhotos = selectedAlbumId === 'ALL'
    ? allPhotos
    : allPhotos.filter((p) => String(p.albumId) === String(selectedAlbumId));

  const photosList = allPhotos.length > 0 ? filteredPhotos : defaultPhotos;
  const visiblePhotos = showAll ? photosList : photosList.slice(0, 3);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#FAF3E0] relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-block px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-black uppercase border-2 border-[#111111] rotate-2 shadow-[2px_2px_0px_#111111] mb-3">
            CAMPUS CHRONICLES
          </div>
          <h2 className="font-serif text-4xl sm:text-6xl uppercase tracking-tight text-[#111111] leading-none font-black">
            THE SCRAPBOOK{' '}
            <span className="font-serif italic text-[#E53A27] block sm:inline mt-1 sm:mt-0">
              ARCHIVE
            </span>
          </h2>
          <p className="font-sans text-base text-[#111111] mt-4 leading-relaxed font-medium">
            Proof that we don’t just debate in suits—we also stay back until 9 PM eating samosas and arguing about Oxford commas.
          </p>
        </div>

        {/* Album Filter Strip on Full Gallery Page */}
        {showAll && albums.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
            <button
              onClick={() => setSelectedAlbumId('ALL')}
              className={`px-3 py-1.5 font-mono text-xs font-extrabold uppercase border-2 border-[#111111] transition-all ${
                selectedAlbumId === 'ALL'
                  ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111]'
                  : 'bg-white text-[#111111] hover:bg-[#F5B800] shadow-[2px_2px_0px_#111111]'
              }`}
            >
              ALL ALBUMS ({allPhotos.length})
            </button>
            {albums.filter((a) => (a.photos?.length || 0) > 0).map((alb) => (
              <button
                key={alb.id}
                onClick={() => setSelectedAlbumId(alb.id)}
                className={`px-3 py-1.5 font-mono text-xs font-extrabold uppercase border-2 border-[#111111] transition-all ${
                  String(selectedAlbumId) === String(alb.id)
                    ? 'bg-[#111111] text-white shadow-[2px_2px_0px_#E53A27]'
                    : 'bg-white text-[#111111] hover:bg-[#F5B800] shadow-[2px_2px_0px_#111111]'
                }`}
              >
                {alb.title} ({alb.photos.length})
              </button>
            ))}
          </div>
        )}

        {/* Dynamic Scrapbook Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 ${showAll ? 'items-stretch' : 'items-center'}`}>
          {visiblePhotos.map((item, idx) => {
            const tilts = showAll
              ? ['-rotate-1', 'rotate-1', '-rotate-1']
              : ['-rotate-3', 'rotate-1 md:-mt-8', 'rotate-3'];
            const tiltClass = tilts[idx % tilts.length];

            return (
              <div
                key={item.id || idx}
                onClick={() => setSelectedPhoto(item)}
                className={`scrapbook-card h-full flex flex-col justify-between cursor-pointer bg-white border-2 border-[#111111] p-4 pb-6 shadow-[8px_8px_0px_#111111] ${tiltClass} hover:rotate-0 hover:scale-[1.03] transition-all`}
              >
                <div>
                  <div className="relative h-64 overflow-hidden border-2 border-[#111111] bg-[#EBDCBF]">
                    <img
                      className="w-full h-full object-cover"
                      src={withBase(item.url)}
                      alt={item.title || item.alt_text || 'Scrapbook photo'}
                      loading="lazy"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#111111] text-white font-mono text-xs font-bold border border-white">
                      {item.sub || 'PHOTO'}
                    </span>
                  </div>
                  <div className="font-serif text-lg sm:text-xl font-bold uppercase text-[#111111] mt-4 break-words">
                    {item.title || item.alt_text || 'Campus Photo'}
                  </div>
                  <div className="font-sans text-sm text-[#5c403f] font-normal mt-1 leading-relaxed break-words">
                    {item.desc || item.albumTitle || item.original_name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <LightboxModal photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
    </section>
  );
};
