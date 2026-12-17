import {
  spCreateInquiry,
  spGetAlbumBySlugOrId,
  spGetPortfolioBundle,
  spListAlbums,
} from '../database/procedures.js';

export function getHealth(_req, res) {
  res.json({ ok: true, timestamp: new Date().toISOString() });
}

export function getPortfolio(_req, res) {
  res.json(spGetPortfolioBundle());
}

export function getAlbums(_req, res) {
  res.json(spListAlbums());
}

export function getAlbumDetail(req, res) {
  const album = spGetAlbumBySlugOrId(req.params.slug);
  if (!album) {
    return res.status(404).json({ error: 'Album not found' });
  }
  res.json(album);
}

export function createInquiry(req, res) {
  const result = spCreateInquiry(req.body);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
}
