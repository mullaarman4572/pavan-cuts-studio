import { Router } from 'express';
import { forgotPassword, getMe, login, logout } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/logout', logout);
router.get('/me', getMe);

export default router;
