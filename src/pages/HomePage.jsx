import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import AlbumsSection from '../components/AlbumsSection';
import ShowreelSection from '../components/ShowreelSection';
import BeforeAfterSection from '../components/BeforeAfterSection';
import ServicesSection from '../components/ServicesSection';
import AboutSection from '../components/AboutSection';
import TestimonialsSection from '../components/TestimonialsSection';
import InstagramSection from '../components/InstagramSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import AlbumModal from '../components/AlbumModal';
import VideoPlayerModal from '../components/VideoPlayerModal';
import CinematicLoader from '../components/CinematicLoader';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Album Modal State
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [albumVideos, setAlbumVideos] = useState([]);
  const [albumModalOpen, setAlbumModalOpen] = useState(false);

  // Video Player Modal State
  const [playerState, setPlayerState] = useState({
    isOpen: false,
    videos: [],
    index: 0,
  });

  // Service pre-selection for Contact form
  const [preselectedService, setPreselectedService] = useState('');

  const loadPortfolio = useCallback(async () => {
    try {
      setError('');
      const res = await api.getPortfolio();
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load portfolio');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const handleSelectAlbum = (album) => {
    const vids = (data?.videos || []).filter((v) => v.album_id === album.id);
    setActiveAlbum(album);
    setAlbumVideos(vids);
    setAlbumModalOpen(true);
  };

  const handlePlayVideo = (videos, index = 0) => {
    if (!videos || videos.length === 0) return;
    setPlayerState({ isOpen: true, videos, index });
  };

  const handleInquireService = (serviceTitle) => {
    setPreselectedService(serviceTitle);
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070709] text-white">
        <CinematicLoader />
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
          <p className="font-mono-code mt-4 text-xs uppercase tracking-[0.28em] text-[#F4E19C]">
            Loading Studio Reels...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#070709] px-4 text-center text-white">
        <p className="font-display text-2xl font-bold text-[#F4E19C]">Studio Temporarily Offline</p>
        <p className="mt-2 text-sm text-zinc-400">{error || 'Could not reach API server.'}</p>
        <button
          type="button"
          onClick={loadPortfolio}
          className="mt-6 rounded-xl bg-[#D4AF37] px-6 py-3 text-xs font-bold uppercase tracking-wider text-black"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F5F7]">
      <CinematicLoader brand={data.settings?.brand_mark} />
      <Navbar settings={data.settings} />

      <main>
        <HeroSection
          settings={data.settings}
          onPlayShowreel={() => handlePlayVideo(data.showreel, 0)}
        />

        {/* Cinema Ticker Strip */}
        <div className="overflow-hidden border-y border-white/10 bg-[#0B0B10]/90 py-3.5">
          <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap font-mono-code text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400">
            {[
              'CAR DELIVERY REELS',
              'WEDDING CINEMA',
              'KIDS BIRTHDAY',
              'NAME CEREMONY',
              'CAPCUT PRO VELOCITY',
              'ANNIVERSARY FILMS',
              'COLOR GRADING & LUTs',
              'TRENDING AUDIO REELS',
              'CAR DELIVERY REELS',
              'WEDDING CINEMA',
              'KIDS BIRTHDAY',
              'NAME CEREMONY',
              'CAPCUT PRO VELOCITY',
              'ANNIVERSARY FILMS',
              'COLOR GRADING & LUTs',
              'TRENDING AUDIO REELS',
            ].map((item, idx) => (
              <span key={idx} className="flex items-center gap-10">
                <span className={idx % 2 === 0 ? 'text-[#F4E19C]' : 'text-zinc-300'}>{item}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#9D4EDD]" />
              </span>
            ))}
          </div>
        </div>

        <AlbumsSection albums={data.albums} onSelectAlbum={handleSelectAlbum} />

        <ShowreelSection videos={data.showreel} onPlayVideo={handlePlayVideo} />

        <BeforeAfterSection settings={data.settings} />

        <ServicesSection services={data.services} onInquireService={handleInquireService} />

        <AboutSection settings={data.settings} />

        <TestimonialsSection testimonials={data.testimonials} />

        <InstagramSection
          settings={data.settings}
          highlights={data.instagramHighlights}
          onPlayVideo={handlePlayVideo}
        />

        <ContactSection
          settings={data.settings}
          services={data.services}
          preselectedService={preselectedService}
        />
      </main>

      <Footer settings={data.settings} />

      <AlbumModal
        album={activeAlbum}
        videos={albumVideos}
        isOpen={albumModalOpen}
        onClose={() => setAlbumModalOpen(false)}
        onPlayVideo={handlePlayVideo}
      />

      <VideoPlayerModal
        videos={playerState.videos}
        currentIndex={playerState.index}
        isOpen={playerState.isOpen}
        onClose={() => setPlayerState((s) => ({ ...s, isOpen: false }))}
        onChangeIndex={(index) => setPlayerState((s) => ({ ...s, index }))}
      />
    </div>
  );
}
