import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, Instagram, Menu, X, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import MagneticButton from './MagneticButton';

const NAV_ITEMS = [
  { label: 'Collections', href: '#collections' },
  { label: 'Showreel', href: '#showreel' },
  { label: 'Before & After', href: '#before-after' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ settings }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSectionClick = (href) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const brandMark = settings?.brand_mark || 'PAVAN CUTS';
  const instagramUrl = settings?.instagram_url || 'https://instagram.com';

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 ${
          scrolled ? 'py-3' : 'py-5'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 sm:px-6 ${
              scrolled
                ? 'glass-panel border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.65)]'
                : 'border border-white/5 bg-black/30 backdrop-blur-md'
            }`}
          >
            {/* Brand */}
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#D4AF37]/25 via-[#14141D] to-[#9D4EDD]/25 transition-transform duration-300 group-hover:scale-105">
                <Film className="h-5 w-5 text-[#F4E19C]" />
              </div>
              <div>
                <span className="font-display block text-sm font-extrabold tracking-[0.22em] text-white sm:text-base">
                  {brandMark}
                </span>
                <span className="font-mono-code block text-[9px] uppercase tracking-[0.26em] text-[#D4AF37]">
                  CINEMA REELS STUDIO
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-6 lg:flex">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleSectionClick(item.href)}
                  className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:text-[#F4E19C]"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden items-center gap-3 lg:flex">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Profile"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 transition hover:border-[#C77DFF]/50 hover:bg-[#9D4EDD]/20 hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <Link
                to="/admin"
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                Admin
              </Link>
              <MagneticButton
                onClick={() => handleSectionClick('#contact')}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#D4AF37] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_24px_rgba(212,175,55,0.35)] transition hover:shadow-[0_0_32px_rgba(212,175,55,0.6)]"
              >
                Hire Me
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-4 top-20 z-50 rounded-2xl border border-white/10 bg-[#0D0D14]/95 p-6 backdrop-blur-2xl shadow-2xl lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleSectionClick(item.href)}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold tracking-wide text-zinc-200 transition hover:bg-white/5 hover:text-[#F4E19C]"
                >
                  {item.label}
                </button>
              ))}
              <div className="my-2 h-px bg-white/10" />
              <div className="flex items-center gap-3">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-white"
                >
                  <Instagram className="h-4 w-4 text-[#C77DFF]" />
                  Instagram
                </a>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 py-2.5 text-xs font-semibold text-[#F4E19C]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              </div>
              <button
                type="button"
                onClick={() => handleSectionClick('#contact')}
                className="mt-1 w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] py-3 text-xs font-bold uppercase tracking-widest text-black"
              >
                Book Your Edit Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
