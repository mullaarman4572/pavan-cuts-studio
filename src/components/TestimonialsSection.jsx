import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';

export default function TestimonialsSection({ testimonials = [] }) {
  return (
    <section id="reviews" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F4E19C]">
            <Star className="h-3.5 w-3.5 fill-current" />
            Client Testimonials
          </div>
          <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            STORIES LOVED BY{' '}
            <span className="font-serif-accent font-normal italic text-[#F4E19C]">
              REAL CLIENTS
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400">
            Feedback from families, newlyweds, car enthusiasts, and creators who trusted us with
            their proudest moments.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="glass-panel relative flex flex-col justify-between rounded-3xl border border-white/10 p-6 sm:p-8 transition hover:border-[#D4AF37]/40"
            >
              <Quote className="absolute top-6 right-6 h-8 w-8 text-[#D4AF37]/15" />

              <div>
                <div className="flex items-center gap-1 text-[#D4AF37]">
                  {Array.from({ length: item.rating || 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>

                <p className="mt-4 text-base leading-relaxed text-zinc-200">
                  “{item.review}”
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex items-center gap-3">
                  {item.avatar_url && (
                    <img
                      src={item.avatar_url}
                      alt={item.client_name}
                      loading="lazy"
                      className="h-12 w-12 rounded-full border border-[#D4AF37]/40 object-cover"
                    />
                  )}
                  <div>
                    <h4 className="font-display text-sm font-bold text-white">
                      {item.client_name}
                    </h4>
                    <p className="text-xs text-zinc-400">{item.client_role}</p>
                  </div>
                </div>
                {item.event_type && (
                  <span className="rounded-full border border-[#C77DFF]/30 bg-[#9D4EDD]/15 px-3 py-1 text-[11px] font-medium text-[#E5C9FF]">
                    {item.event_type}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
