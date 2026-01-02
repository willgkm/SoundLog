import { Router } from 'express';
import { AuthService } from '../../../application/services/AuthService';
import { TokenService } from '../../../application/services/TokenService';
import { UserRepository } from '../../repositories/UserRepository';
import { AuthController } from '../controllers/AuthController';

const router = Router();

const userRepository = new UserRepository();
const tokenService = new TokenService();
const authService = new AuthService(userRepository, tokenService);
const authController = new AuthController(authService, tokenService);

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authController.me);

export const authRoutes = router;
