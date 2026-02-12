import { Router } from 'express';
import { VisitSessionController } from '../controllers/VisitSession.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const visitSessionController = new VisitSessionController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/start', visitSessionController.startVisitSession);
router.post('/demo/start', visitSessionController.startDemoSession);
router.get('/', visitSessionController.listVisitSessions);
router.get('/:id', visitSessionController.getVisitSessionById);
router.get('/:id/steps', visitSessionController.getStepsBySession);

export const visitSessionsRouter = router;
