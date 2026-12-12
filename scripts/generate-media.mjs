import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ARTIFACT_DIR = 'C:/Users/svc/.gemini/antigravity/brain/4bd3f73b-1c6d-40ae-abf1-c9ce57794757';
const SEED_DIR = 'e:/pavan/server/uploads/seed';
const FFMPEG =
  'C:/Users/svc/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe';

fs.mkdirSync(SEED_DIR, { recursive: true });

function findLatestImage(prefix, fallbackPrefix = null) {
  const files = fs.readdirSync(ARTIFACT_DIR).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
  const match = files.filter((f) => f.startsWith(prefix)).sort().pop();
  if (match) return path.join(ARTIFACT_DIR, match);
  if (fallbackPrefix) {
    const fb = files.filter((f) => f.startsWith(fallbackPrefix)).sort().pop();
    if (fb) return path.join(ARTIFACT_DIR, fb);
  }
  return null;
}

function runFfmpeg(args) {
  execFileSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

const imageMappings = [
  { prefix: 'editor_portrait', out: 'editor-portrait.png' },
  { prefix: 'car_delivery', out: 'car-delivery.png' },
  { prefix: 'wedding_cinema', out: 'wedding-cinema.png' },
  { prefix: 'kids_birthday', out: 'kids-birthday.png' },
  { prefix: 'name_ceremony', out: 'name-ceremony.png' },
  { prefix: 'anniversary', out: 'anniversary.png' },
  { prefix: 'engagement', out: 'engagement.png' },
  { prefix: 'birthday_events', out: 'birthday-events.png', fallback: 'anniversary' },
  { prefix: 'family_lifestyle', out: 'family-lifestyle.png' },
  { prefix: 'special_occasions', out: 'special-occasions.png' },
  { prefix: 'trending_reels', out: 'trending-reels.png', fallback: 'car_delivery' },
];

console.log('1. Converting editorial artwork to seed PNGs...');
for (const item of imageMappings) {
  const src = findLatestImage(item.prefix, item.fallback);
  if (!src) {
    throw new Error(`Missing source image for ${item.prefix}`);
  }
  const dest = path.join(SEED_DIR, item.out);
  const isFallbackTrending = item.prefix === 'trending_reels' && !src.includes('trending_reels');
  const vf = isFallbackTrending
    ? 'scale=1080:-2,eq=contrast=1.3:saturation=1.4:brightness=-0.03,colorbalance=rs=0.14:gs=-0.06:bs=0.28:rh=0.18:gh=-0.04:bh=0.22,vignette=PI/4'
    : 'scale=1080:-2';
  runFfmpeg(['-i', src, '-vf', vf, dest]);
  console.log(`   -> ${item.out}`);
}

// Create pixel-aligned Before (Raw S-Log flat footage) & After (Rich Cinematic Gold/Teal grade)
console.log('2. Creating Before & After comparison images & synchronized videos...');
const baSrc = path.join(SEED_DIR, 'wedding-cinema.png');
const beforeImg = path.join(SEED_DIR, 'before-raw.png');
const afterImg = path.join(SEED_DIR, 'after-graded.png');
const beforeVid = path.join(SEED_DIR, 'before-raw.mp4');
const afterVid = path.join(SEED_DIR, 'after-graded.mp4');

// Raw flat S-Log look (low contrast, lifted blacks, desaturated)
runFfmpeg([
  '-i',
  baSrc,
  '-vf',
  'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,eq=contrast=0.62:brightness=0.12:saturation=0.45:gamma=1.22',
  beforeImg,
]);

// Graded Cinema look (deep rich shadows, warm golden highlights, vignette, punch)
runFfmpeg([
  '-i',
  baSrc,
  '-vf',
  'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,eq=contrast=1.24:brightness=-0.02:saturation=1.28:gamma=0.95,colorbalance=rs=0.09:gs=0.03:bs=-0.09:rh=0.14:gh=0.06:bh=-0.06,vignette=PI/4',
  afterImg,
]);

// Matching animated 5s 16:9 clips for video comparison
runFfmpeg([
  '-loop',
  '1',
  '-i',
  beforeImg,
  '-vf',
  "scale=2560:1440,zoompan=z='min(zoom+0.0012,1.15)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1280x720:fps=30",
  '-t',
  '5',
  '-c:v',
  'libx264',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  beforeVid,
]);

runFfmpeg([
  '-loop',
  '1',
  '-i',
  afterImg,
  '-vf',
  "scale=2560:1440,zoompan=z='min(zoom+0.0012,1.15)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1280x720:fps=30",
  '-t',
  '5',
  '-c:v',
  'libx264',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  afterVid,
]);

// Helper to render 9:16 vertical cinematic reel MP4 (540x960, 30fps, 5s, faststart)
function makeVerticalReel(srcPng, outMp4, mode = 'zoomin') {
  const dest = path.join(SEED_DIR, outMp4);
  const zoomExpr =
    mode === 'zoomout'
      ? "z='if(lte(zoom,1.0),1.18,max(1.0,zoom-0.0012))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
      : mode === 'pan'
      ? "z='1.14':x='(iw-iw/zoom)*on/150':y='ih/2-(ih/zoom/2)'"
      : "z='min(zoom+0.0013,1.18)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'";

  runFfmpeg([
    '-loop',
    '1',
    '-i',
    path.join(SEED_DIR, srcPng),
    '-vf',
    `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=${zoomExpr}:d=150:s=540x960:fps=30,vignette=PI/5,fade=t=in:st=0:d=0.35,fade=t=out:st=4.6:d=0.4`,
    '-t',
    '5',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '23',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    dest,
  ]);
  console.log(`   -> ${outMp4}`);
}

console.log('3. Rendering 9:16 vertical cinematic MP4 reels...');
makeVerticalReel('car-delivery.png', 'reel-car-1.mp4', 'zoomin');
makeVerticalReel('trending-reels.png', 'reel-car-2.mp4', 'pan');
makeVerticalReel('kids-birthday.png', 'reel-kids-1.mp4', 'zoomin');
makeVerticalReel('birthday-events.png', 'reel-kids-2.mp4', 'zoomout');
makeVerticalReel('name-ceremony.png', 'reel-name-1.mp4', 'zoomin');
makeVerticalReel('wedding-cinema.png', 'reel-wedding-1.mp4', 'zoomin');
makeVerticalReel('engagement.png', 'reel-wedding-2.mp4', 'zoomout');
makeVerticalReel('anniversary.png', 'reel-anniversary-1.mp4', 'pan');
makeVerticalReel('engagement.png', 'reel-engagement-1.mp4', 'zoomin');
makeVerticalReel('birthday-events.png', 'reel-party-1.mp4', 'zoomin');
makeVerticalReel('family-lifestyle.png', 'reel-family-1.mp4', 'pan');
makeVerticalReel('special-occasions.png', 'reel-special-1.mp4', 'zoomout');
makeVerticalReel('trending-reels.png', 'reel-trending-1.mp4', 'zoomin');

// 4. Create 16:9 Hero Cinematic Montage Video (crossfading 4 flagship visuals)
console.log('4. Rendering 16:9 hero cinematic background reel...');
const heroInputs = ['car-delivery.png', 'wedding-cinema.png', 'trending-reels.png', 'anniversary.png'];
const tmpClips = [];
heroInputs.forEach((img, i) => {
  const clip = path.join(SEED_DIR, `_hero_tmp_${i}.mp4`);
  tmpClips.push(clip);
  runFfmpeg([
    '-loop',
    '1',
    '-i',
    path.join(SEED_DIR, img),
    '-vf',
    "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.001,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=90:s=1280x720:fps=30,vignette=PI/4",
    '-t',
    '3',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '24',
    '-pix_fmt',
    'yuv420p',
    clip,
  ]);
});

const concatListPath = path.join(SEED_DIR, '_hero_concat.txt');
fs.writeFileSync(concatListPath, tmpClips.map((c) => `file '${c.replace(/\\/g, '/')}'`).join('\n'));
runFfmpeg([
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  concatListPath,
  '-c:v',
  'libx264',
  '-preset',
  'fast',
  '-crf',
  '24',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  path.join(SEED_DIR, 'hero-cinema.mp4'),
]);
for (const c of tmpClips) fs.unlinkSync(c);
fs.unlinkSync(concatListPath);
console.log('   -> hero-cinema.mp4');
console.log('All media assets generated successfully!');
