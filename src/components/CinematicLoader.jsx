import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Film } from 'lucide-react';

export default function CinematicLoader({ brand = 'PAVAN CUTS' }) {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('pavan_intro_seen');
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => {
      setShow(false);
      try {
        sessionStorage.setItem('pavan_intro_seen', '1');
      } catch {
        // ignore
      }
    }, 1150);
    return () => clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[9990] flex flex-col items-center justify-center bg-[#050507]"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex flex-col items-center gap-4"
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#111118] shadow-[0_0_50px_rgba(212,175,55,0.25)]">
              <Film className="h-7 w-7 text-[#D4AF37]" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C77DFF] opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#9D4EDD]" />
              </span>
            </div>
            <div className="text-center">
              <p className="font-display text-xl font-extrabold tracking-[0.28em] text-white">
                {brand}
              </p>
              <p className="font-mono-code mt-1 text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">
                24FPS • CAPCUT PRO • CINEMA GRADE
              </p>
            </div>
            <div className="mt-2 h-0.5 w-44 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#9D4EDD]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
