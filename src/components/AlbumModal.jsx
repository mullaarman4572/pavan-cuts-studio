import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import AlbumDetailView from './AlbumDetailView';

export default function AlbumModal({ album, videos = [], isOpen, onClose, onPlayVideo }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && album && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] overflow-y-auto bg-black/88 p-3 backdrop-blur-xl sm:p-6 lg:p-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-[#0A0A0F] p-4 shadow-2xl sm:p-8"
          >
            {/* Modal Top Action Bar */}
            <div className="mb-5 flex items-center justify-between gap-4">
              <Link
                to={`/albums/${album.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Full Album Page
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Album Modal"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-[#D4AF37] hover:text-[#F4E19C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <AlbumDetailView album={album} videos={videos} onPlayVideo={onPlayVideo} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
