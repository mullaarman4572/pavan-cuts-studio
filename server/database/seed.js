import fs from 'node:fs';
import path from 'node:path';
import { db } from './connection.js';
import { fnGetSettingsMap, fnGetSystemConfigMap, fnSetSetting, fnSetSystemConfig } from './functions.js';
import { spRegisterMediaAsset } from './procedures.js';
import { hashPassword } from '../middleware/auth.js';
import { UPLOADS_DIR } from '../config/env.js';

const SYSTEM_CONFIG_DEFAULTS = [
  { key: 'max_upload_mb', value: '250', description: 'Maximum allowed media upload file size (MB)' },
  {
    key: 'allowed_video_extensions',
    value: 'mp4,mov,webm,m4v',
    description: 'Comma-separated video extensions allowed for upload',
  },
  {
    key: 'allowed_image_extensions',
    value: 'jpg,jpeg,png,webp,gif',
    description: 'Comma-separated image extensions allowed for upload',
  },
  {
    key: 'uploads_cache_seconds',
    value: '3600',
    description: 'Browser cache max-age (seconds) for /uploads media files',
  },
  { key: 'session_ttl_days', value: '7', description: 'Admin login session lifetime in days' },
  {
    key: 'auth_max_attempts',
    value: '12',
    description: 'Maximum failed login/recovery attempts before rate limit',
  },
  {
    key: 'auth_window_minutes',
    value: '15',
    description: 'Rate-limit window duration in minutes',
  },
  { key: 'default_video_duration', value: '0:25', description: 'Default duration label for new videos' },
  { key: 'default_views_label', value: 'New', description: 'Default views badge for new videos' },
  { key: 'default_album_emoji', value: '🎬', description: 'Default emoji when creating a new album' },
  {
    key: 'service_icons',
    value: 'Film,Heart,Cake,Car,Clapperboard,Zap,Sparkles,Calendar,Share2',
    description: 'Comma-separated Lucide icon keys available for Services',
  },
];

const DEFAULT_SETTINGS = {
  site_title: 'Pavan Cuts Studio — Cinematic Instagram Reels & Event Video Editor',
  brand_mark: 'PAVAN CUTS',
  editor_name: 'Pavan Kumar',
  editor_tagline: 'CapCut Pro & Cinematic Instagram Reels Editor',
  editor_bio:
    'I transform raw mobile and camera footage into emotionally charged, beat-synced, color-graded Instagram Reels and event films. Specializing in CapCut Pro velocity ramping, seamless match-cuts, custom LUT grading, and atmospheric sound design—every frame is engineered to stop the scroll and preserve your proudest milestones forever.',
  editor_avatar: '/uploads/seed/editor-portrait.png',
  experience_years: '4+',
  completed_projects: '420+',
  satisfaction_rate: '99.4%',
  reels_views: '14M+',
  tools_used: [
    'CapCut Pro',
    'Custom Cinema LUTs',
    'Speed Ramping & Velocity',
    'Beat-Sync Sound Design',
    '4K 60fps HDR Mastering',
    'Optical Flow Slow-Mo',
  ],
  instagram_username: '@Videowala_Pavanya',
  instagram_url: 'https://instagram.com/Videowala_Pavanya',
  whatsapp_number: '919876543210',
  phone_display: '+91 98765 43210',
  email: 'hello@videowalapavanya.com',
  location: 'Hyderabad & Mumbai • Editing Worldwide',
  hero_video_url: '/uploads/seed/hero-cinema.mp4',
  hero_poster_url: '/uploads/seed/car-delivery.png',
  before_after_raw_video: '/uploads/seed/before-valley-raw.mp4',
  before_after_graded_video: '/uploads/seed/after-valley-graded.mp4',
  before_after_raw_image: '/uploads/seed/before-valley-raw.png',
  before_after_graded_image: '/uploads/seed/after-valley-graded.png',
  hero_badge: 'CapCut Pro Studio',
  hero_specs: '9:16 VERTICAL • 4K 60FPS • CUSTOM LUTs',
  hero_headline_prefix: 'WE TURN YOUR',
  hero_headline_highlight_1: 'MOMENTS',
  hero_headline_middle: 'INTO',
  hero_headline_highlight_2: 'CINEMATIC',
  hero_headline_suffix: 'MEMORIES.',
  hero_subtitle: 'Professional Video Editing | Instagram Reels | Cinematic Stories | Event Highlights',
  hero_intro:
    'Every moment has a story. We transform your special moments into unforgettable cinematic experiences.',
  hero_primary_cta: 'View My Work',
  hero_secondary_cta: 'Hire Me',
  hero_showreel_label: 'Watch Showreel',
  hero_showreel_sublabel: '9:16 REELS • 60FPS',
  footer_tagline: 'CapCut Pro & Cinematic Reels Studio',
  copyright_text: '© {year} Pavan Cuts Studio. All rights reserved.',
  developer_label: 'Developed by',
  developer_name: 'AM Developers',
  developer_website_url: 'https://am-developers.onrender.com/',
  developer_instagram_url:
    'https://www.instagram.com/am_developer.official?utm_source=ig_web_button_share_sheet&bqrl=ZDNlZDc0MzIxNw==',
  whatsapp_booking_intro: 'Hi {editor_name}, I would like to book a video edit!',
  ticker_items: [
    'CAR DELIVERY REELS',
    'WEDDING CINEMA',
    'KIDS BIRTHDAY',
    'NAME CEREMONY',
    'CAPCUT PRO VELOCITY',
    'ANNIVERSARY FILMS',
    'COLOR GRADING & LUTs',
    'TRENDING AUDIO REELS',
  ],
  nav_links: [
    { label: 'Collections', href: '#collections' },
    { label: 'Showreel', href: '#showreel' },
    { label: 'Before & After', href: '#before-after' },
    { label: 'Services', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Contact', href: '#contact' },
  ],
};

const ALBUMS_SEED = [
  {
    slug: 'car-purchase-delivery',
    title: 'Car Purchase & Delivery',
    emoji: '🚗',
    description:
      'Dramatic silk-reveal transitions, bass-boosted engine drops, and luxury showroom color grades for your proudest vehicle delivery.',
    cover_image: '/uploads/seed/car-delivery.png',
    cover_video: '/uploads/seed/reel-car-1.mp4',
    subcategories: [
      'New Car Delivery',
      'Car Cinematic Reels',
      'Luxury Car Edits',
      'Bike Delivery',
      'New Vehicle Celebration',
    ],
    videos: [
      {
        title: 'Midnight Defender Silk Reveal',
        description:
          'Beat-synced showroom reveal with 120fps slow-motion cloth pull, speed-ramped headlight flare, and deep obsidian LUT.',
        subcategory: 'New Car Delivery',
        thumbnail_url: '/uploads/seed/car-delivery.png',
        video_url: '/uploads/seed/reel-car-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:26',
        views_label: '248K',
        is_showreel: 1,
        is_instagram_highlight: 1,
      },
      {
        title: 'BMW M-Sport Rolling Night Run',
        description:
          'Anamorphic street reflections, optical-flow velocity transitions, and exhaust riser audio layering.',
        subcategory: 'Luxury Car Edits',
        thumbnail_url: '/uploads/seed/trending-reels.png',
        video_url: '/uploads/seed/reel-trending-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:22',
        views_label: '190K',
        is_showreel: 0,
        is_instagram_highlight: 1,
      },
      {
        title: 'Superbike Showroom Key Handover',
        description:
          'Sharp match-cuts from key turn to tachometer sweep with custom CapCut motion blur.',
        subcategory: 'Bike Delivery',
        thumbnail_url: '/uploads/seed/car-delivery.png',
        video_url: '/uploads/seed/reel-car-2.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:19',
        views_label: '112K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'kids-birthday-celebration',
    title: 'Kids Birthday Celebration',
    emoji: '🎂',
    description:
      'Heartwarming first birthdays, joyful cake smashes, and glowing golden-hour highlights crafted for lifelong family keepsakes.',
    cover_image: '/uploads/seed/kids-birthday.png',
    cover_video: '/uploads/seed/reel-kids-1.mp4',
    subcategories: [
      'First Birthday',
      '2nd Birthday',
      '3rd Birthday',
      'Birthday Highlights',
      'Cake Cutting Moments',
      'Kids Cinematic Reels',
    ],
    videos: [
      {
        title: 'Aarav Turns One — Golden Fairytale',
        description:
          'Warm dreamy glow, soft piano build-up, and candid giggles blended into a timeless 35mm film aesthetic.',
        subcategory: 'First Birthday',
        thumbnail_url: '/uploads/seed/kids-birthday.png',
        video_url: '/uploads/seed/reel-kids-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:34',
        views_label: '94K',
        is_showreel: 1,
        is_instagram_highlight: 1,
      },
      {
        title: 'Candle Wish & Confetti Shower',
        description:
          'Slow-motion sparkle capture around the cake cutting moment with warm pastel color balance.',
        subcategory: 'Cake Cutting Moments',
        thumbnail_url: '/uploads/seed/kids-birthday.png',
        video_url: '/uploads/seed/reel-kids-2.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:24',
        views_label: '68K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
      {
        title: '3rd Birthday Wonderland Recap',
        description:
          'Playful rhythm cuts capturing family hugs, balloon drops, and pure childhood wonder.',
        subcategory: '3rd Birthday',
        thumbnail_url: '/uploads/seed/birthday-events.png',
        video_url: '/uploads/seed/reel-kids-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:31',
        views_label: '52K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'name-ceremony',
    title: 'Name Ceremony',
    emoji: '👶',
    description:
      'Sacred floral cradles, traditional blessings, and tender family emotions woven into serene, heirloom-grade reels.',
    cover_image: '/uploads/seed/name-ceremony.png',
    cover_video: '/uploads/seed/reel-name-1.mp4',
    subcategories: [
      'Baby Naming Ceremony',
      'Traditional Ceremony',
      'Baby Entry Highlights',
      'Family Moments',
      'Cinematic Invitation Videos',
    ],
    videos: [
      {
        title: 'Little Princess Naming Ceremony',
        description:
          'Marigold petals, brass lamp glow, and royal traditional flute score synced to every blessing.',
        subcategory: 'Baby Naming Ceremony',
        thumbnail_url: '/uploads/seed/name-ceremony.png',
        video_url: '/uploads/seed/reel-name-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:38',
        views_label: '87K',
        is_showreel: 0,
        is_instagram_highlight: 1,
      },
      {
        title: 'Royal Cradle Entry & Invite Teaser',
        description:
          'Animated typography reveal paired with golden-hour family portraits for WhatsApp & Instagram invites.',
        subcategory: 'Cinematic Invitation Videos',
        thumbnail_url: '/uploads/seed/name-ceremony.png',
        video_url: '/uploads/seed/reel-name-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:25',
        views_label: '41K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'wedding-marriage',
    title: 'Wedding & Marriage',
    emoji: '💍',
    description:
      'Grand bridal entries, vibrant Haldi & Mehendi bursts, and twilight sparkler highlights edited with theatrical cinema emotion.',
    cover_image: '/uploads/seed/wedding-cinema.png',
    cover_video: '/uploads/seed/reel-wedding-1.mp4',
    subcategories: [
      'Wedding Highlights',
      'Bride Entry',
      'Groom Entry',
      'Haldi Ceremony',
      'Mehendi Ceremony',
      'Wedding Couple Reels',
      'Reception Highlights',
      'Pre-Wedding Cinematic',
    ],
    videos: [
      {
        title: 'Twilight Sparkler Varmala Highlight',
        description:
          'Signature cinematic wedding reel featuring slow-motion sparkler walk, emotional vows, and rich film halation.',
        subcategory: 'Wedding Highlights',
        thumbnail_url: '/uploads/seed/wedding-cinema.png',
        video_url: '/uploads/seed/reel-wedding-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:42',
        views_label: '410K',
        is_showreel: 1,
        is_instagram_highlight: 1,
      },
      {
        title: 'Royal Phoolon Ki Chadar Bride Entry',
        description:
          'Goosebump-inducing beat drop synced with veil reveal and warm golden skin-tone preservation.',
        subcategory: 'Bride Entry',
        thumbnail_url: '/uploads/seed/wedding-cinema.png',
        video_url: '/uploads/seed/reel-wedding-2.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:29',
        views_label: '325K',
        is_showreel: 0,
        is_instagram_highlight: 1,
      },
      {
        title: 'Sunlit Haldi Splash & Dance Reel',
        description:
          'High-energy CapCut whip-pan transitions capturing yellow marigold showers and joyful choreography.',
        subcategory: 'Haldi Ceremony',
        thumbnail_url: '/uploads/seed/engagement.png',
        video_url: '/uploads/seed/reel-wedding-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:27',
        views_label: '154K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'anniversary-celebration',
    title: 'Anniversary Celebration',
    emoji: '❤️',
    description:
      'Intimate candlelight surprises, milestone montages, and romantic story arcs tailored for anniversaries.',
    cover_image: '/uploads/seed/anniversary.png',
    cover_video: '/uploads/seed/reel-anniversary-1.mp4',
    subcategories: [
      '1st Anniversary',
      'Couple Memories',
      'Romantic Reels',
      'Surprise Celebrations',
      'Wedding Anniversary Highlights',
    ],
    videos: [
      {
        title: 'One Year of Forever — Rooftop Dusk',
        description:
          'Warm amber candlelight palette with nostalgic super-8 frame borders and acoustic ballad pacing.',
        subcategory: '1st Anniversary',
        thumbnail_url: '/uploads/seed/anniversary.png',
        video_url: '/uploads/seed/reel-anniversary-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:32',
        views_label: '128K',
        is_showreel: 1,
        is_instagram_highlight: 0,
      },
      {
        title: 'Midnight Surprise Toast & Memories',
        description:
          'Seamless throwback-to-present match cut blending wedding clips with first anniversary celebration.',
        subcategory: 'Surprise Celebrations',
        thumbnail_url: '/uploads/seed/anniversary.png',
        video_url: '/uploads/seed/reel-anniversary-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:24',
        views_label: '79K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'engagement-couple',
    title: 'Engagement & Couple',
    emoji: '🎉',
    description:
      'Dreamy ring-exchange slow-motion, electric couple chemistry, and Save-the-Date cinema edits.',
    cover_image: '/uploads/seed/engagement.png',
    cover_video: '/uploads/seed/reel-engagement-1.mp4',
    subcategories: [
      'Engagement Ceremony',
      'Ring Ceremony',
      'Couple Cinematic',
      'Romantic Video Edits',
      'Pre-Wedding Moments',
    ],
    videos: [
      {
        title: 'The Ring Exchange — Diamond Glow',
        description:
          'Macro ring close-ups with optical bokeh, gentle piano swells, and seamless silhouette transitions.',
        subcategory: 'Ring Ceremony',
        thumbnail_url: '/uploads/seed/engagement.png',
        video_url: '/uploads/seed/reel-engagement-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:28',
        views_label: '162K',
        is_showreel: 0,
        is_instagram_highlight: 1,
      },
      {
        title: 'Golden Hour Pre-Wedding Teaser',
        description:
          'Anamorphic widescreen crop inside 9:16 frame with custom poetic subtitle styling.',
        subcategory: 'Pre-Wedding Moments',
        thumbnail_url: '/uploads/seed/wedding-cinema.png',
        video_url: '/uploads/seed/reel-wedding-2.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:35',
        views_label: '95K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'birthday-personal-events',
    title: 'Birthday & Personal Events',
    emoji: '🎊',
    description:
      'High-energy rooftop parties, midnight champagne pops, and surprise celebrations cut to trending beats.',
    cover_image: '/uploads/seed/birthday-events.png',
    cover_video: '/uploads/seed/reel-party-1.mp4',
    subcategories: [
      'Adult Birthday',
      'Surprise Birthday',
      'Friends Birthday',
      'Family Celebrations',
      'Special Moments',
    ],
    videos: [
      {
        title: '25th Rooftop Champagne & Sparklers',
        description:
          'Electric violet & gold nightclub grade with dynamic flash frames and beat-locked speed ramps.',
        subcategory: 'Adult Birthday',
        thumbnail_url: '/uploads/seed/birthday-events.png',
        video_url: '/uploads/seed/reel-party-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:21',
        views_label: '138K',
        is_showreel: 0,
        is_instagram_highlight: 1,
      },
      {
        title: 'Midnight Squad Surprise Reaction',
        description:
          'Authentic reactions, bass-heavy transitions, and crisp low-light noise reduction.',
        subcategory: 'Surprise Birthday',
        thumbnail_url: '/uploads/seed/birthday-events.png',
        video_url: '/uploads/seed/reel-party-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:25',
        views_label: '64K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'family-lifestyle',
    title: 'Family & Lifestyle',
    emoji: '🏡',
    description:
      'Scenic roadtrips, festive Diwali & festival gatherings, and warm vacation stories edited like a travel documentary.',
    cover_image: '/uploads/seed/family-lifestyle.png',
    cover_video: '/uploads/seed/reel-family-1.mp4',
    subcategories: [
      'Family Reels',
      'Travel Memories',
      'Vacation Videos',
      'Festival Celebrations',
      'Traditional Functions',
    ],
    videos: [
      {
        title: 'Misty Peaks Family Roadtrip',
        description:
          'Warm Kodachrome-inspired color grade with drone-to-handheld whip transitions and ambient wind SFX.',
        subcategory: 'Travel Memories',
        thumbnail_url: '/uploads/seed/family-lifestyle.png',
        video_url: '/uploads/seed/reel-family-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:33',
        views_label: '119K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
      {
        title: 'Festival of Lights Home Celebration',
        description:
          'Rich warm highlights around diyas, traditional attire transitions, and family laughter.',
        subcategory: 'Festival Celebrations',
        thumbnail_url: '/uploads/seed/name-ceremony.png',
        video_url: '/uploads/seed/reel-name-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:26',
        views_label: '83K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'special-occasions',
    title: 'Special Occasions',
    emoji: '🎓',
    description:
      'Graduation stage triumphs, college farewell nostalgia, and milestone award highlights built to inspire.',
    cover_image: '/uploads/seed/special-occasions.png',
    cover_video: '/uploads/seed/reel-special-1.mp4',
    subcategories: [
      'Graduation',
      'School & College Events',
      'Farewell Videos',
      'Achievement Celebrations',
    ],
    videos: [
      {
        title: 'Convocation Stage & Cap Toss',
        description:
          'Triumphant orchestral swell with crisp confetti slow-motion and dramatic stage spotlight contrast.',
        subcategory: 'Graduation',
        thumbnail_url: '/uploads/seed/special-occasions.png',
        video_url: '/uploads/seed/reel-special-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:27',
        views_label: '104K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
      {
        title: 'Class of 2026 Farewell Memories',
        description:
          'Nostalgic film-burn transitions and campus montage timed to heartfelt farewell audio.',
        subcategory: 'Farewell Videos',
        thumbnail_url: '/uploads/seed/special-occasions.png',
        video_url: '/uploads/seed/reel-special-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:36',
        views_label: '76K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
  {
    slug: 'instagram-trending-reels',
    title: 'Instagram Trending Reels',
    emoji: '🎬',
    description:
      'Algorithm-ready CapCut velocity edits, viral audio match-cuts, and ultra-smooth 60fps optical flow transitions.',
    cover_image: '/uploads/seed/trending-reels.png',
    cover_video: '/uploads/seed/reel-trending-1.mp4',
    subcategories: [
      'Trending Audio Reels',
      'Cinematic Transitions',
      'Slow Motion Edits',
      'Beat Sync Editing',
      'Viral Reel Styles',
      'CapCut Trending Templates',
    ],
    videos: [
      {
        title: 'Neon Velocity — CapCut Speed Ramp',
        description:
          'Frame-accurate beat sync with RSMB-style motion blur, chromatic flash hits, and electric purple grade.',
        subcategory: 'Beat Sync Editing',
        thumbnail_url: '/uploads/seed/trending-reels.png',
        video_url: '/uploads/seed/reel-trending-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:16',
        views_label: '890K',
        is_showreel: 1,
        is_instagram_highlight: 1,
      },
      {
        title: 'Seamless Outfit & Location Morph',
        description:
          'Precision mask & whip-pan transition built on trending Instagram audio for maximum replay value.',
        subcategory: 'Cinematic Transitions',
        thumbnail_url: '/uploads/seed/car-delivery.png',
        video_url: '/uploads/seed/reel-car-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:18',
        views_label: '540K',
        is_showreel: 1,
        is_instagram_highlight: 1,
      },
      {
        title: 'Optical Flow 240fps Dream Slow-Mo',
        description:
          'Buttery smooth slow motion extracted from standard mobile footage with custom CapCut curve timing.',
        subcategory: 'Slow Motion Edits',
        thumbnail_url: '/uploads/seed/birthday-events.png',
        video_url: '/uploads/seed/reel-party-1.mp4',
        instagram_url: 'https://instagram.com/Videowala_Pavanya',
        duration: '0:20',
        views_label: '310K',
        is_showreel: 0,
        is_instagram_highlight: 0,
      },
    ],
  },
];

const SERVICES_SEED = [
  {
    title: 'Instagram Reels Editing',
    icon: 'Film',
    description:
      'High-retention 9:16 vertical reels with scroll-stopping hooks, kinetic captions, and beat-locked pacing engineered for Instagram reach.',
    turnaround: '24 hrs',
    starting_price: '₹999 / Reel',
  },
  {
    title: 'Wedding Video Editing',
    icon: 'Heart',
    description:
      'Theatrical bride/groom entries, Haldi/Mehendi highlights, and full wedding teaser films with custom cinema LUTs and emotional soundtracks.',
    turnaround: '48–72 hrs',
    starting_price: '₹2,999',
  },
  {
    title: 'Birthday Video Editing',
    icon: 'Cake',
    description:
      'Heartfelt 1st birthday fairytales, cake-cutting slow-motion highlights, and energetic rooftop birthday party recaps.',
    turnaround: '24–48 hrs',
    starting_price: '₹1,499',
  },
  {
    title: 'Car Delivery Reels',
    icon: 'Car',
    description:
      'Signature silk-reveal transitions, bass-synced exhaust risers, and dark luxury showroom color grading for cars & superbikes.',
    turnaround: '24 hrs',
    starting_price: '₹1,299',
  },
  {
    title: 'Cinematic Video Editing',
    icon: 'Clapperboard',
    description:
      'Anamorphic framing, optical-flow slow motion, film grain halation, and multi-layer atmospheric SFX for movie-grade storytelling.',
    turnaround: '48 hrs',
    starting_price: '₹1,999',
  },
  {
    title: 'CapCut Trending Edits',
    icon: 'Zap',
    description:
      'Viral velocity curves, speed-ramped whip transitions, and custom-tuned CapCut Pro effects synced to trending audio.',
    turnaround: '12–24 hrs',
    starting_price: '₹899',
  },
  {
    title: 'Couple & Anniversary Videos',
    icon: 'Sparkles',
    description:
      'Romantic engagement reels, Save-the-Date teasers, and milestone anniversary films with timeless warm color palettes.',
    turnaround: '24–48 hrs',
    starting_price: '₹1,799',
  },
  {
    title: 'Event Highlight Videos',
    icon: 'Calendar',
    description:
      'Naming ceremonies, graduations, family reunions, and festival celebrations distilled into crisp, emotional highlight reels.',
    turnaround: '48 hrs',
    starting_price: '₹1,999',
  },
  {
    title: 'Social Media Content Editing',
    icon: 'Share2',
    description:
      'Monthly retainer packages for creators, dealerships, and lifestyle brands needing consistent, cohesive Instagram Reels.',
    turnaround: 'Priority Queue',
    starting_price: 'Monthly Plans',
  },
];

const TESTIMONIALS_SEED = [
  {
    client_name: 'Rohan Malhotra',
    client_role: 'Luxury Car Owner • Mumbai',
    avatar_url: '/uploads/seed/car-delivery.png',
    rating: 5,
    review:
      'Sent raw iPhone clips of my new SUV delivery at night and got back a reel that looked like a commercial shoot. Crossed 200K views in 48 hours!',
    event_type: 'Car Delivery Reel',
  },
  {
    client_name: 'Ananya & Siddharth',
    client_role: 'Newlyweds • Hyderabad',
    avatar_url: '/uploads/seed/wedding-cinema.png',
    rating: 5,
    review:
      'Every single beat in our Varmala and Haldi reel gave us chills. The color grading and emotional pacing made everyone in our family tear up.',
    event_type: 'Wedding Highlights',
  },
  {
    client_name: 'Meera Nair',
    client_role: 'Mother • Bengaluru',
    avatar_url: '/uploads/seed/kids-birthday.png',
    rating: 5,
    review:
      'Our son’s first birthday and naming ceremony reels are treasures we rewatch every week. So effortless to collaborate over WhatsApp!',
    event_type: 'Kids Birthday & Name Ceremony',
  },
  {
    client_name: 'Kabir Verma',
    client_role: 'Lifestyle Creator • Delhi',
    avatar_url: '/uploads/seed/trending-reels.png',
    rating: 5,
    review:
      'His CapCut velocity curves and sound design completely elevated my Instagram grid. Turnaround is insanely fast without losing polish.',
    event_type: 'Instagram Trending Reels',
  },
];

function seedMediaAssetsIndex() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM media_assets').get().count;
  if (count > 0) return;

  for (const folder of ['seed', 'videos', 'thumbnails', 'avatars']) {
    const dir = path.join(UPLOADS_DIR, folder);
    if (!fs.existsSync(dir)) continue;
    for (const filename of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, filename);
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;
      const ext = path.extname(filename).toLowerCase();
      const mimeType =
        ext === '.mp4' || ext === '.mov' || ext === '.webm' || ext === '.m4v'
          ? `video/${ext.slice(1)}`
          : `image/${ext.slice(1) || 'png'}`;
      spRegisterMediaAsset({
        folder,
        filename,
        url: `/uploads/${folder}/${filename}`,
        mime_type: mimeType,
        size_bytes: stat.size,
      });
    }
  }
}

export function seedDatabase() {
  db.exec('BEGIN IMMEDIATE;');
  try {
    // 1. Seed system_config defaults (without overwriting user edits)
    const { map: existingConfig } = fnGetSystemConfigMap();
    for (const item of SYSTEM_CONFIG_DEFAULTS) {
      if (existingConfig[item.key] === undefined) {
        fnSetSystemConfig(item.key, item.value, item.description);
      }
    }

    // 2. Seed Admin User if none exists
    const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count;
    if (adminCount === 0) {
      const defaultUser = (process.env.ADMIN_USERNAME || 'Videowala_pavanya').trim();
      const defaultPass = process.env.ADMIN_PASSWORD || 'PAVAN007';
      db.prepare(
        'INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)'
      ).run(defaultUser, hashPassword(defaultPass), new Date().toISOString());
    }

    // 3. Seed missing settings keys (CMS fields)
    const existingSettings = fnGetSettingsMap();
    for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
      if (existingSettings[key] === undefined) {
        fnSetSetting(key, val);
      }
    }

    // 4. Seed Albums & Videos if empty
    const albumCount = db.prepare('SELECT COUNT(*) AS count FROM albums').get().count;
    if (albumCount === 0) {
      const insertAlbum = db.prepare(`
        INSERT INTO albums (slug, title, emoji, description, cover_image, cover_video, subcategories, sort_order, is_featured, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
      `);
      const insertVideo = db.prepare(`
        INSERT INTO videos (album_id, title, description, subcategory, thumbnail_url, video_url, instagram_url, duration, views_label, is_showreel, is_instagram_highlight, sort_order, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const now = new Date().toISOString();
      ALBUMS_SEED.forEach((album, idx) => {
        const info = insertAlbum.run(
          album.slug,
          album.title,
          album.emoji,
          album.description,
          album.cover_image,
          album.cover_video,
          JSON.stringify(album.subcategories),
          idx + 1,
          now
        );
        const albumId = Number(info.lastInsertRowid);
        album.videos.forEach((vid, vIdx) => {
          insertVideo.run(
            albumId,
            vid.title,
            vid.description,
            vid.subcategory,
            vid.thumbnail_url,
            vid.video_url,
            vid.instagram_url,
            vid.duration,
            vid.views_label,
            vid.is_showreel,
            vid.is_instagram_highlight,
            vIdx + 1,
            now
          );
        });
      });
    }

    // 5. Seed Services if empty
    const serviceCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
    if (serviceCount === 0) {
      const insertService = db.prepare(`
        INSERT INTO services (title, icon, description, turnaround, starting_price, sort_order)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      SERVICES_SEED.forEach((s, idx) => {
        insertService.run(s.title, s.icon, s.description, s.turnaround, s.starting_price, idx + 1);
      });
    }

    // 6. Seed Testimonials if empty
    const testCount = db.prepare('SELECT COUNT(*) AS count FROM testimonials').get().count;
    if (testCount === 0) {
      const insertTestimonial = db.prepare(`
        INSERT INTO testimonials (client_name, client_role, avatar_url, rating, review, event_type, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const now = new Date().toISOString();
      TESTIMONIALS_SEED.forEach((t) => {
        insertTestimonial.run(t.client_name, t.client_role, t.avatar_url, t.rating, t.review, t.event_type, now);
      });
    }

    // 7. Index existing media files into media_assets if empty
    seedMediaAssetsIndex();

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}
