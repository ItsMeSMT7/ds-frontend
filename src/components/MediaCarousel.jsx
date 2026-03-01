// frontend/src/components/MediaCarousel.jsx
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineX,
  HiOutlineZoomIn,
  HiOutlineFilm
} from 'react-icons/hi';

const API_BASE = import.meta.env.VITE_API_URL || 'https://ds-backend-9lmj.onrender.com';

const MediaCarousel = ({ media = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const defaultMedia = [
    {
      id: 0,
      mediaUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80',
      mediaType: 'image',
      isExternal: true
    }
  ];

  const allMedia = media.length > 0 ? media : defaultMedia;

  const goNext = useCallback(() => {
    setCurrentIndex((prev) =>
      prev === allMedia.length - 1 ? 0 : prev + 1
    );
  }, [allMedia.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) =>
      prev === 0 ? allMedia.length - 1 : prev - 1
    );
  }, [allMedia.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  const getMediaUrl = (item) => {
    if (item.isExternal) return item.mediaUrl;
    return `${API_BASE}${item.mediaUrl}`;
  };

  const currentMedia = allMedia[currentIndex];

  return (
    <>
      {/* Main Carousel */}
      <div className="relative rounded-2xl overflow-hidden bg-[var(--color-surface)] border border-white/10">
        {/* Main Display */}
        <div className="relative h-[300px] sm:h-[400px] md:h-[500px] bg-black">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              {currentMedia.mediaType === 'video' ? (
                <video
                  src={getMediaUrl(currentMedia)}
                  controls
                  className="w-full h-full object-contain bg-black"
                  playsInline
                >
                  Your browser does not support video playback.
                </video>
              ) : (
                <img
                  src={getMediaUrl(currentMedia)}
                  alt={`Property image ${currentIndex + 1}`}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

          {/* Left Arrow */}
          {allMedia.length > 1 && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors border border-white/10 shadow-lg z-10"
            >
              <HiOutlineChevronLeft className="w-6 h-6" />
            </motion.button>
          )}

          {/* Right Arrow */}
          {allMedia.length > 1 && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors border border-white/10 shadow-lg z-10"
            >
              <HiOutlineChevronRight className="w-6 h-6" />
            </motion.button>
          )}

          {/* Counter Badge */}
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-white text-sm font-medium border border-white/10 z-10">
            {currentIndex + 1} / {allMedia.length}
          </div>

          {/* Media Type Badge */}
          {currentMedia.mediaType === 'video' && (
            <div className="absolute top-4 right-16 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/80 backdrop-blur-sm text-white text-sm font-medium z-10">
              <HiOutlineFilm className="w-4 h-4" />
              Video
            </div>
          )}

          {/* Fullscreen Button */}
          {currentMedia.mediaType === 'image' && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setFullscreen(true)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors border border-white/10 z-10"
            >
              <HiOutlineZoomIn className="w-5 h-5" />
            </motion.button>
          )}

          {/* Dot Indicators (for small number of media) */}
          {allMedia.length > 1 && allMedia.length <= 10 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
              {allMedia.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`rounded-full transition-all duration-200 ${
                    idx === currentIndex
                      ? 'w-6 h-2 bg-white'
                      : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Thumbnails Strip */}
        {allMedia.length > 1 && (
          <div className="p-3 bg-[var(--color-surface)] border-t border-white/10">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {allMedia.map((item, idx) => (
                <motion.button
                  key={item.id || idx}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden transition-all duration-200 ${
                    idx === currentIndex
                      ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-[var(--color-surface)]'
                      : 'opacity-60 hover:opacity-100 border border-white/10'
                  }`}
                >
                  {item.mediaType === 'video' ? (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                      <HiOutlineFilm className="w-5 h-5 text-gray-400" />
                    </div>
                  ) : (
                    <img
                      src={getMediaUrl(item)}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  )}
                  {item.mediaType === 'video' && (
                    <div className="absolute bottom-0 inset-x-0 bg-red-500/80 text-center">
                      <span className="text-[8px] text-white font-medium">VIDEO</span>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {fullscreen && currentMedia.mediaType === 'image' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[100] flex items-center justify-center"
            onClick={() => setFullscreen(false)}
          >
            {/* Close Button */}
            <button
              onClick={() => setFullscreen(false)}
              className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 z-10"
            >
              <HiOutlineX className="w-6 h-6" />
            </button>

            {/* Counter */}
            <div className="absolute top-6 left-6 px-4 py-2 rounded-full bg-white/10 text-white text-sm z-10">
              {currentIndex + 1} / {allMedia.length}
            </div>

            {/* Left Arrow */}
            {allMedia.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 z-10"
              >
                <HiOutlineChevronLeft className="w-7 h-7" />
              </button>
            )}

            {/* Right Arrow */}
            {allMedia.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 z-10"
              >
                <HiOutlineChevronRight className="w-7 h-7" />
              </button>
            )}

            {/* Fullscreen Image */}
            <img
              src={getMediaUrl(currentMedia)}
              alt=""
              className="max-w-[95vw] max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Thumbnails at Bottom */}
            {allMedia.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 max-w-[90vw] overflow-x-auto px-4">
                {allMedia.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                    className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden transition-all ${
                      idx === currentIndex
                        ? 'ring-2 ring-blue-500 opacity-100'
                        : 'opacity-40 hover:opacity-70'
                    }`}
                  >
                    {item.mediaType === 'video' ? (
                      <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                        <HiOutlineFilm className="w-4 h-4 text-gray-400" />
                      </div>
                    ) : (
                      <img src={getMediaUrl(item)} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MediaCarousel;