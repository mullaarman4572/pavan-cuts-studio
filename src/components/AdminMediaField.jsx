import { useState } from 'react';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '../lib/api';

export default function AdminMediaField({
  label,
  value,
  onChange,
  folder = 'thumbnails',
  accept = 'image/*',
  placeholder = '/uploads/...',
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    setDone(false);
    try {
      const res = await api.uploadMedia(file, folder);
      onChange(res.url);
      setDone(true);
    } catch (error) {
      setErr(error.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-zinc-300">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
        />
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-2.5 text-xs font-semibold text-[#F4E19C] transition hover:bg-[#D4AF37]/25">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : done ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          <span>{uploading ? 'Uploading...' : folder === 'videos' ? 'Upload MP4' : 'Upload Image'}</span>
          <input type="file" accept={accept} onChange={handleFile} className="hidden" />
        </label>
      </div>
      {err && <p className="mt-1 text-[11px] text-red-400">{err}</p>}
    </div>
  );
}
