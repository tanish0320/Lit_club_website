import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PieceModal } from './PieceModal';

export const LiteraryWallSection = () => {
  const [pieces, setPieces] = useState([]);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPieces();
  }, []);

  const loadPieces = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/literary-wall');
      setPieces(data.pieces || []);
    } catch (err) {
      console.error('Failed to load literary pieces:', err);
    } finally {
      setLoading(false);
    }
  };

  const stickyBgColors = ['bg-[#fff9c4]', 'bg-surface-container-lowest', 'bg-[#ffebee]', 'bg-[#e3f2fd]'];
  const stickyTilts = ['-rotate-2', 'rotate-2', '-rotate-1', 'rotate-3'];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-24 lg:py-32 bg-[#FAF3E0] border-b-2 border-[#111111] relative" id="literary-wall-section">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
          <div>
            <div className="inline-block px-3 py-1 bg-[#E53A27] text-white font-mono text-xs font-black uppercase border-2 border-[#111111] rotate-1 shadow-[2px_2px_0px_#111111] mb-3">
              STUDENT LITERARY ARCHIVE
            </div>
            <h2 className="font-serif text-4xl sm:text-6xl uppercase tracking-tight text-[#111111] font-black leading-none">
              THE LITERARY{' '}
              <span className="text-[#E53A27] font-serif italic block sm:inline mt-1 sm:mt-0">
                WALL
              </span>
            </h2>
          </div>
        </div>

        {/* Sticky Notes Grid */}
        {loading ? (
          <div className="text-center py-20 font-mono text-lg uppercase text-[#111111] animate-pulse font-bold">
            Unpinning student manuscripts...
          </div>
        ) : pieces.length === 0 ? (
          <div className="text-center py-16 p-10 bg-white border-2 border-[#111111] shadow-[6px_6px_0px_#111111]">
            <p className="font-serif text-2xl uppercase font-bold text-[#111111]">
              No literary submissions pinned yet.
            </p>
            <p className="font-sans text-base text-[#5c403f] mt-2">
              Be the first student wordsmith to pin your draft on the board!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {pieces.map((piece, idx) => {
              const bgColors = ['bg-[#fff9c4]', 'bg-white', 'bg-[#ffebee]', 'bg-[#e3f2fd]'];
              const ctaTags = ['READ FULL →', 'OPEN PIECE →', '3 MIN READ', 'POEM / 17 LINES'];
              const bgColor = bgColors[idx % bgColors.length];
              const ctaTag = ctaTags[idx % ctaTags.length];
              const tiltClass = stickyTilts[idx % stickyTilts.length];

              return (
                <div
                  key={piece.id}
                  onClick={() => setSelectedPiece(piece)}
                  className={`sticky-note-card group p-6 sm:p-8 ${bgColor} border-2 border-[#111111] shadow-[6px_6px_0px_#111111] ${tiltClass} hover:rotate-0 hover:scale-105 transition-all duration-200 cursor-pointer relative flex flex-col justify-between min-h-[300px]`}
                >
                  {/* Pushpin top */}
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#E53A27] border-2 border-[#111111] shadow-[2px_2px_0px_#111111]" />

                  <div>
                    <div className="font-mono text-xs font-black uppercase text-[#00B4E6] mb-2 tracking-wider">
                      {piece.category}
                    </div>
                    <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#111111] leading-tight mb-3">
                      {piece.title}
                    </h4>
                    <p className="font-serif italic text-base text-[#111111] line-clamp-5 mb-6 leading-relaxed">
                      “{piece.excerpt}”
                    </p>
                  </div>

                  <div className="border-t-2 border-dashed border-[#111111]/30 pt-3 flex items-center justify-between font-mono text-xs font-bold text-[#111111]">
                    <span>By {piece.author}</span>
                    <span className="text-[#E53A27] font-black">{ctaTag}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <PieceModal piece={selectedPiece} onClose={() => setSelectedPiece(null)} />
    </section>
  );
};
