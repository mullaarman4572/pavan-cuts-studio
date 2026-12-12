import { motion } from 'framer-motion';
import { Award, CheckCircle2, Film, Layers, Sparkles, TrendingUp } from 'lucide-react';

export default function AboutSection({ settings }) {
  const name = settings?.editor_name || 'Pavan Kumar';
  const tagline = settings?.editor_tagline || 'CapCut Pro & Cinematic Instagram Reels Editor';
  const bio = settings?.editor_bio || '';
  const avatar = settings?.editor_avatar || '/uploads/seed/editor-portrait.png';
  const tools = Array.isArray(settings?.tools_used)
    ? settings.tools_used
    : ['CapCut Pro', 'Custom Cinema LUTs', 'Speed Ramping & Velocity', 'Beat-Sync Sound Design'];

  const stats = [
    {
      icon: Film,
      value: settings?.completed_projects || '420+',
      label: 'Projects Completed',
    },
    {
      icon: Award,
      value: settings?.satisfaction_rate || '99.4%',
      label: 'Client Satisfaction',
    },
    {
      icon: TrendingUp,
      value: settings?.reels_views || '14M+',
      label: 'Organic Reel Views',
    },
    {
      icon: Layers,
      value: settings?.experience_years || '4+',
      label: 'Years Experience',
    },
  ];

  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute right-1/4 top-1/3 h-96 w-96 rounded-full bg-[#9D4EDD]/10 blur-[160px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Portrait Card */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="glass-panel-gold relative overflow-hidden rounded-3xl p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black">
                <img
                  src={avatar}
                  alt={name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                <div className="absolute right-5 bottom-5 left-5">
                  <span className="font-mono-code inline-block rounded-full border border-[#D4AF37]/40 bg-black/70 px-3 py-1 text-[10px] uppercase tracking-widest text-[#F4E19C] backdrop-blur-md">
                    Lead Director &amp; Editor
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-extrabold text-white">{name}</h3>
                  <p className="text-xs text-zinc-300">{tagline}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bio, Expertise & Stats */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C77DFF]/35 bg-[#9D4EDD]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#E6CCFF]">
              <Sparkles className="h-3.5 w-3.5" />
              About The Editor
            </div>

            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              THE CREATIVE MIND{' '}
              <span className="font-serif-accent font-normal italic text-[#F4E19C]">
                BEHIND EVERY FRAME.
              </span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-zinc-300">{bio}</p>

            {/* CapCut & Creative Approach Highlights */}
            <div className="mt-7">
              <p className="font-mono-code mb-3 text-[11px] uppercase tracking-[0.22em] text-[#D4AF37]">
                Software, Workflow &amp; CapCut Pro Mastery
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {tools.map((tool) => (
                  <div
                    key={tool}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-zinc-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>{tool}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Editable Stats Grid */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="glass-panel rounded-2xl border border-white/10 p-4 text-center"
                  >
                    <Icon className="mx-auto h-4 w-4 text-[#C77DFF]" />
                    <p className="font-display mt-2 text-2xl font-extrabold text-[#F4E19C] sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-zinc-400">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
