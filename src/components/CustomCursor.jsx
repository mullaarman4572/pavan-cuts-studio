import { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [hovered, setHovered] = useState(false);

  const springConfig = { damping: 28, stiffness: 380, mass: 0.35 };
  const x = useSpring(-100, springConfig);
  const y = useSpring(-100, springConfig);

  useEffect(() => {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) return;

    const handleMove = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target?.closest?.('[data-cursor]');
      if (target) {
        setCursorLabel(target.getAttribute('data-cursor') || '');
        setHovered(true);
      } else {
        const interactive = e.target?.closest?.('a, button, [role="button"], input, select, textarea');
        setCursorLabel('');
        setHovered(Boolean(interactive));
      }
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [visible, x, y]);

  if (!visible) return null;

  return (
    <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-[9999]">
      <motion.div
        style={{ x, y }}
        className="-translate-x-1/2 -translate-y-1/2 fixed top-0 left-0 flex items-center justify-center"
      >
        <div
          className={`flex items-center justify-center rounded-full border transition-all duration-200 ${
            cursorLabel
              ? 'h-16 w-16 border-[#D4AF37] bg-[#D4AF37]/20 backdrop-blur-md shadow-[0_0_25px_rgba(212,175,55,0.4)]'
              : hovered
              ? 'h-10 w-10 border-[#C77DFF]/80 bg-[#9D4EDD]/15'
              : 'h-7 w-7 border-[#D4AF37]/50 bg-transparent'
          }`}
        >
          {cursorLabel ? (
            <span className="font-mono-code text-[10px] font-semibold tracking-widest text-[#F5E6B3]">
              {cursorLabel}
            </span>
          ) : (
            <div className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
          )}
        </div>
      </motion.div>
    </div>
  );
}
