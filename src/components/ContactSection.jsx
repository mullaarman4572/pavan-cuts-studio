import { useEffect, useState } from 'react';
import {
  Phone,
  Mail,
  Instagram,
  MessageCircle,
  Send,
  CheckCircle2,
  MapPin,
  Sparkles,
  Search,
  Clock,
} from 'lucide-react';
import { api } from '../lib/api';
import MagneticButton from './MagneticButton';

const STATUS_BADGES = {
  new: {
    label: 'New Inquiry Received',
    step: 1,
    cls: 'border-amber-400/35 bg-amber-400/10 text-amber-200',
  },
  contacted: {
    label: 'Team Contacted You',
    step: 2,
    cls: 'border-[#C77DFF]/40 bg-[#9D4EDD]/15 text-[#E8CFFF]',
  },
  booked: {
    label: 'Booking Confirmed!',
    step: 3,
    cls: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  },
  archived: {
    label: 'Archived',
    step: 0,
    cls: 'border-white/15 bg-white/5 text-zinc-400',
  },
};

export default function ContactSection({ settings, services = [], preselectedService = '' }) {
  const [cardMode, setCardMode] = useState('inquiry'); // 'inquiry' | 'track'
  const [form, setForm] = useState({
    customer_name: '',
    email: '',
    phone: '',
    service: preselectedService || services[0]?.title || 'Instagram Reels Editing',
    event_date: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [lastBookingRef, setLastBookingRef] = useState('');
  const [lastContact, setLastContact] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [trackForm, setTrackForm] = useState({ booking_ref: '', contact: '' });
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedResult, setTrackedResult] = useState(null);

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  const whatsappNum = (settings?.whatsapp_number || '').replace(/\D/g, '');
  const phoneDisplay = settings?.phone_display || '';
  const email = settings?.email || '';
  const instagramUrl = settings?.instagram_url || '';
  const instagramHandle = settings?.instagram_username || '';
  const location = settings?.location || '';

  const buildWhatsAppLink = () => {
    const introTemplate =
      settings?.whatsapp_booking_intro || 'Hi {editor_name}, I would like to book a video edit!';
    const intro = introTemplate.replace('{editor_name}', settings?.editor_name || 'Studio');
    const text =
      `${intro}%0A` +
      `• Name: ${form.customer_name || 'Client'}%0A` +
      `• Service: ${form.service || services[0]?.title || 'Video Editing'}%0A` +
      `• Event Date: ${form.event_date || 'Flexible'}%0A` +
      `• Details: ${form.message || 'Please share pricing and turnaround details.'}`;
    return `https://wa.me/${whatsappNum}?text=${text}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLastBookingRef('');
    if (!form.customer_name.trim() || !form.message.trim()) {
      setErrorMsg('Please enter your name and project details.');
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      setErrorMsg('Please enter a Phone / WhatsApp number or Email so we can confirm your booking.');
      return;
    }
    setSubmitting(true);
    try {
      const submittedContact = form.phone.trim() || form.email.trim();
      const res = await api.submitInquiry(form);
      setSuccessMsg(res.message || 'Booking inquiry sent successfully!');
      setLastBookingRef(res.booking_ref || '');
      setLastContact(submittedContact);
      setForm((prev) => ({
        ...prev,
        customer_name: '',
        email: '',
        phone: '',
        event_date: '',
        message: '',
      }));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackBooking = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackedResult(null);
    setTracking(true);
    try {
      const res = await api.trackInquiry(trackForm);
      setTrackedResult(res);
    } catch (err) {
      setTrackError(err.message || 'Could not find booking');
    } finally {
      setTracking(false);
    }
  };

  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-[#D4AF37]/8 blur-[160px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F4E19C]">
              <Sparkles className="h-3.5 w-3.5" />
              Book Your Edit
            </div>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              LET&apos;S CUT YOUR{' '}
              <span className="font-serif-accent font-normal italic text-[#F4E19C]">
                NEXT MASTERPIECE
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Have raw footage sitting in your phone? Reach out on WhatsApp for instant quotes, DM
              on Instagram, or fill out the booking brief.
            </p>

            {/* Quick Action Buttons */}
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-[0_0_28px_rgba(37,211,102,0.3)] transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Inquiry
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-2xl border border-[#C77DFF]/50 bg-[#9D4EDD]/20 px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#9D4EDD]/35"
              >
                <Instagram className="h-4 w-4" />
                Instagram DM
              </a>
            </div>

            {/* Contact Details Cards */}
            <div className="mt-8 space-y-3">
              <a
                href={`tel:${phoneDisplay.replace(/\s+/g, '')}`}
                className="glass-panel flex items-center gap-4 rounded-2xl border border-white/10 p-4 transition hover:border-[#D4AF37]/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F4E19C]">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                    Phone / WhatsApp
                  </p>
                  <p className="text-sm font-semibold text-white">{phoneDisplay}</p>
                </div>
              </a>

              <a
                href={`mailto:${email}`}
                className="glass-panel flex items-center gap-4 rounded-2xl border border-white/10 p-4 transition hover:border-[#D4AF37]/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#9D4EDD]/15 text-[#E5C9FF]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                    Studio Email
                  </p>
                  <p className="text-sm font-semibold text-white">{email}</p>
                </div>
              </a>

              <div className="glass-panel flex items-center gap-4 rounded-2xl border border-white/10 p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-zinc-200">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                    Location &amp; Remote
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {location} • {instagramHandle}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form & Live Booking Tracker */}
          <div className="lg:col-span-7">
            <div className="glass-panel-gold rounded-3xl p-6 sm:p-8 lg:p-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {cardMode === 'inquiry' ? 'Send Project Inquiry' : 'Track Booking Status'}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    {cardMode === 'inquiry'
                      ? 'Tell us about your event or reel style—you will receive a Booking ID immediately.'
                      : 'Enter your Booking ID (e.g. PCS-12) and Phone or Email to check live confirmation.'}
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-white/10 bg-black/50 p-1">
                  <button
                    type="button"
                    onClick={() => setCardMode('inquiry')}
                    className={`rounded-lg px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                      cardMode === 'inquiry'
                        ? 'bg-[#D4AF37] text-black'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    New Inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardMode('track')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                      cardMode === 'track'
                        ? 'bg-[#D4AF37] text-black'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    <Search className="h-3 w-3" />
                    Track Booking
                  </button>
                </div>
              </div>

              {cardMode === 'inquiry' ? (
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.customer_name}
                        onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98xxx xxxxx"
                        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                        Event Date
                      </label>
                      <input
                        type="date"
                        value={form.event_date}
                        onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                      Select Service *
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-[#0C0C12] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Custom Cinematic Package">Custom Cinematic Package</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                      Message &amp; Footage Details *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Share your vision, song preference, number of clips, or deadline..."
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                      {errorMsg}
                    </p>
                  )}

                  {successMsg && (
                    <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{successMsg}</span>
                      </div>
                      {lastBookingRef && (
                        <button
                          type="button"
                          onClick={() => {
                            setTrackForm({ booking_ref: lastBookingRef, contact: lastContact });
                            setTrackedResult(null);
                            setTrackError('');
                            setCardMode('track');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                        >
                          <Search className="h-3 w-3" />
                          Track {lastBookingRef} Status →
                        </button>
                      )}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <MagneticButton
                      type="submit"
                      disabled={submitting}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#D4AF37] px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-black shadow-[0_0_30px_rgba(212,175,55,0.4)] transition hover:brightness-105 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? 'Sending Inquiry...' : 'Submit Booking Inquiry'}
                    </MagneticButton>

                    <a
                      href={buildWhatsAppLink()}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#25D366]/45 bg-[#25D366]/10 px-5 py-4 text-xs font-bold uppercase tracking-wider text-[#8AF4B0] transition hover:bg-[#25D366]/20"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send via WhatsApp
                    </a>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleTrackBooking} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                        Booking ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={trackForm.booking_ref}
                        onChange={(e) =>
                          setTrackForm({ ...trackForm, booking_ref: e.target.value })
                        }
                        placeholder="e.g. PCS-12"
                        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm uppercase text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                        Phone or Email Used *
                      </label>
                      <input
                        type="text"
                        required
                        value={trackForm.contact}
                        onChange={(e) => setTrackForm({ ...trackForm, contact: e.target.value })}
                        placeholder="Phone number or email"
                        className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  {trackError && (
                    <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                      {trackError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={tracking}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#D4AF37] px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-black shadow-[0_0_30px_rgba(212,175,55,0.4)] transition hover:brightness-105 disabled:opacity-60"
                  >
                    <Search className="h-4 w-4" />
                    {tracking ? 'Checking Status...' : 'Check Live Booking Status'}
                  </button>

                  {trackedResult && (
                    <div className="mt-4 space-y-4 rounded-2xl border border-white/10 bg-black/45 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-code text-xs font-bold text-[#F4E19C]">
                            {trackedResult.booking_ref}
                          </span>
                          <h4 className="font-display text-lg font-bold text-white">
                            {trackedResult.customer_name}
                          </h4>
                          <p className="text-xs text-zinc-400">
                            {trackedResult.service}
                            {trackedResult.event_date ? ` • Event: ${trackedResult.event_date}` : ''}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                            (STATUS_BADGES[trackedResult.status] || STATUS_BADGES.new).cls
                          }`}
                        >
                          {trackedResult.status === 'booked' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {(STATUS_BADGES[trackedResult.status] || STATUS_BADGES.new).label}
                        </span>
                      </div>

                      {trackedResult.status !== 'archived' && (
                        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                          {[
                            { key: 'new', title: '1. Received', step: 1 },
                            { key: 'contacted', title: '2. Contacted', step: 2 },
                            { key: 'booked', title: '3. Booked', step: 3 },
                          ].map((s) => {
                            const currentStep = (STATUS_BADGES[trackedResult.status] || STATUS_BADGES.new).step;
                            const active = currentStep >= s.step;
                            return (
                              <div
                                key={s.key}
                                className={`rounded-xl border px-2 py-2 font-mono-code text-[10px] uppercase tracking-wider ${
                                  active
                                    ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F4E19C]'
                                    : 'border-white/10 bg-white/[0.02] text-zinc-500'
                                }`}
                              >
                                {s.title}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
