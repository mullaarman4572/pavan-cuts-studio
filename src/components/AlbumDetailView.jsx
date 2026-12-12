import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Instagram, Eye, Clock, Film, Sparkles, ArrowUpRight } from 'lucide-react';
import LazyVideo from './LazyVideo';

export default function AlbumDetailView({
  album,
  videos = [],
  onPlayVideo,
  onResetFilters,
}) {
  const [selectedSub, setSelectedSub] = useState('All');

  const subcategories = useMemo(() => {
    const fromAlbum = Array.isArray(album?.subcategories) ? album.subcategories : [];
    const fromVideos = videos.map((v) => v.subcategory).filter(Boolean);
    const merged = Array.from(new Set([...fromAlbum, ...fromVideos]));
    return ['All', ...merged];
  }, [album, videos]);

  const filteredVideos = useMemo(() => {
    if (selectedSub === 'All') return videos;
    return videos.filter((v) => v.subcategory === selectedSub);
  }, [videos, selectedSub]);

  if (!album) return null;

  return (
    <div>
      {/* Album Banner Header */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0D0D14]">
        <div className="absolute inset-0">
          {album.cover_image && (
            <img
              src={album.cover_image}
              alt={album.title}
              className="h-full w-full object-cover opacity-35 blur-[2px] scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/85 to-[#070709]/60" />
        </div>

        <div className="relative z-10 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-black/60 text-2xl shadow-lg">
              {album.emoji || '🎬'}
            </span>
            <div>
              <span className="font-mono-code block text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">
                CINEMATIC COLLECTION • {videos.length} {videos.length === 1 ? 'REEL' : 'REELS'}
              </span>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-4xl">
                {album.title}
              </h2>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            {album.description}
          </p>

          {/* Subcategory Filter Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {subcategories.map((sub) => {
              const active = selectedSub === sub;
              const count =
                sub === 'All'
                  ? videos.length
                  : videos.filter((v) => v.subcategory === sub).length;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSub(sub)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#D4AF37] bg-[#D4AF37] text-black shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                      : 'border-white/10 bg-black/50 text-zinc-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span>{sub}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono-code text-[10px] ${
                      active ? 'bg-black/20 text-black' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Videos Grid (Vertical 9:16 Reels) */}
      {filteredVideos.length === 0 ? (
        <div className="glass-panel mt-8 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F4E19C]">
            <Film className="h-7 w-7" />
          </div>
          <h3 className="font-display mt-4 text-xl font-bold text-white">
            {videos.length === 0
              ? 'Collection Ready for New Reels'
              : `No Reels in "${selectedSub}" Yet`}
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            {videos.length === 0
              ? 'This album currently has no uploaded reels. The editor can upload MP4 reels anytime from the Studio Admin Dashboard.'
              : 'Try selecting another subcategory above or view all reels in this collection.'}
          </p>
          {selectedSub !== 'All' && (
            <button
              type="button"
              onClick={() => {
                setSelectedSub('All');
                onResetFilters?.();
              }}
              className="mt-5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F4E19C] transition hover:bg-[#D4AF37]/25"
            >
              Show All Reels
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVideos.map((video, idx) => (
            <motion.article
              key={video.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="group glass-panel flex flex-col overflow-hidden rounded-3xl border border-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D4AF37]/45"
            >
              {/* 9:16 Vertical Thumbnail + Hover Auto-Play Preview */}
              <div
                onClick={() => onPlayVideo(filteredVideos, idx)}
                data-cursor="PLAY"
                className="relative aspect-[9/16] w-full cursor-pointer overflow-hidden bg-black"
              >
                <LazyVideo
                  src={video.video_url}
                  poster={video.thumbnail_url || album.cover_image}
                  autoPlayOnHover
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/35" />

                {/* Top Badges */}
                <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-[#F4E19C] backdrop-blur-md">
                    {video.subcategory}
                  </span>
                  <span className="font-mono-code flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] text-zinc-200 backdrop-blur-md">
                    <Clock className="h-3 w-3 text-[#D4AF37]" />
                    {video.duration || '0:25'}
                  </span>
                </div>

                {/* Center Play Trigger */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-black/65 text-[#F4E19C] backdrop-blur-md shadow-[0_0_30px_rgba(212,175,55,0.35)] transition duration-300 group-hover:scale-110 group-hover:bg-[#D4AF37] group-hover:text-black">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </div>
                </div>

                {/* Bottom Stats Overlay */}
                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs text-zinc-200">
                  <span className="font-mono-code flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10px] backdrop-blur-md">
                    <Eye className="h-3 w-3 text-[#C77DFF]" />
                    {video.views_label || '45K'}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-[#F4E19C]">
                    <Sparkles className="h-3 w-3" />
                    9:16 Reel
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-white transition group-hover:text-[#F4E19C]">
                    {video.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {video.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onPlayVideo(filteredVideos, idx)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D4AF37] hover:text-black"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Reel
                  </button>
                  {video.instagram_url && (
                    <a
                      href={video.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${video.title} on Instagram`}
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#C77DFF]/40 bg-[#9D4EDD]/15 px-3 py-2.5 text-xs font-semibold text-[#E8CCFF] transition hover:bg-[#9D4EDD]/30"
                    >
                      <Instagram className="h-3.5 w-3.5" />
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
