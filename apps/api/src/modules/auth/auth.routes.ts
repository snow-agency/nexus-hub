import { Router } from 'express';
import { register, login, getMe } from './auth.controller.js';
import { asyncHandler } from '../../middlewares/async-handler.js';
import { authLimiter } from '../../middlewares/rate-limit.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/register', authLimiter, asyncHandler(register));
router.post('/login', authLimiter, asyncHandler(login));
router.get('/me', authMiddleware, asyncHandler(getMe));

export default router;
