import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Play, Pause, Sparkles } from 'lucide-react';

export default function BeforeAfterSection({ settings }) {
  const [split, setSplit] = useState(52);
  const [mode, setMode] = useState('video'); // 'video' | 'frame'
  const [playing, setPlaying] = useState(true);
  const containerRef = useRef(null);
  const rawVideoRef = useRef(null);
  const gradedVideoRef = useRef(null);

  const rawVideo = settings?.before_after_raw_video || '/uploads/seed/before-valley-raw.mp4';
  const gradedVideo = settings?.before_after_graded_video || '/uploads/seed/after-valley-graded.mp4';
  const rawImage = settings?.before_after_raw_image || '/uploads/seed/before-valley-raw.png';
  const gradedImage = settings?.before_after_graded_image || '/uploads/seed/after-valley-graded.png';

  const updateSplitFromClientX = (clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerMove = (e) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    updateSplitFromClientX(e.clientX);
  };

  const togglePlayBoth = () => {
    const a = rawVideoRef.current;
    const b = gradedVideoRef.current;
    if (!a || !b) return;
    if (playing) {
      a.pause();
      b.pause();
      setPlaying(false);
    } else {
      b.currentTime = a.currentTime;
      a.play().catch(() => {});
      b.play().catch(() => {});
      setPlaying(true);
    }
  };

  return (
    <section id="before-after" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F4E19C]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Color Grading &amp; Transformation
          </div>
          <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            FROM RAW FOOTAGE TO{' '}
            <span className="font-serif-accent font-normal italic text-[#F4E19C]">
              CINEMATIC MAGIC.
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Drag the interactive divider to inspect how flat mobile &amp; camera LOG footage is
            transformed through CapCut Pro color curves, highlight halation, and moody cinema LUTs.
          </p>

          {/* Toggle Mode */}
          <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#101018] p-1.5">
            <button
              type="button"
              onClick={() => setMode('video')}
              className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                mode === 'video' ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
              }`}
            >
              Live Video Comparison
            </button>
            <button
              type="button"
              onClick={() => setMode('frame')}
              className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                mode === 'frame' ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
              }`}
            >
              4K Still Frame
            </button>
          </div>
        </div>

        {/* Interactive Split Comparison Box */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel-gold relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-3xl p-2 sm:p-3"
        >
          <div
            ref={containerRef}
            data-cursor="DRAG"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={handlePointerMove}
            className="relative aspect-[9/8] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl bg-black touch-none"
          >
            {/* AFTER (Full layer underneath) */}
            {mode === 'video' ? (
              <video
                ref={gradedVideoRef}
                src={gradedVideo}
                poster={gradedImage}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={gradedImage}
                alt="Final Cinematic Color Grade"
                className="h-full w-full object-cover"
              />
            )}

            {/* BEFORE (Clipped left side) */}
            <div
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
              className="absolute inset-0"
            >
              {mode === 'video' ? (
                <video
                  ref={rawVideoRef}
                  src={rawVideo}
                  poster={rawImage}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={rawImage}
                  alt="Original Raw Footage"
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {/* Labels */}
            <div className="pointer-events-none absolute top-4 left-4 rounded-xl border border-white/15 bg-black/70 px-3 py-1.5 backdrop-blur-md">
              <span className="font-mono-code text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
                BEFORE • RAW FOOTAGE
              </span>
            </div>
            <div className="pointer-events-none absolute top-4 right-4 rounded-xl border border-[#D4AF37]/50 bg-black/75 px-3 py-1.5 backdrop-blur-md">
              <span className="font-mono-code flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#F4E19C]">
                <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                AFTER • CINEMATIC GRADE
              </span>
            </div>

            {/* Divider Line & Handle */}
            <div
              style={{ left: `${split}%` }}
              className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-gradient-to-b from-[#F4E19C] via-[#D4AF37] to-[#9D4EDD] shadow-[0_0_20px_rgba(212,175,55,0.85)]"
            >
              <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F4E19C] bg-[#0A0A0F]/90 text-[#F4E19C] shadow-[0_0_25px_rgba(212,175,55,0.6)]">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Accessible Range Control & Playback Bar */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 px-2 py-1">
            <div className="flex flex-1 items-center gap-3">
              <span className="font-mono-code text-[11px] text-zinc-400">RAW</span>
              <input
                type="range"
                min="4"
                max="96"
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                aria-label="Before and after comparison slider"
                className="h-1.5 flex-1 cursor-pointer accent-[#D4AF37]"
              />
              <span className="font-mono-code text-[11px] text-[#F4E19C]">CINEMA</span>
            </div>

            {mode === 'video' && (
              <button
                type="button"
                onClick={togglePlayBoth}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause Sync' : 'Play Sync'}
              </button>
            )}
          </div>
        </motion.div>

        {/* Transformation Breakdown Pills */}
        <div className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Color Science', value: 'Teal & Gold Cinema LUT' },
            { label: 'Motion Flow', value: '60fps Optical Velocity' },
            { label: 'Soundscape', value: 'Beat-Sync + Foley SFX' },
            { label: 'Delivery Spec', value: '4K HDR 9:16 Master' },
          ].map((item) => (
            <div
              key={item.label}
              className="glass-panel rounded-2xl p-4 text-center border border-white/5"
            >
              <p className="font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                {item.label}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#F4E19C] sm:text-sm">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
