import { Link } from 'react-router-dom';
import { Film, Instagram, MessageCircle, ShieldCheck } from 'lucide-react';

export default function Footer({ settings }) {
  const brand = settings?.brand_mark || '';
  const footerTagline = settings?.footer_tagline || '';
  const instagramUrl = settings?.instagram_url || '';
  const whatsappNum = (settings?.whatsapp_number || '').replace(/\D/g, '');

  return (
    <footer className="border-t border-white/10 bg-[#050507] py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#12121A]">
            <Film className="h-5 w-5 text-[#F4E19C]" />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold tracking-[0.2em] text-white">
              {brand}
            </p>
            <p className="font-mono-code text-[10px] text-zinc-500">
              © {new Date().getFullYear()} {footerTagline ? `• ${footerTagline}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 transition hover:text-[#DFB8FF]"
          >
            <Instagram className="h-4 w-4" />
            Instagram
          </a>
          <a
            href={`https://wa.me/${whatsappNum}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 transition hover:text-[#25D366]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <Link
            to="/admin"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-zinc-300 transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
            Studio Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
