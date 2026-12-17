import { motion } from 'framer-motion';
import { Play, ArrowDown, Instagram, Sparkles, ArrowUpRight } from 'lucide-react';
import MagneticButton from './MagneticButton';

export default function HeroSection({ settings, onPlayShowreel }) {
  const heroVideo = settings?.hero_video_url || '';
  const heroPoster = settings?.hero_poster_url || '';
  const instagramUrl = settings?.instagram_url || '';
  const instagramHandle = settings?.instagram_username || '';
  const heroBadge = settings?.hero_badge || '';
  const heroSpecs = settings?.hero_specs || '';
  const headlinePrefix = settings?.hero_headline_prefix || '';
  const headlineHighlight1 = settings?.hero_headline_highlight_1 || '';
  const headlineMiddle = settings?.hero_headline_middle || '';
  const headlineHighlight2 = settings?.hero_headline_highlight_2 || '';
  const headlineSuffix = settings?.hero_headline_suffix || '';
  const heroSubtitle = settings?.hero_subtitle || '';
  const heroIntro = settings?.hero_intro || '';
  const primaryCta = settings?.hero_primary_cta || 'View My Work';
  const secondaryCta = settings?.hero_secondary_cta || 'Hire Me';
  const showreelLabel = settings?.hero_showreel_label || 'Watch Showreel';
  const showreelSublabel = settings?.hero_showreel_sublabel || '';

  const scrollTo = (selector) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-24 pb-16">
      {/* Fullscreen Background Video */}
      <div className="absolute inset-0 z-0">
        <video
          src={heroVideo}
          poster={heroPoster}
          autoPlay
          muted
          loop
          playsInline
          className="h-full w-full scale-105 object-cover opacity-55 brightness-[0.72] contrast-[1.08]"
        />
        {/* Luxury multi-layer cinematic gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/85 via-[#070709]/45 to-[#070709]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/90 via-transparent to-[#070709]/75" />
        <div className="cinema-grain pointer-events-none absolute inset-0 opacity-40" />
        {/* Atmospheric glows */}
        <div className="pointer-events-none absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-[#D4AF37]/10 blur-[140px]" />
        <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-[#9D4EDD]/15 blur-[150px]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-9">
            {/* Top Cinema Pill */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6 inline-flex flex-wrap items-center gap-3 rounded-full border border-[#D4AF37]/30 bg-black/55 px-4 py-1.5 backdrop-blur-xl"
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F4E19C]">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                {heroBadge}
              </span>
              {heroSpecs && (
                <>
                  <span className="h-3 w-px bg-white/15" />
                  <span className="font-mono-code text-[11px] text-zinc-300">{heroSpecs}</span>
                </>
              )}
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl"
            >
              {headlinePrefix}{' '}
              <span className="bg-gradient-to-r from-[#F4E19C] via-[#D4AF37] to-[#E6B800] bg-clip-text text-transparent">
                {headlineHighlight1}
              </span>{' '}
              <br className="hidden sm:block" />
              {headlineMiddle}{' '}
              <span className="font-serif-accent font-normal italic tracking-normal text-[#DFB8FF]">
                {headlineHighlight2}
              </span>{' '}
              {headlineSuffix}
            </motion.h1>

            {/* Subtitle */}
            {heroSubtitle && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="font-mono-code mt-6 text-xs font-medium uppercase tracking-[0.18em] text-[#D4AF37] sm:text-sm"
              >
                {heroSubtitle}
              </motion.p>
            )}

            {/* Introduction */}
            {heroIntro && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg"
              >
                {heroIntro}
              </motion.p>
            )}

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <MagneticButton
                onClick={() => scrollTo('#collections')}
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#D4AF37] px-7 py-4 text-sm font-extrabold uppercase tracking-wider text-black shadow-[0_0_40px_rgba(212,175,55,0.45)] transition hover:shadow-[0_0_55px_rgba(212,175,55,0.75)]"
              >
                <span>{primaryCta}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              <MagneticButton
                onClick={() => scrollTo('#contact')}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-[#C77DFF]/45 bg-[#9D4EDD]/15 px-7 py-4 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-xl shadow-[0_0_30px_rgba(157,78,221,0.25)] transition hover:border-[#C77DFF] hover:bg-[#9D4EDD]/30"
              >
                <span>{secondaryCta}</span>
              </MagneticButton>

              {instagramUrl && instagramHandle && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-sm font-semibold text-zinc-200 backdrop-blur-xl transition hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  <Instagram className="h-4 w-4 text-[#C77DFF]" />
                  <span>{instagramHandle}</span>
                </a>
              )}
            </motion.div>
          </div>

          {/* Floating Play Button Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="flex flex-col items-start justify-center lg:col-span-3 lg:items-end"
          >
            <button
              type="button"
              onClick={onPlayShowreel}
              data-cursor="PLAY"
              className="group relative flex flex-col items-center gap-4 focus:outline-none"
              aria-label="Play Featured Showreel"
            >
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-black/50 backdrop-blur-xl shadow-[0_0_60px_rgba(212,175,55,0.28)] transition duration-500 group-hover:scale-110 group-hover:border-[#F4E19C]">
                <span className="absolute inset-0 animate-ping rounded-full border border-[#D4AF37]/30 opacity-35" />
                <span className="absolute -inset-3 rounded-full border border-dashed border-[#C77DFF]/35 transition-transform duration-700 group-hover:rotate-90" />
                <Play className="ml-1 h-9 w-9 fill-[#F4E19C] text-[#F4E19C] transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="text-center">
                <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-[0.25em] text-[#F4E19C]">
                  {showreelLabel}
                </span>
                {showreelSublabel && (
                  <span className="font-mono-code block text-[10px] text-zinc-400">
                    {showreelSublabel}
                  </span>
                )}
              </div>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollTo('#collections')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-zinc-400 transition hover:text-[#F4E19C]"
      >
        <span className="font-mono-code text-[10px] uppercase tracking-[0.35em]">
          Scroll to Explore
        </span>
        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="flex h-8 w-5 items-start justify-center rounded-full border border-white/20 p-1"
        >
          <ArrowDown className="h-3 w-3 text-[#D4AF37]" />
        </motion.div>
      </motion.button>
    </section>
  );
}
