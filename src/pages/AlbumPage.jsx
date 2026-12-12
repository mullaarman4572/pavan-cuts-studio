import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AlbumDetailView from '../components/AlbumDetailView';
import VideoPlayerModal from '../components/VideoPlayerModal';

export default function AlbumPage() {
  const { slug } = useParams();
  const [album, setAlbum] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [playerState, setPlayerState] = useState({
    isOpen: false,
    videos: [],
    index: 0,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    setLoading(true);
    Promise.all([api.getAlbumBySlug(slug), api.getPortfolio()])
      .then(([albumRes, portRes]) => {
        if (!active) return;
        setAlbum(albumRes);
        setSettings(portRes.settings || {});
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Album not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F5F7]">
      <Navbar settings={settings} />

      <main className="mx-auto max-w-7xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-[#D4AF37]/40 hover:text-[#F4E19C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Collections
        </Link>

        {loading ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
          </div>
        ) : error || !album ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <h1 className="font-display text-2xl font-bold text-white">Collection Not Found</h1>
            <p className="mt-2 text-sm text-zinc-400">{error}</p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-xl bg-[#D4AF37] px-6 py-3 text-xs font-bold uppercase tracking-wider text-black"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <AlbumDetailView
            album={album}
            videos={album.videos || []}
            onPlayVideo={(videos, index) => setPlayerState({ isOpen: true, videos, index })}
          />
        )}
      </main>

      <Footer settings={settings} />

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
