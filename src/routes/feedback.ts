import { Router } from 'express';
import { FeedbackController } from '../controllers/Feedback.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const feedbackController = new FeedbackController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', feedbackController.createFeedback);

export const feedbackRouter = router;
