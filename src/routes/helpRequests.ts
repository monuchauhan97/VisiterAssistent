import { Router } from 'express';
import { HelpRequestController } from '../controllers/HelpRequest.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const helpRequestController = new HelpRequestController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', helpRequestController.createHelpRequest);

export const helpRequestsRouter = router;
