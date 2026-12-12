const BASE = 'http://localhost:5055';

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function run() {
  console.log('1. Checking /api/health...');
  const health = await fetch(`${BASE}/api/health`).then((r) => r.json());
  assert(health.ok === true, 'health.ok should be true');

  console.log('2. Checking /api/portfolio & all media URLs...');
  const portfolio = await fetch(`${BASE}/api/portfolio`).then((r) => r.json());
  assert(portfolio.albums.length === 10, `Expected 10 albums, got ${portfolio.albums.length}`);
  assert(portfolio.services.length === 9, `Expected 9 services, got ${portfolio.services.length}`);
  assert(portfolio.testimonials.length >= 4, 'Expected at least 4 testimonials');
  assert(portfolio.videos.length >= 20, `Expected >=20 videos, got ${portfolio.videos.length}`);

  const mediaUrls = new Set();
  const s = portfolio.settings;
  [
    s.editor_avatar,
    s.hero_video_url,
    s.hero_poster_url,
    s.before_after_raw_video,
    s.before_after_graded_video,
    s.before_after_raw_image,
    s.before_after_graded_image,
  ].forEach((u) => u && mediaUrls.add(u));

  portfolio.albums.forEach((a) => {
    if (a.cover_image) mediaUrls.add(a.cover_image);
    if (a.cover_video) mediaUrls.add(a.cover_video);
  });
  portfolio.videos.forEach((v) => {
    if (v.thumbnail_url) mediaUrls.add(v.thumbnail_url);
    if (v.video_url) mediaUrls.add(v.video_url);
  });

  for (const rel of mediaUrls) {
    const res = await fetch(`${BASE}${rel}`, { method: 'HEAD' });
    assert(res.ok, `Media URL ${rel} failed with status ${res.status}`);
  }
  console.log(`   -> Verified ${mediaUrls.size} unique local media assets (HTTP 200 OK).`);

  console.log('3. Checking SPA routes...');
  for (const route of ['/', '/albums/car-purchase-delivery', '/admin']) {
    const res = await fetch(`${BASE}${route}`);
    assert(res.ok, `Route ${route} failed with ${res.status}`);
  }

  console.log('4. Checking Admin auth protection...');
  const unauth = await fetch(`${BASE}/api/admin/stats`);
  assert(unauth.status === 401, `Expected 401 unauthenticated, got ${unauth.status}`);

  const badLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'wrong' }),
  });
  assert(badLogin.status === 401, 'Wrong password should return 401');

  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: process.env.ADMIN_PASSWORD || 'Cinema@2026' }),
  }).then((r) => r.json());
  assert(loginRes.authenticated && loginRes.token, 'Admin login failed');
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${loginRes.token}`,
  };

  console.log('5. Testing Album + Video CRUD lifecycle...');
  const createdAlbum = await fetch(`${BASE}/api/admin/albums`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: 'Test Drone Reels',
      emoji: '🚁',
      description: 'Automated verification album',
      subcategories: ['FPV Drone', 'Aerial'],
    }),
  }).then((r) => r.json());
  assert(createdAlbum.id > 0, 'Created album missing id');

  const createdVideo = await fetch(`${BASE}/api/admin/videos`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      album_id: createdAlbum.id,
      title: 'Test Aerial Shot',
      subcategory: 'FPV Drone',
      video_url: '/uploads/seed/reel-car-1.mp4',
      thumbnail_url: '/uploads/seed/car-delivery.png',
    }),
  }).then((r) => r.json());
  assert(createdVideo.id > 0, 'Created video missing id');

  const updatedVideo = await fetch(`${BASE}/api/admin/videos/${createdVideo.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ title: 'Test Aerial Shot Updated' }),
  }).then((r) => r.json());
  assert(updatedVideo.title === 'Test Aerial Shot Updated', 'Video update failed');

  await fetch(`${BASE}/api/admin/videos/${createdVideo.id}`, { method: 'DELETE', headers });
  await fetch(`${BASE}/api/admin/albums/${createdAlbum.id}`, { method: 'DELETE', headers });

  console.log('6. Testing Inquiry submission & admin cleanup...');
  const inq = await fetch(`${BASE}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: 'Verification Client',
      phone: '9876543210',
      service: 'Car Delivery Reels',
      event_date: '2026-12-20',
      message: 'Automated verification inquiry',
    }),
  }).then((r) => r.json());
  assert(inq.id > 0, 'Inquiry submission failed');
  await fetch(`${BASE}/api/admin/inquiries/${inq.id}`, { method: 'DELETE', headers });

  console.log('ALL API, MEDIA, AUTH & CRUD CHECKS PASSED!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
