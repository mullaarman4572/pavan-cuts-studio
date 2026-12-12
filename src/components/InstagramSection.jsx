import { motion } from 'framer-motion';
import { Instagram, Play, ArrowUpRight, Eye } from 'lucide-react';
import LazyVideo from './LazyVideo';

export default function InstagramSection({ settings, highlights = [], onPlayVideo }) {
  const username = settings?.instagram_username || '@Videowala_Pavanya';
  const url = settings?.instagram_url || 'https://instagram.com/Videowala_Pavanya';

  return (
    <section id="instagram" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9D4EDD]/12 blur-[160px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-[2rem] border border-white/10 p-6 sm:p-10 lg:p-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C77DFF]/40 bg-[#9D4EDD]/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#E9D1FF]">
                <Instagram className="h-3.5 w-3.5" />
                {username}
              </div>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                FOLLOW THE{' '}
                <span className="bg-gradient-to-r from-[#F4E19C] via-[#C77DFF] to-[#9D4EDD] bg-clip-text text-transparent">
                  CREATIVITY
                </span>
              </h2>
              <p className="mt-3 max-w-xl text-sm text-zinc-300">
                Daily CapCut breakdowns, trending audio reels, behind-the-scenes color grading
                splits, and latest client highlights curated directly from our studio vault.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#9D4EDD] via-[#C77DFF] to-[#D4AF37] px-7 py-4 text-xs font-extrabold uppercase tracking-widest text-white shadow-[0_0_35px_rgba(157,78,221,0.4)] transition hover:scale-[1.02]"
              >
                <Instagram className="h-4 w-4" />
                Follow on Instagram
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Curated Instagram Reel Showcase */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {highlights.slice(0, 6).map((reel, idx) => (
              <motion.div
                key={reel.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => onPlayVideo(highlights, idx)}
                data-cursor="REEL"
                className="group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-black transition hover:border-[#C77DFF]/60"
              >
                <LazyVideo
                  src={reel.video_url}
                  poster={reel.thumbnail_url}
                  autoPlayOnHover
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30" />
                <div className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md">
                  <Play className="ml-0.5 h-3 w-3 fill-current" />
                </div>
                <div className="absolute right-2.5 bottom-2.5 left-2.5">
                  <span className="font-mono-code flex items-center gap-1 text-[10px] text-zinc-300">
                    <Eye className="h-3 w-3 text-[#C77DFF]" />
                    {reel.views_label}
                  </span>
                  <p className="mt-0.5 truncate text-xs font-semibold text-white">
                    {reel.title}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
