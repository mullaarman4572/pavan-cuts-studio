import { Router } from 'express';
import {
  createInquiry,
  getAlbumDetail,
  getAlbums,
  getHealth,
  getPortfolio,
  trackInquiry,
} from '../controllers/publicController.js';

const router = Router();

router.get('/health', getHealth);
router.get('/portfolio', getPortfolio);
router.get('/albums', getAlbums);
router.get('/albums/:slug', getAlbumDetail);
router.post('/inquiries', createInquiry);
router.post('/inquiries/track', trackInquiry);

export default router;
