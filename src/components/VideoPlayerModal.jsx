import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Instagram,
  Clock,
  Eye,
} from 'lucide-react';

export default function VideoPlayerModal({
  videos = [],
  currentIndex = 0,
  isOpen,
  onClose,
  onChangeIndex,
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const currentVideo = videos[currentIndex];

  useEffect(() => {
    if (!isOpen) return;
    setPlaying(true);
    setProgress(0);
    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
      el.play().catch(() => {
        // Browsers may block unmuted autoplay if not direct gesture; fallback muted
        el.muted = true;
        setMuted(true);
        el.play().catch(() => {});
      });
    }
  }, [isOpen, currentIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && videos.length > 1) {
        onChangeIndex((currentIndex + 1) % videos.length);
      }
      if (e.key === 'ArrowLeft' && videos.length > 1) {
        onChangeIndex((currentIndex - 1 + videos.length) % videos.length);
      }
      if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !muted;
    setMuted(!muted);
  };

  const handleFullscreen = () => {
    const el = containerRef.current || videoRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const handleSeek = (e) => {
    const el = videoRef.current;
    if (!el || !el.duration) return;
    const val = Number(e.target.value);
    el.currentTime = (val / 100) * el.duration;
    setProgress(val);
  };

  return (
    <AnimatePresence>
      {isOpen && currentVideo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-3 backdrop-blur-2xl sm:p-6"
        >
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative grid max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 lg:grid-cols-12"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Video Player"
              className="absolute top-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition hover:border-[#D4AF37] hover:text-[#F4E19C]"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Video Stage (9:16 Showcase) */}
            <div className="relative flex items-center justify-center bg-[#040406] p-4 sm:p-6 lg:col-span-6">
              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChangeIndex((currentIndex - 1 + videos.length) % videos.length)}
                  aria-label="Previous Video"
                  className="absolute left-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition hover:border-[#D4AF37] hover:text-[#F4E19C]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <div className="relative aspect-[9/16] max-h-[72vh] w-full max-w-[340px] overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_0_50px_rgba(0,0,0,0.9)]">
                <video
                  ref={videoRef}
                  src={currentVideo.video_url}
                  poster={currentVideo.thumbnail_url}
                  loop
                  playsInline
                  muted={muted}
                  onClick={togglePlay}
                  onTimeUpdate={(e) => {
                    const el = e.currentTarget;
                    if (el.duration) setProgress((el.currentTime / el.duration) * 100);
                  }}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  className="h-full w-full cursor-pointer object-cover"
                />

                {/* Center play indicator when paused */}
                {!playing && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="absolute inset-0 flex items-center justify-center bg-black/35"
                    aria-label="Resume Video"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37] bg-black/70 text-[#F4E19C]">
                      <Play className="ml-1 h-7 w-7 fill-current" />
                    </span>
                  </button>
                )}

                {/* Bottom Controls Bar */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={handleSeek}
                    aria-label="Video timeline"
                    className="mb-2 h-1 w-full cursor-pointer accent-[#D4AF37]"
                  />
                  <div className="flex items-center justify-between text-xs text-white">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={playing ? 'Pause' : 'Play'}
                        className="rounded-lg p-1.5 hover:bg-white/10"
                      >
                        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={muted ? 'Unmute' : 'Mute'}
                        className="rounded-lg p-1.5 hover:bg-white/10"
                      >
                        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleFullscreen}
                      aria-label="Fullscreen"
                      className="rounded-lg p-1.5 hover:bg-white/10"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {videos.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChangeIndex((currentIndex + 1) % videos.length)}
                  aria-label="Next Video"
                  className="absolute right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition hover:border-[#D4AF37] hover:text-[#F4E19C]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Metadata & Queue */}
            <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F4E19C]">
                    {currentVideo.subcategory}
                  </span>
                  {currentVideo.album_title && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-zinc-300">
                      {currentVideo.album_emoji} {currentVideo.album_title}
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-4 text-2xl font-bold text-white sm:text-3xl">
                  {currentVideo.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {currentVideo.description || 'Crafted in CapCut Pro with custom cinema LUT grading and beat-synced pacing.'}
                </p>

                <div className="font-mono-code mt-5 flex flex-wrap gap-4 border-y border-white/10 py-3 text-xs text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {currentVideo.duration || '0:28'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-[#C77DFF]" />
                    {currentVideo.views_label || '50K'} Views
                  </span>
                  <span>9:16 VERTICAL • 60FPS</span>
                </div>

                {/* Up Next Playlist inside Modal */}
                {videos.length > 1 && (
                  <div className="mt-6">
                    <p className="font-mono-code mb-3 text-[11px] uppercase tracking-widest text-zinc-400">
                      Reel Queue ({currentIndex + 1} / {videos.length})
                    </p>
                    <div className="grid max-h-48 gap-2 overflow-y-auto pr-1">
                      {videos.map((v, idx) => (
                        <button
                          key={v.id || idx}
                          type="button"
                          onClick={() => onChangeIndex(idx)}
                          className={`flex items-center gap-3 rounded-xl border p-2 text-left transition ${
                            idx === currentIndex
                              ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10'
                              : 'border-white/5 bg-white/[0.03] hover:border-white/15'
                          }`}
                        >
                          <img
                            src={v.thumbnail_url}
                            alt={v.title}
                            className="h-12 w-9 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-white">{v.title}</p>
                            <p className="truncate text-[11px] text-zinc-400">{v.subcategory}</p>
                          </div>
                          <span className="font-mono-code text-[10px] text-zinc-400">
                            {v.duration}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {currentVideo.instagram_url && (
                  <a
                    href={currentVideo.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9D4EDD] to-[#D4AF37] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:opacity-95"
                  >
                    <Instagram className="h-4 w-4" />
                    Watch on Instagram
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex-1 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#F4E19C] transition hover:bg-[#D4AF37]/20"
                >
                  Request Similar Edit
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
