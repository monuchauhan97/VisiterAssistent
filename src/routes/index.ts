import { Router } from 'express';
import { healthCheckRouter } from './healthCheck';
import { authRouter } from './auth';
import { buildingsRouter } from './buildings';
import { floorsRouter } from './floors';
import { blueprintElementsRouter } from './blueprintElements';
import { visitorCardsRouter } from './visitorCards';
import { visitorPermissionsRouter } from './visitorPermissions';
import { visitSessionsRouter } from './visitSessions';
import { helpRequestsRouter } from './helpRequests';
import { feedbackRouter } from './feedback';
import { syncRouter } from './sync';

const router = Router();

router.use('/health', healthCheckRouter);
router.use('/auth', authRouter);
router.use('/buildings', buildingsRouter);
router.use('/floors', floorsRouter);
router.use('/blueprint-elements', blueprintElementsRouter);
router.use('/visitor-cards', visitorCardsRouter);
router.use('/visitor-permissions', visitorPermissionsRouter);
router.use('/visit-sessions', visitSessionsRouter);
router.use('/help-requests', helpRequestsRouter);
router.use('/feedback', feedbackRouter);
router.use('/sync', syncRouter);

export default router;
