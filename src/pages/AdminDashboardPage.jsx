import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Film,
  FolderKanban,
  Video,
  Briefcase,
  MessageSquareQuote,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Inbox,
  Star,
  CheckCircle2,
  X,
  Database,
  Copy,
  MessageCircle,
  Mail,
} from 'lucide-react';
import { api } from '../lib/api';
import AdminMediaField from '../components/AdminMediaField';

const TABS = [
  { id: 'overview', label: 'Overview & Leads', icon: Inbox },
  { id: 'albums', label: 'Albums', icon: FolderKanban },
  { id: 'videos', label: 'Videos & Reels', icon: Video },
  { id: 'services', label: 'Services & Reviews', icon: Briefcase },
  { id: 'settings', label: 'Profile & Social', icon: Settings },
  { id: 'system', label: 'System & Media', icon: Database },
];

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotForm, setForgotForm] = useState({
    username: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [resettingPassword, setResettingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [videos, setVideos] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [settings, setSettings] = useState({});
  const [systemConfig, setSystemConfig] = useState({});
  const [systemConfigRows, setSystemConfigRows] = useState([]);
  const [mediaAssets, setMediaAssets] = useState([]);
  const [mediaFolderFilter, setMediaFolderFilter] = useState('all');
  const [toast, setToast] = useState('');

  // Modal / Form states
  const [albumModal, setAlbumModal] = useState(null); // null | { ...fields }
  const [videoModal, setVideoModal] = useState(null);
  const [serviceModal, setServiceModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [videoAlbumFilter, setVideoAlbumFilter] = useState('all');
  const [credentialsForm, setCredentialsForm] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAllAdminData = useCallback(async () => {
    const [statsRes, albumsRes, videosRes, portfolioRes, inquiriesRes, sysRes, mediaRes] =
      await Promise.all([
        api.getAdminStats(),
        api.getAdminAlbums(),
        api.getAdminVideos(),
        api.getPortfolio(),
        api.getInquiries(),
        api.getSystemConfig(),
        api.getMediaAssets('all'),
      ]);
    setStats(statsRes);
    setAlbums(albumsRes);
    setVideos(videosRes);
    setServices(portfolioRes.services || []);
    setTestimonials(portfolioRes.testimonials || []);
    setSettings(portfolioRes.settings || {});
    setInquiries(inquiriesRes);
    setSystemConfig(sysRes?.map || {});
    setSystemConfigRows(sysRes?.rows || []);
    setMediaAssets(mediaRes || []);
  }, []);

  const syncAuthUser = useCallback((res) => {
    const username = res?.user?.username || '';
    setAdminUsername(username);
    setCredentialsForm((prev) => ({ ...prev, newUsername: username }));
  }, []);

  useEffect(() => {
    api
      .getMe()
      .then((res) => {
        setAuthenticated(Boolean(res.authenticated));
        if (res.authenticated) {
          syncAuthUser(res);
          loadAllAdminData().catch(() => {});
        }
      })
      .finally(() => setAuthChecked(true));
  }, [loadAllAdminData, syncAuthUser]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    setLoginNotice('');
    try {
      const res = await api.login(loginForm.username, loginForm.password);
      syncAuthUser(res);
      setAuthenticated(true);
      await loadAllAdminData();
    } catch (err) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginNotice('');
    if (forgotForm.newPassword !== forgotForm.confirmPassword) {
      setLoginError('New password and confirm password do not match.');
      return;
    }
    setResettingPassword(true);
    try {
      const res = await api.forgotPassword({
        username: forgotForm.username.trim(),
        newPassword: forgotForm.newPassword,
        confirmPassword: forgotForm.confirmPassword,
      });
      setLoginForm({ username: res.username || forgotForm.username.trim(), password: '' });
      setForgotForm({ username: '', newPassword: '', confirmPassword: '' });
      setForgotMode(false);
      setLoginNotice(res.message || 'Password updated! Sign in with your new password.');
    } catch (err) {
      setLoginError(err.message || 'Password reset failed');
    } finally {
      setResettingPassword(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setAuthenticated(false);
    setAdminUsername('');
  };

  // Save Album
  const handleSaveAlbum = async (e) => {
    e.preventDefault();
    try {
      if (albumModal.id) {
        await api.updateAlbum(albumModal.id, albumModal);
        showToast('Album updated!');
      } else {
        await api.createAlbum(albumModal);
        showToast('New album created!');
      }
      setAlbumModal(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteAlbum = async (id, title) => {
    if (!window.confirm(`Delete album "${title}" and all its videos?`)) return;
    await api.deleteAlbum(id);
    showToast('Album deleted.');
    await loadAllAdminData();
  };

  // Save Video
  const handleSaveVideo = async (e) => {
    e.preventDefault();
    try {
      if (videoModal.id) {
        await api.updateVideo(videoModal.id, videoModal);
        showToast('Reel updated!');
      } else {
        await api.createVideo(videoModal);
        showToast('New reel added to album!');
      }
      setVideoModal(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Delete this video from the album?')) return;
    await api.deleteVideo(id);
    showToast('Video removed.');
    await loadAllAdminData();
  };

  // Save Service
  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      if (serviceModal.id) {
        await api.updateService(serviceModal.id, serviceModal);
        showToast('Service updated!');
      } else {
        await api.createService(serviceModal);
        showToast('Service added!');
      }
      setServiceModal(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Save Testimonial
  const handleSaveReview = async (e) => {
    e.preventDefault();
    try {
      if (reviewModal.id) {
        await api.updateTestimonial(reviewModal.id, reviewModal);
        showToast('Testimonial updated!');
      } else {
        await api.createTestimonial(reviewModal);
        showToast('Testimonial added!');
      }
      setReviewModal(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...settings,
        tools_used: Array.isArray(settings.tools_used)
          ? settings.tools_used
          : String(settings.tools_used || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
        ticker_items: Array.isArray(settings.ticker_items)
          ? settings.ticker_items
          : String(settings.ticker_items || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
      };
      const updated = await api.updateSettings(payload);
      setSettings(updated);
      showToast('Studio profile, CMS & social settings saved!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveSystemConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateSystemConfig(systemConfig);
      setSystemConfig(res?.map || {});
      setSystemConfigRows(res?.rows || []);
      showToast('System configuration saved to database!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUpdateCredentials = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateCredentials({
        currentPassword: credentialsForm.currentPassword,
        newUsername: credentialsForm.newUsername,
        newPassword: credentialsForm.newPassword,
      });
      syncAuthUser(res);
      setCredentialsForm({
        currentPassword: '',
        newUsername: res?.user?.username || credentialsForm.newUsername,
        newPassword: '',
      });
      showToast('Admin security credentials updated!');
    } catch (err) {
      showToast(err.message);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070709] text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
      </div>
    );
  }

  // LOGIN SCREEN
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070709] px-4 py-12">
        <div className="glass-panel-gold w-full max-w-md rounded-3xl p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F4E19C]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold text-white">STUDIO ADMIN</h1>
                <p className="font-mono-code text-[10px] uppercase tracking-widest text-[#D4AF37]">
                  Portfolio Control Center
                </p>
              </div>
            </div>
            <Link to="/" className="text-xs text-zinc-400 hover:text-white">
              ← Public Site
            </Link>
          </div>

          {!forgotMode ? (
            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <div>
                <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="Enter username"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {loginNotice && (
                <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
                  {loginNotice}
                </p>
              )}

              {loginError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#D4AF37] py-3.5 text-xs font-extrabold uppercase tracking-widest text-black shadow-lg transition hover:brightness-105 disabled:opacity-60"
              >
                {loggingIn ? 'Authenticating...' : 'Unlock Studio Dashboard'}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setLoginError('');
                    setLoginNotice('');
                    setForgotForm({
                      username: loginForm.username || '',
                      newPassword: '',
                      confirmPassword: '',
                    });
                    setForgotMode(true);
                  }}
                  className="text-xs font-medium text-[#F4E19C]/90 underline-offset-4 transition hover:text-[#F4E19C] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleForgotPassword} className="mt-7 space-y-4">
              <p className="rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-4 py-3 text-xs leading-relaxed text-zinc-300">
                Enter your exact existing <strong className="text-[#F4E19C]">Admin Username</strong>{' '}
                to set a new password.
              </p>

              <div>
                <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                  Existing Username *
                </label>
                <input
                  type="text"
                  required
                  value={forgotForm.username}
                  onChange={(e) => setForgotForm({ ...forgotForm, username: e.target.value })}
                  placeholder="Enter your admin username"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                  New Password * (min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={forgotForm.newPassword}
                  onChange={(e) => setForgotForm({ ...forgotForm, newPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={forgotForm.confirmPassword}
                  onChange={(e) =>
                    setForgotForm({ ...forgotForm, confirmPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={resettingPassword}
                className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E19C] to-[#D4AF37] py-3.5 text-xs font-extrabold uppercase tracking-widest text-black shadow-lg transition hover:brightness-105 disabled:opacity-60"
              >
                {resettingPassword ? 'Updating Password...' : 'Reset Password'}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setLoginError('');
                    setForgotMode(false);
                  }}
                  className="text-xs text-zinc-400 transition hover:text-white"
                >
                  ← Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredVideos =
    videoAlbumFilter === 'all'
      ? videos
      : videos.filter((v) => String(v.album_id) === String(videoAlbumFilter));

  const selectedModalAlbum = albums.find((a) => String(a.id) === String(videoModal?.album_id));
  const serviceIcons = String(
    systemConfig.service_icons || 'Film,Heart,Cake,Car,Clapperboard,Zap,Sparkles,Calendar,Share2'
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const filteredMediaAssets =
    mediaFolderFilter === 'all'
      ? mediaAssets
      : mediaAssets.filter((m) => m.folder === mediaFolderFilter);

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F5F7]">
      {/* Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-[120] flex items-center gap-2 rounded-2xl border border-[#D4AF37]/50 bg-[#12121A] px-5 py-3 text-xs font-semibold text-[#F4E19C] shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0F]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F4E19C]">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-base font-extrabold text-white">
                STUDIO ADMIN DASHBOARD
              </h1>
              <p className="font-mono-code text-[10px] uppercase tracking-widest text-[#D4AF37]">
                {settings.brand_mark || 'PAVAN CUTS'} • LIVE DATABASE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? 'bg-[#D4AF37] text-black shadow-lg'
                    : 'border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* TAB 1: OVERVIEW & LEADS */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {[
                { label: 'Total Albums', val: stats?.albums ?? albums.length },
                { label: 'Uploaded Reels', val: stats?.videos ?? videos.length },
                { label: 'Active Services', val: stats?.services ?? services.length },
                { label: 'Client Reviews', val: stats?.testimonials ?? testimonials.length },
                { label: 'Booking Leads', val: stats?.inquiries ?? inquiries.length, highlight: true },
              ].map((card) => (
                <div
                  key={card.label}
                  className={`glass-panel rounded-2xl p-5 border ${
                    card.highlight ? 'border-[#D4AF37]/40' : 'border-white/10'
                  }`}
                >
                  <p className="font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                    {card.label}
                  </p>
                  <p className="font-display mt-2 text-3xl font-extrabold text-[#F4E19C]">
                    {card.val}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent Inquiries */}
            <div className="glass-panel rounded-3xl border border-white/10 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">
                  Client Booking Inquiries ({inquiries.length})
                </h2>
              </div>

              {inquiries.length === 0 ? (
                <p className="mt-6 text-sm text-zinc-400">
                  No booking inquiries yet. Submissions from the Contact form appear here.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {inquiries.map((inq) => {
                    const bookingRef = `PCS-${inq.id}`;
                    const studioName = settings.brand_mark || 'Pavan Cuts Studio';
                    const eventLine = inq.event_date ? ` (${inq.event_date})` : '';
                    const notifyText =
                      inq.status === 'booked'
                        ? `Hi ${inq.customer_name}, your booking (${bookingRef}) for ${inq.service}${eventLine} with ${studioName} is CONFIRMED! Reply here to share your raw clips.`
                        : inq.status === 'contacted'
                        ? `Hi ${inq.customer_name}, thanks for your inquiry (${bookingRef}) for ${inq.service}${eventLine} with ${studioName}. Let's finalize your booking!`
                        : `Hi ${inq.customer_name}, we received your inquiry (${bookingRef}) for ${inq.service} at ${studioName}.`;

                    const rawDigits = String(inq.phone || '').replace(/\D/g, '');
                    const waDigits =
                      rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
                    const waHref =
                      waDigits.length >= 10
                        ? `https://wa.me/${waDigits}?text=${encodeURIComponent(notifyText)}`
                        : '';
                    const mailHref = inq.email
                      ? `mailto:${inq.email}?subject=${encodeURIComponent(
                          `${studioName} — Booking Update (${bookingRef})`
                        )}&body=${encodeURIComponent(notifyText)}`
                      : '';

                    return (
                      <div
                        key={inq.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md border border-white/15 bg-black/50 px-2 py-0.5 font-mono-code text-[11px] font-bold text-[#F4E19C]">
                              {bookingRef}
                            </span>
                            <span className="font-display text-sm font-bold text-white">
                              {inq.customer_name}
                            </span>
                            <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F4E19C]">
                              {inq.service}
                            </span>
                            {inq.event_date && (
                              <span className="font-mono-code text-[11px] text-zinc-400">
                                Event: {inq.event_date}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-300">{inq.message}</p>
                          <p className="font-mono-code text-[11px] text-zinc-500">
                            {inq.phone || 'No phone'} • {inq.email || 'No email'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noreferrer"
                              title="Notify customer on WhatsApp"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/15 px-3 py-1.5 text-xs font-semibold text-[#8AF4B0] transition hover:bg-[#25D366]/25"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              {inq.status === 'booked' ? 'WhatsApp Confirm' : 'WhatsApp'}
                            </a>
                          )}
                          {mailHref && (
                            <a
                              href={mailHref}
                              title="Notify customer by Email"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C77DFF]/35 bg-[#9D4EDD]/15 px-3 py-1.5 text-xs font-semibold text-[#E8CFFF] transition hover:bg-[#9D4EDD]/25"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              Email
                            </a>
                          )}
                          <select
                            value={inq.status}
                            onChange={async (e) => {
                              const nextStatus = e.target.value;
                              await api.updateInquiryStatus(inq.id, nextStatus);
                              showToast(
                                nextStatus === 'booked'
                                  ? `Marked ${bookingRef} Booked — click WhatsApp or Email to notify client!`
                                  : 'Lead status updated'
                              );
                              loadAllAdminData();
                            }}
                            className="rounded-xl border border-white/10 bg-[#0D0D14] px-3 py-1.5 text-xs text-white"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="booked">Booked</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteInquiry(inq.id);
                              showToast('Inquiry deleted');
                              loadAllAdminData();
                            }}
                            className="rounded-xl border border-red-500/25 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                            aria-label="Delete Inquiry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ALBUMS MANAGER */}
        {activeTab === 'albums' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Manage Cinematic Albums ({albums.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Add, edit, or organize albums and subcategories shown on the homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAlbumModal({
                    title: '',
                    emoji: systemConfig.default_album_emoji || '🎬',
                    description: '',
                    cover_image: settings.hero_poster_url || '',
                    cover_video: '',
                    subcategories: 'Highlights, Cinematic Reels',
                    sort_order: albums.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black"
              >
                <Plus className="h-4 w-4" />
                Add New Album
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {albums.map((album) => (
                <div
                  key={album.id}
                  className="glass-panel flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10"
                >
                  <div>
                    <div className="relative h-40 bg-black">
                      <img
                        src={album.cover_image}
                        alt={album.title}
                        className="h-full w-full object-cover opacity-80"
                      />
                      <span className="absolute top-3 left-3 rounded-xl bg-black/70 px-2.5 py-1 text-lg">
                        {album.emoji}
                      </span>
                      <span className="font-mono-code absolute top-3 right-3 rounded-full bg-black/75 px-3 py-1 text-[11px] text-[#F4E19C]">
                        {album.video_count || 0} videos
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-white">{album.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{album.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {(album.subcategories || []).map((s) => (
                          <span
                            key={s}
                            className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-white/10 p-4">
                    <button
                      type="button"
                      onClick={() =>
                        setAlbumModal({
                          ...album,
                          subcategories: (album.subcategories || []).join(', '),
                        })
                      }
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-semibold text-white hover:border-[#D4AF37]/50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlbum(album.id, album.title)}
                      className="flex items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-300 hover:bg-red-500/20"
                      aria-label={`Delete ${album.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: VIDEOS & REELS MANAGER */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Videos &amp; Instagram Reels ({filteredVideos.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Upload MP4 reels, custom thumbnails, Instagram URLs, and assign to any album.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={videoAlbumFilter}
                  onChange={(e) => setVideoAlbumFilter(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#101018] px-3.5 py-2.5 text-xs text-white"
                >
                  <option value="all">All Albums</option>
                  {albums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.emoji} {a.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setVideoModal({
                      album_id: albums[0]?.id || '',
                      title: '',
                      description: '',
                      subcategory: albums[0]?.subcategories?.[0] || 'Highlights',
                      thumbnail_url: albums[0]?.cover_image || settings.hero_poster_url || '',
                      video_url: albums[0]?.cover_video || settings.hero_video_url || '',
                      instagram_url: settings.instagram_url || '',
                      duration: systemConfig.default_video_duration || '0:25',
                      views_label: systemConfig.default_views_label || 'New',
                      is_showreel: false,
                      is_instagram_highlight: false,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black"
                >
                  <Plus className="h-4 w-4" />
                  Add Video / Reel
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredVideos.map((vid) => (
                <div
                  key={vid.id}
                  className="glass-panel flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10"
                >
                  <div>
                    <div className="relative aspect-[9/16] max-h-64 w-full bg-black">
                      <img
                        src={vid.thumbnail_url}
                        alt={vid.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-[#F4E19C]">
                        {vid.subcategory}
                      </span>
                      <span className="font-mono-code absolute top-2.5 right-2.5 rounded-full bg-black/75 px-2 py-0.5 text-[10px] text-zinc-200">
                        {vid.duration}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="font-mono-code text-[10px] text-zinc-400">
                        {vid.album_emoji} {vid.album_title}
                      </p>
                      <h3 className="font-display mt-1 text-base font-bold text-white line-clamp-1">
                        {vid.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{vid.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {vid.is_showreel === 1 && (
                          <span className="rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] text-[#F4E19C]">
                            Showreel
                          </span>
                        )}
                        {vid.is_instagram_highlight === 1 && (
                          <span className="rounded-full bg-[#9D4EDD]/25 px-2 py-0.5 text-[10px] text-[#E5C9FF]">
                            IG Gallery
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-white/10 p-3">
                    <button
                      type="button"
                      onClick={() =>
                        setVideoModal({
                          ...vid,
                          is_showreel: vid.is_showreel === 1,
                          is_instagram_highlight: vid.is_instagram_highlight === 1,
                        })
                      }
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-semibold text-white hover:border-[#D4AF37]/50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(vid.id)}
                      className="flex items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-300 hover:bg-red-500/20"
                      aria-label={`Delete ${vid.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SERVICES & TESTIMONIALS */}
        {activeTab === 'services' && (
          <div className="space-y-12">
            {/* Services */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-white">
                  Services ({services.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setServiceModal({
                      title: '',
                      icon: serviceIcons[0] || 'Film',
                      description: '',
                      turnaround: '24–48 hrs',
                      starting_price: 'Custom Quote',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-extrabold uppercase text-black"
                >
                  <Plus className="h-4 w-4" />
                  Add Service
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="glass-panel flex flex-col justify-between rounded-2xl border border-white/10 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-code text-xs text-[#D4AF37]">{s.icon}</span>
                        <span className="text-xs text-zinc-400">{s.starting_price}</span>
                      </div>
                      <h3 className="font-display mt-2 text-base font-bold text-white">{s.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{s.description}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setServiceModal(s)}
                        className="flex-1 rounded-xl border border-white/10 bg-white/5 py-1.5 text-xs font-semibold text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteService(s.id);
                          showToast('Service deleted');
                          loadAllAdminData();
                        }}
                        className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-white">
                  Client Testimonials ({testimonials.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setReviewModal({
                      client_name: '',
                      client_role: 'Verified Client',
                      avatar_url: settings.editor_avatar || '',
                      rating: 5,
                      review: '',
                      event_type: 'Instagram Reel',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#9D4EDD] px-4 py-2 text-xs font-extrabold uppercase text-white"
                >
                  <Plus className="h-4 w-4" />
                  Add Testimonial
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="glass-panel flex flex-col justify-between rounded-2xl border border-white/10 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MessageSquareQuote className="h-4 w-4 text-[#D4AF37]" />
                          <span className="font-display text-sm font-bold text-white">
                            {t.client_name}
                          </span>
                        </div>
                        <span className="flex items-center gap-1 text-xs text-[#D4AF37]">
                          <Star className="h-3.5 w-3.5 fill-current" /> {t.rating}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-zinc-300">“{t.review}”</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setReviewModal(t)}
                        className="flex-1 rounded-xl border border-white/10 bg-white/5 py-1.5 text-xs font-semibold text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteTestimonial(t.id);
                          showToast('Testimonial deleted');
                          loadAllAdminData();
                        }}
                        className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PROFILE, SOCIAL & SETTINGS */}
        {activeTab === 'settings' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveSettings}
              className="glass-panel space-y-5 rounded-3xl border border-white/10 p-6 sm:p-8 lg:col-span-8"
            >
              <h2 className="font-display text-2xl font-bold text-white">
                Editor Profile, Social &amp; Contact Settings
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Brand Mark
                  </label>
                  <input
                    type="text"
                    value={settings.brand_mark || ''}
                    onChange={(e) => setSettings({ ...settings, brand_mark: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Editor Name
                  </label>
                  <input
                    type="text"
                    value={settings.editor_name || ''}
                    onChange={(e) => setSettings({ ...settings, editor_name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                  Editor Tagline
                </label>
                <input
                  type="text"
                  value={settings.editor_tagline || ''}
                  onChange={(e) => setSettings({ ...settings, editor_tagline: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                  Editor Bio
                </label>
                <textarea
                  rows={3}
                  value={settings.editor_bio || ''}
                  onChange={(e) => setSettings({ ...settings, editor_bio: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <AdminMediaField
                label="Editor Portrait Image"
                value={settings.editor_avatar}
                onChange={(v) => setSettings({ ...settings, editor_avatar: v })}
                folder="avatars"
                accept="image/*"
              />

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Projects Done
                  </label>
                  <input
                    type="text"
                    value={settings.completed_projects || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, completed_projects: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Satisfaction
                  </label>
                  <input
                    type="text"
                    value={settings.satisfaction_rate || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, satisfaction_rate: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Total Views
                  </label>
                  <input
                    type="text"
                    value={settings.reels_views || ''}
                    onChange={(e) => setSettings({ ...settings, reels_views: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Experience
                  </label>
                  <input
                    type="text"
                    value={settings.experience_years || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, experience_years: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Instagram Username
                  </label>
                  <input
                    type="text"
                    value={settings.instagram_username || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, instagram_username: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.instagram_url || ''}
                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    WhatsApp Number (digits w/ country code)
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp_number || ''}
                    onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Display Phone
                  </label>
                  <input
                    type="text"
                    value={settings.phone_display || ''}
                    onChange={(e) => setSettings({ ...settings, phone_display: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.email || ''}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Location
                  </label>
                  <input
                    type="text"
                    value={settings.location || ''}
                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <AdminMediaField
                label="Hero Background Video (MP4)"
                value={settings.hero_video_url}
                onChange={(v) => setSettings({ ...settings, hero_video_url: v })}
                folder="videos"
                accept="video/*"
              />

              <AdminMediaField
                label="Hero Poster Image"
                value={settings.hero_poster_url}
                onChange={(v) => setSettings({ ...settings, hero_poster_url: v })}
                folder="thumbnails"
                accept="image/*"
              />

              <div className="space-y-4 border-t border-white/10 pt-5">
                <h3 className="font-display text-lg font-bold text-[#F4E19C]">
                  Website CMS Copy &amp; Labels
                </h3>

                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Site Title (Browser Tab)
                  </label>
                  <input
                    type="text"
                    value={settings.site_title || ''}
                    onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Hero Badge
                    </label>
                    <input
                      type="text"
                      value={settings.hero_badge || ''}
                      onChange={(e) => setSettings({ ...settings, hero_badge: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Hero Specs Strip
                    </label>
                    <input
                      type="text"
                      value={settings.hero_specs || ''}
                      onChange={(e) => setSettings({ ...settings, hero_specs: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-5">
                  <div>
                    <label className="font-mono-code mb-1 block text-[10px] uppercase text-zinc-400">
                      Headline 1
                    </label>
                    <input
                      type="text"
                      value={settings.hero_headline_prefix || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_headline_prefix: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[10px] uppercase text-[#F4E19C]">
                      Gold Word
                    </label>
                    <input
                      type="text"
                      value={settings.hero_headline_highlight_1 || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_headline_highlight_1: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[10px] uppercase text-zinc-400">
                      Middle
                    </label>
                    <input
                      type="text"
                      value={settings.hero_headline_middle || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_headline_middle: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[10px] uppercase text-[#DFB8FF]">
                      Italic Word
                    </label>
                    <input
                      type="text"
                      value={settings.hero_headline_highlight_2 || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_headline_highlight_2: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[10px] uppercase text-zinc-400">
                      End Word
                    </label>
                    <input
                      type="text"
                      value={settings.hero_headline_suffix || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_headline_suffix: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Hero Subtitle
                  </label>
                  <input
                    type="text"
                    value={settings.hero_subtitle || ''}
                    onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                    Hero Intro Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={settings.hero_intro || ''}
                    onChange={(e) => setSettings({ ...settings, hero_intro: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Primary CTA
                    </label>
                    <input
                      type="text"
                      value={settings.hero_primary_cta || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_primary_cta: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Secondary CTA
                    </label>
                    <input
                      type="text"
                      value={settings.hero_secondary_cta || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_secondary_cta: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Showreel Label
                    </label>
                    <input
                      type="text"
                      value={settings.hero_showreel_label || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_showreel_label: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Showreel Sublabel
                    </label>
                    <input
                      type="text"
                      value={settings.hero_showreel_sublabel || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, hero_showreel_sublabel: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Tools Used (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={
                        Array.isArray(settings.tools_used)
                          ? settings.tools_used.join(', ')
                          : settings.tools_used || ''
                      }
                      onChange={(e) => setSettings({ ...settings, tools_used: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Ticker Strip Items (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={
                        Array.isArray(settings.ticker_items)
                          ? settings.ticker_items.join(', ')
                          : settings.ticker_items || ''
                      }
                      onChange={(e) => setSettings({ ...settings, ticker_items: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Footer Tagline
                    </label>
                    <input
                      type="text"
                      value={settings.footer_tagline || ''}
                      onChange={(e) => setSettings({ ...settings, footer_tagline: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      WhatsApp Booking Intro
                    </label>
                    <input
                      type="text"
                      value={settings.whatsapp_booking_intro || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, whatsapp_booking_intro: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Copyright Text
                    </label>
                    <input
                      type="text"
                      value={settings.copyright_text || ''}
                      onChange={(e) => setSettings({ ...settings, copyright_text: e.target.value })}
                      placeholder="© {year} Pavan Cuts Studio. All rights reserved."
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Developer Credit Prefix
                    </label>
                    <input
                      type="text"
                      value={settings.developer_label || ''}
                      onChange={(e) => setSettings({ ...settings, developer_label: e.target.value })}
                      placeholder="Developed by"
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      Developer / Agency Name
                    </label>
                    <input
                      type="text"
                      value={settings.developer_name || ''}
                      onChange={(e) => setSettings({ ...settings, developer_name: e.target.value })}
                      placeholder="AM Developers"
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      AM Developers Website URL
                    </label>
                    <input
                      type="url"
                      value={settings.developer_website_url || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, developer_website_url: e.target.value })
                      }
                      placeholder="https://amdevelopers.com"
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                      AM Developers Instagram URL
                    </label>
                    <input
                      type="url"
                      value={settings.developer_instagram_url || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, developer_instagram_url: e.target.value })
                      }
                      placeholder="https://instagram.com/amdevelopers"
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <AdminMediaField
                  label="Before (Raw LOG) Video"
                  value={settings.before_after_raw_video}
                  onChange={(v) => setSettings({ ...settings, before_after_raw_video: v })}
                  folder="videos"
                  accept="video/*"
                />
                <AdminMediaField
                  label="After (Color Graded) Video"
                  value={settings.before_after_graded_video}
                  onChange={(v) => setSettings({ ...settings, before_after_graded_video: v })}
                  folder="videos"
                  accept="video/*"
                />
                <AdminMediaField
                  label="Before (Raw LOG) Still Image"
                  value={settings.before_after_raw_image}
                  onChange={(v) => setSettings({ ...settings, before_after_raw_image: v })}
                  folder="thumbnails"
                  accept="image/*"
                />
                <AdminMediaField
                  label="After (Color Graded) Still Image"
                  value={settings.before_after_graded_image}
                  onChange={(v) => setSettings({ ...settings, before_after_graded_image: v })}
                  folder="thumbnails"
                  accept="image/*"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] py-3.5 text-xs font-extrabold uppercase tracking-widest text-black"
              >
                Save All Profile &amp; Contact Settings
              </button>
            </form>

            {/* Security & Credentials Card */}
            <form
              onSubmit={handleUpdateCredentials}
              className="glass-panel h-fit space-y-4 rounded-3xl border border-white/10 p-6 lg:col-span-4"
            >
              <h3 className="font-display text-lg font-bold text-white">
                Security &amp; Credentials
              </h3>

              {adminUsername && (
                <p className="text-xs text-zinc-400">
                  Signed in as <code className="text-[#F4E19C]">{adminUsername}</code>
                </p>
              )}

              <div>
                <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={credentialsForm.currentPassword}
                  onChange={(e) =>
                    setCredentialsForm({ ...credentialsForm, currentPassword: e.target.value })
                  }
                  placeholder="Required to confirm changes"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                  Admin Username
                </label>
                <input
                  type="text"
                  minLength={3}
                  maxLength={40}
                  value={credentialsForm.newUsername}
                  onChange={(e) =>
                    setCredentialsForm({ ...credentialsForm, newUsername: e.target.value })
                  }
                  placeholder="Enter new username"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1 block text-[11px] uppercase text-zinc-300">
                  New Password (min 6 chars)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={credentialsForm.newPassword}
                  onChange={(e) =>
                    setCredentialsForm({ ...credentialsForm, newPassword: e.target.value })
                  }
                  placeholder="Leave blank to keep current"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 py-3 text-xs font-bold uppercase tracking-wider text-[#F4E19C] hover:bg-[#D4AF37]/25"
              >
                Update Security Settings
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: SYSTEM CONFIG & MEDIA ASSETS */}
        {activeTab === 'system' && (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* System Config Form */}
            <form
              onSubmit={handleSaveSystemConfig}
              className="glass-panel space-y-4 rounded-3xl border border-white/10 p-6 sm:p-8 lg:col-span-5"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Runtime &amp; Upload Limits
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Stored in the <code className="text-[#F4E19C]">system_config</code> database
                  table. Changes apply immediately to uploads, rate limits, and sessions.
                </p>
              </div>

              <div className="space-y-3">
                {systemConfigRows.map((row) => (
                  <div key={row.key}>
                    <label className="font-mono-code mb-1 block text-[11px] uppercase text-[#F4E19C]">
                      {row.key}
                    </label>
                    {row.description && (
                      <p className="mb-1 text-[11px] text-zinc-400">{row.description}</p>
                    )}
                    <input
                      type="text"
                      value={systemConfig[row.key] ?? ''}
                      onChange={(e) =>
                        setSystemConfig({ ...systemConfig, [row.key]: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] py-3.5 text-xs font-extrabold uppercase tracking-widest text-black"
              >
                Save Database System Config
              </button>
            </form>

            {/* Media Assets Library */}
            <div className="glass-panel space-y-4 rounded-3xl border border-white/10 p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Media Assets Vault ({filteredMediaAssets.length})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Registered files from the <code className="text-[#F4E19C]">media_assets</code>{' '}
                    table.
                  </p>
                </div>
                <select
                  value={mediaFolderFilter}
                  onChange={(e) => setMediaFolderFilter(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#101018] px-3 py-2 text-xs text-white"
                >
                  <option value="all">All Folders</option>
                  <option value="seed">seed</option>
                  <option value="videos">videos</option>
                  <option value="thumbnails">thumbnails</option>
                  <option value="avatars">avatars</option>
                </select>
              </div>

              <div className="max-h-[700px] space-y-2.5 overflow-y-auto pr-1">
                {filteredMediaAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#D4AF37]/15 px-2 py-0.5 font-mono-code text-[10px] uppercase text-[#F4E19C]">
                          {asset.folder}
                        </span>
                        <span className="truncate text-xs font-semibold text-white">
                          {asset.filename}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-mono-code text-[11px] text-zinc-400">
                        {asset.url} • {(Number(asset.size_bytes || 0) / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(asset.url);
                          showToast(`Copied ${asset.url}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 hover:border-[#D4AF37]/40"
                      >
                        <Copy className="h-3 w-3" />
                        Copy URL
                      </button>
                      {asset.folder !== 'seed' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteMediaAsset(asset.id);
                            showToast('Media asset deleted');
                            loadAllAdminData();
                          }}
                          className="rounded-xl border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                          aria-label={`Delete ${asset.filename}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ALBUM MODAL */}
      {albumModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg">
          <form
            onSubmit={handleSaveAlbum}
            className="glass-panel-gold max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {albumModal.id ? 'Edit Album' : 'Create New Album'}
              </h3>
              <button type="button" onClick={() => setAlbumModal(null)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">Emoji</label>
                <input
                  type="text"
                  value={albumModal.emoji}
                  onChange={(e) => setAlbumModal({ ...albumModal, emoji: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-center text-lg"
                />
              </div>
              <div className="col-span-3">
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                  Album Title *
                </label>
                <input
                  type="text"
                  required
                  value={albumModal.title}
                  onChange={(e) => setAlbumModal({ ...albumModal, title: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                Description
              </label>
              <textarea
                rows={2}
                value={albumModal.description}
                onChange={(e) => setAlbumModal({ ...albumModal, description: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                Subcategories (comma-separated)
              </label>
              <input
                type="text"
                value={albumModal.subcategories}
                onChange={(e) => setAlbumModal({ ...albumModal, subcategories: e.target.value })}
                placeholder="Wedding Highlights, Bride Entry, Haldi Ceremony"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <AdminMediaField
              label="Cover Image"
              value={albumModal.cover_image}
              onChange={(v) => setAlbumModal({ ...albumModal, cover_image: v })}
              folder="thumbnails"
              accept="image/*"
            />
            <AdminMediaField
              label="Cover Preview Video (optional MP4)"
              value={albumModal.cover_video}
              onChange={(v) => setAlbumModal({ ...albumModal, cover_video: v })}
              folder="videos"
              accept="video/*"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] py-3 text-xs font-extrabold uppercase tracking-wider text-black"
            >
              {albumModal.id ? 'Save Album Changes' : 'Create Album'}
            </button>
          </form>
        </div>
      )}

      {/* VIDEO MODAL */}
      {videoModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg">
          <form
            onSubmit={handleSaveVideo}
            className="glass-panel-gold max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {videoModal.id ? 'Edit Video / Reel' : 'Upload New Video / Reel'}
              </h3>
              <button type="button" onClick={() => setVideoModal(null)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">Album *</label>
                <select
                  value={videoModal.album_id}
                  onChange={(e) => {
                    const nextAlbum = albums.find((a) => String(a.id) === e.target.value);
                    setVideoModal({
                      ...videoModal,
                      album_id: Number(e.target.value),
                      subcategory: nextAlbum?.subcategories?.[0] || videoModal.subcategory,
                    });
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#0D0D14] px-3 py-2.5 text-sm text-white"
                >
                  {albums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.emoji} {a.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                  Subcategory
                </label>
                <input
                  type="text"
                  list="album-subcategories-list"
                  value={videoModal.subcategory}
                  onChange={(e) => setVideoModal({ ...videoModal, subcategory: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-sm text-white"
                />
                <datalist id="album-subcategories-list">
                  {(selectedModalAlbum?.subcategories || []).map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                Video Title *
              </label>
              <input
                type="text"
                required
                value={videoModal.title}
                onChange={(e) => setVideoModal({ ...videoModal, title: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                Description
              </label>
              <textarea
                rows={2}
                value={videoModal.description}
                onChange={(e) => setVideoModal({ ...videoModal, description: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <AdminMediaField
              label="MP4 Video File *"
              value={videoModal.video_url}
              onChange={(v) => setVideoModal({ ...videoModal, video_url: v })}
              folder="videos"
              accept="video/*"
            />

            <AdminMediaField
              label="Thumbnail Image"
              value={videoModal.thumbnail_url}
              onChange={(v) => setVideoModal({ ...videoModal, thumbnail_url: v })}
              folder="thumbnails"
              accept="image/*"
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                  Duration
                </label>
                <input
                  type="text"
                  value={videoModal.duration}
                  onChange={(e) => setVideoModal({ ...videoModal, duration: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                  Views Label
                </label>
                <input
                  type="text"
                  value={videoModal.views_label}
                  onChange={(e) => setVideoModal({ ...videoModal, views_label: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="font-mono-code mb-1 block text-[11px] text-zinc-300">
                  Instagram Reel URL
                </label>
                <input
                  type="url"
                  value={videoModal.instagram_url}
                  onChange={(e) => setVideoModal({ ...videoModal, instagram_url: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={Boolean(videoModal.is_showreel)}
                  onChange={(e) => setVideoModal({ ...videoModal, is_showreel: e.target.checked })}
                  className="accent-[#D4AF37]"
                />
                Feature in &ldquo;The Art of Editing&rdquo; Showreel
              </label>
              <label className="flex items-center gap-2 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={Boolean(videoModal.is_instagram_highlight)}
                  onChange={(e) =>
                    setVideoModal({ ...videoModal, is_instagram_highlight: e.target.checked })
                  }
                  className="accent-[#9D4EDD]"
                />
                Feature in Instagram Gallery
              </label>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4E19C] py-3 text-xs font-extrabold uppercase tracking-wider text-black"
            >
              {videoModal.id ? 'Save Video Changes' : 'Publish Reel to Album'}
            </button>
          </form>
        </div>
      )}

      {/* SERVICE MODAL */}
      {serviceModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg">
          <form
            onSubmit={handleSaveService}
            className="glass-panel-gold w-full max-w-lg space-y-4 rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {serviceModal.id ? 'Edit Service' : 'Add Service'}
              </h3>
              <button type="button" onClick={() => setServiceModal(null)} className="text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Service Title"
              value={serviceModal.title}
              onChange={(e) => setServiceModal({ ...serviceModal, title: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-3 gap-3">
              <select
                value={serviceModal.icon}
                onChange={(e) => setServiceModal({ ...serviceModal, icon: e.target.value })}
                className="rounded-xl border border-white/10 bg-[#0D0D14] px-3 py-2.5 text-xs text-white"
              >
                {serviceIcons.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Turnaround"
                value={serviceModal.turnaround}
                onChange={(e) => setServiceModal({ ...serviceModal, turnaround: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Price"
                value={serviceModal.starting_price}
                onChange={(e) =>
                  setServiceModal({ ...serviceModal, starting_price: e.target.value })
                }
                className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Description"
              value={serviceModal.description}
              onChange={(e) => setServiceModal({ ...serviceModal, description: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#D4AF37] py-3 text-xs font-extrabold uppercase text-black"
            >
              Save Service
            </button>
          </form>
        </div>
      )}

      {/* REVIEW MODAL */}
      {reviewModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg">
          <form
            onSubmit={handleSaveReview}
            className="glass-panel-gold w-full max-w-lg space-y-4 rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {reviewModal.id ? 'Edit Testimonial' : 'Add Testimonial'}
              </h3>
              <button type="button" onClick={() => setReviewModal(null)} className="text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Client Name"
                value={reviewModal.client_name}
                onChange={(e) => setReviewModal({ ...reviewModal, client_name: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Role / City"
                value={reviewModal.client_role}
                onChange={(e) => setReviewModal({ ...reviewModal, client_role: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Event Type"
                value={reviewModal.event_type}
                onChange={(e) => setReviewModal({ ...reviewModal, event_type: e.target.value })}
                className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
              <select
                value={reviewModal.rating}
                onChange={(e) => setReviewModal({ ...reviewModal, rating: Number(e.target.value) })}
                className="rounded-xl border border-white/10 bg-[#0D0D14] px-3 py-2.5 text-sm text-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <AdminMediaField
              label="Client Avatar"
              value={reviewModal.avatar_url}
              onChange={(v) => setReviewModal({ ...reviewModal, avatar_url: v })}
              folder="avatars"
              accept="image/*"
            />
            <textarea
              rows={3}
              required
              placeholder="Client Review"
              value={reviewModal.review}
              onChange={(e) => setReviewModal({ ...reviewModal, review: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#9D4EDD] py-3 text-xs font-extrabold uppercase text-white"
            >
              Save Testimonial
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
