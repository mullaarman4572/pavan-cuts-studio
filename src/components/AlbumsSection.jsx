import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Film, Search, Sparkles } from 'lucide-react';
import LazyVideo from './LazyVideo';

export default function AlbumsSection({ albums = [], onSelectAlbum }) {
  const [query, setQuery] = useState('');

  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return albums;
    return albums.filter((a) => {
      const inTitle = a.title?.toLowerCase().includes(q);
      const inDesc = a.description?.toLowerCase().includes(q);
      const inSubs = (a.subcategories || []).some((s) => s.toLowerCase().includes(q));
      return inTitle || inDesc || inSubs;
    });
  }, [albums, query]);

  return (
    <section id="collections" className="relative py-24 sm:py-32">
      {/* Subtle section glow */}
      <div className="pointer-events-none absolute top-16 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-[#D4AF37]/6 blur-[140px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F4E19C]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Curated Video Vault
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              MY CINEMATIC{' '}
              <span className="font-serif-accent font-normal italic text-[#F4E19C]">
                COLLECTION
              </span>
            </motion.h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Explore {albums.length} signature editing albums spanning luxury car deliveries, royal
              weddings, kids milestones, naming ceremonies, and viral CapCut trending reels.
            </p>
          </div>

          {/* Search Albums & Subcategories */}
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search albums or styles (e.g. Haldi, Car)..."
              className="w-full rounded-2xl border border-white/10 bg-[#111118]/90 py-3 pr-4 pl-11 text-sm text-white placeholder-zinc-500 backdrop-blur-xl transition focus:border-[#D4AF37]/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Albums Grid */}
        {filteredAlbums.length === 0 ? (
          <div className="glass-panel mt-12 rounded-3xl p-12 text-center">
            <p className="font-display text-lg font-bold text-white">
              No albums matched "{query}"
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-5 py-2 text-xs font-semibold text-[#F4E19C]"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredAlbums.map((album, idx) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.3) }}
                onClick={() => onSelectAlbum(album)}
                data-cursor="VIEW"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectAlbum(album);
                  }
                }}
                className="group glass-panel relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/10 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#D4AF37]/50 hover:shadow-[0_28px_70px_-20px_rgba(212,175,55,0.22)]"
              >
                {/* Cover Image / Hover Video */}
                <div className="relative h-64 w-full overflow-hidden bg-[#0A0A0E]">
                  {album.cover_video ? (
                    <LazyVideo
                      src={album.cover_video}
                      poster={album.cover_image}
                      autoPlayOnHover
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <img
                      src={album.cover_image}
                      alt={album.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D14] via-black/30 to-black/25" />

                  {/* Top Badges */}
                  <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-black/60 text-xl backdrop-blur-md">
                      {album.emoji || '🎬'}
                    </span>
                    <span className="font-mono-code flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-black/70 px-3 py-1 text-[11px] font-semibold text-[#F4E19C] backdrop-blur-md">
                      <Film className="h-3 w-3" />
                      {album.video_count || 0} {album.video_count === 1 ? 'VIDEO' : 'VIDEOS'}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white transition group-hover:text-[#F4E19C]">
                      {album.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                      {album.description}
                    </p>

                    {/* Subcategory chips preview */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(album.subcategories || []).slice(0, 4).map((sub) => (
                        <span
                          key={sub}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300"
                        >
                          {sub}
                        </span>
                      ))}
                      {(album.subcategories || []).length > 4 && (
                        <span className="rounded-full border border-[#C77DFF]/30 bg-[#9D4EDD]/15 px-2.5 py-1 text-[11px] font-medium text-[#DFB8FF]">
                          +{album.subcategories.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* View Collection CTA */}
                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#F4E19C]">
                      View Collection
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition duration-300 group-hover:border-[#D4AF37] group-hover:bg-[#D4AF37] group-hover:text-black">
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
