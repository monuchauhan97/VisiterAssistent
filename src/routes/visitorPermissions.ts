import { Router } from 'express';
import { VisitorPermissionController } from '../controllers/VisitorPermission.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const visitorPermissionController = new VisitorPermissionController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', visitorPermissionController.createVisitorPermission);
router.get('/:visitorCardId', visitorPermissionController.getVisitorPermissionByCardId);
router.put('/:visitorCardId', visitorPermissionController.upsertVisitorPermission);

export const visitorPermissionsRouter = router;
