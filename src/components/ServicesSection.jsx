import { motion } from 'framer-motion';
import {
  Film,
  Heart,
  Cake,
  Car,
  Clapperboard,
  Zap,
  Sparkles,
  Calendar,
  Share2,
  ArrowUpRight,
  Clock,
} from 'lucide-react';

const ICON_MAP = {
  Film,
  Heart,
  Cake,
  Car,
  Clapperboard,
  Zap,
  Sparkles,
  Calendar,
  Share2,
};

export default function ServicesSection({ services = [], onInquireService }) {
  return (
    <section id="services" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute top-20 left-0 h-96 w-96 rounded-full bg-[#D4AF37]/8 blur-[150px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F4E19C]">
              <Sparkles className="h-3.5 w-3.5" />
              Production Services
            </div>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              CRAFTED FOR{' '}
              <span className="font-serif-accent font-normal italic text-[#F4E19C]">
                EVERY MILESTONE
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Send your raw mobile or camera clips via Google Drive, WhatsApp, or Telegram—receive
            ready-to-post 4K Instagram Reels in record turnaround.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => {
            const IconComp = ICON_MAP[service.icon] || Film;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25) }}
                className="group glass-panel flex flex-col justify-between rounded-3xl border border-white/10 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D4AF37]/45"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#D4AF37]/20 to-[#9D4EDD]/15 text-[#F4E19C] transition-transform duration-300 group-hover:scale-110">
                      <IconComp className="h-6 w-6" />
                    </div>
                    <span className="font-mono-code rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-zinc-300">
                      {service.starting_price || 'Custom Quote'}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-xl font-bold text-white transition group-hover:text-[#F4E19C]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-mono-code flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <Clock className="h-3.5 w-3.5 text-[#C77DFF]" />
                    {service.turnaround || '24–48 hrs'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInquireService(service.title)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F4E19C] transition hover:bg-[#D4AF37] hover:text-black"
                  >
                    Inquire Now
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
