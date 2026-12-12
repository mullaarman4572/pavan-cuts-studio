import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Maximize2, Instagram, Clapperboard, Eye } from 'lucide-react';
import LazyVideo from './LazyVideo';

function ShowreelCard({ video, index, allVideos, onPlayVideo }) {
  const [playing, setPlaying] = useState(false);
  const cardRef = useRef(null);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      onMouseEnter={() => setPlaying(true)}
      onMouseLeave={() => setPlaying(false)}
      className="group glass-panel relative overflow-hidden rounded-3xl border border-white/10 transition-all duration-500 hover:-translate-y-2 hover:border-[#C77DFF]/50 hover:shadow-[0_24px_60px_-18px_rgba(157,78,221,0.3)]"
    >
      <div
        data-cursor="PLAY"
        onClick={() => onPlayVideo(allVideos, index)}
        className="relative aspect-[9/16] w-full cursor-pointer overflow-hidden bg-black"
      >
        <LazyVideo
          src={video.video_url}
          poster={video.thumbnail_url}
          isPlaying={playing}
          muted
          loop
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/15 to-black/35" />

        {/* Top Bar */}
        <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
          <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F4E19C] backdrop-blur-md">
            {video.subcategory}
          </span>
          <span className="font-mono-code flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] text-zinc-200 backdrop-blur-md">
            <Eye className="h-3 w-3 text-[#C77DFF]" />
            {video.views_label || '100K'}
          </span>
        </div>

        {/* Bottom Info & Controls */}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-mono-code text-[10px] uppercase tracking-widest text-[#DFB8FF]">
            {video.album_emoji} {video.album_title}
          </p>
          <h3 className="font-display mt-1 text-base font-bold text-white line-clamp-1">
            {video.title}
          </h3>

          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-3 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause preview' : 'Play preview'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition hover:border-[#D4AF37] hover:text-[#F4E19C]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onPlayVideo(allVideos, index)}
                aria-label="Open Fullscreen Player"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition hover:border-[#D4AF37] hover:text-[#F4E19C]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {video.instagram_url && (
              <a
                href={video.instagram_url}
                target="_blank"
                rel="noreferrer"
                aria-label="Open Reel on Instagram"
                className="flex items-center gap-1 rounded-full border border-[#C77DFF]/40 bg-[#9D4EDD]/25 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#9D4EDD]/45"
              >
                <Instagram className="h-3 w-3" />
                Reel
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ShowreelSection({ videos = [], onPlayVideo }) {
  return (
    <section id="showreel" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute right-0 bottom-10 h-96 w-96 rounded-full bg-[#9D4EDD]/10 blur-[150px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C77DFF]/35 bg-[#9D4EDD]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#E6CCFF]">
              <Clapperboard className="h-3.5 w-3.5" />
              Signature Reels Gallery
            </div>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              THE ART OF{' '}
              <span className="bg-gradient-to-r from-[#DFB8FF] via-[#C77DFF] to-[#D4AF37] bg-clip-text text-transparent">
                EDITING
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Hover any 9:16 reel for an instant preview, or click to launch the full-screen cinema
            player with sound and queue controls.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {videos.slice(0, 5).map((video, idx) => (
            <ShowreelCard
              key={video.id}
              video={video}
              index={idx}
              allVideos={videos}
              onPlayVideo={onPlayVideo}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
