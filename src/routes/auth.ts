import { Router } from 'express';
import { AuthController } from '../controllers/Auth.controller';

const router = Router();
const authController = new AuthController();

router.post('/signup', authController.signup);
router.post('/login', authController.login);

export const authRouter = router;
