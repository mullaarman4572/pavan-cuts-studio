import { Router } from 'express';
import {
  createAlbum,
  createService,
  createTestimonial,
  createVideo,
  deleteAlbum,
  deleteInquiry,
  deleteMediaAsset,
  deleteService,
  deleteTestimonial,
  deleteVideo,
  getStats,
  getSystemConfig,
  listAlbums,
  listInquiries,
  listMediaAssets,
  listVideos,
  updateAlbum,
  updateCredentials,
  updateInquiryStatus,
  updateService,
  updateSettings,
  updateSystemConfig,
  updateTestimonial,
  updateVideo,
  uploadMedia,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { dynamicUploadSingle } from '../middleware/upload.js';

const router = Router();

router.use(requireAdmin);

router.get('/stats', getStats);
router.post('/upload', dynamicUploadSingle('file'), uploadMedia);
router.get('/media', listMediaAssets);
router.delete('/media/:id', deleteMediaAsset);

router.get('/albums', listAlbums);
router.post('/albums', createAlbum);
router.put('/albums/:id', updateAlbum);
router.delete('/albums/:id', deleteAlbum);

router.get('/videos', listVideos);
router.post('/videos', createVideo);
router.put('/videos/:id', updateVideo);
router.delete('/videos/:id', deleteVideo);

router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

router.post('/testimonials', createTestimonial);
router.put('/testimonials/:id', updateTestimonial);
router.delete('/testimonials/:id', deleteTestimonial);

router.put('/settings', updateSettings);
router.get('/system-config', getSystemConfig);
router.put('/system-config', updateSystemConfig);

router.get('/inquiries', listInquiries);
router.patch('/inquiries/:id', updateInquiryStatus);
router.delete('/inquiries/:id', deleteInquiry);

router.post('/credentials', updateCredentials);
router.post('/change-password', updateCredentials);

export default router;
