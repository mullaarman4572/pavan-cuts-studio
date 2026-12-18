import { Link } from 'react-router-dom';
import { ArrowUpRight, Film, Instagram, MessageCircle, ShieldCheck } from 'lucide-react';

export default function Footer({ settings }) {
  const brand = settings?.brand_mark || '';
  const footerTagline = settings?.footer_tagline || '';
  const instagramUrl = settings?.instagram_url || '';
  const whatsappNum = (settings?.whatsapp_number || '').replace(/\D/g, '');
  const currentYear = String(new Date().getFullYear());
  const copyrightText = (settings?.copyright_text || '').replace('{year}', currentYear);
  const developerLabel = settings?.developer_label || '';
  const developerName = settings?.developer_name || '';
  const developerWebsiteUrl = settings?.developer_website_url || '';
  const developerInstagramUrl = settings?.developer_instagram_url || '';

  return (
    <footer className="border-t border-white/10 bg-[#050507] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#12121A]">
              <Film className="h-5 w-5 text-[#F4E19C]" />
            </div>
            <div>
              <p className="font-display text-sm font-extrabold tracking-[0.2em] text-white">
                {brand}
              </p>
              {footerTagline && (
                <p className="font-mono-code text-[10px] text-zinc-500">{footerTagline}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 transition hover:text-[#DFB8FF]"
              >
                <Instagram className="h-4 w-4" />
                Instagram
              </a>
            )}
            {whatsappNum && (
              <a
                href={`https://wa.me/${whatsappNum}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 transition hover:text-[#25D366]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            )}
            <Link
              to="/admin"
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-zinc-300 transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
              Studio Admin
            </Link>
          </div>
        </div>

        {(copyrightText || developerName) && (
          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center sm:flex-row sm:text-left">
            {copyrightText && (
              <p className="font-mono-code text-[11px] text-zinc-500">{copyrightText}</p>
            )}

            {developerName && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono-code text-[11px] text-zinc-400">
                {developerLabel && <span>{developerLabel}</span>}

                {developerWebsiteUrl ? (
                  <a
                    href={developerWebsiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-1 font-semibold text-[#F4E19C] transition hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/20"
                  >
                    <span>{developerName}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="font-semibold text-[#F4E19C]">{developerName}</span>
                )}

                {developerInstagramUrl && (
                  <a
                    href={developerInstagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${developerName} Instagram`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C77DFF]/30 bg-[#9D4EDD]/10 px-2.5 py-1 text-zinc-200 transition hover:border-[#C77DFF]/60 hover:bg-[#9D4EDD]/25 hover:text-white"
                  >
                    <Instagram className="h-3 w-3 text-[#C77DFF]" />
                    <span>Instagram</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
