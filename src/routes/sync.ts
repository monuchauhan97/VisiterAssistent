import { Router } from 'express';
import { SyncController } from '../controllers/Sync.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const syncController = new SyncController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/push', syncController.pushSync);
router.get('/pull', syncController.pullSync);

export const syncRouter = router;
