import { Router } from 'express';
import { VisitorCardController } from '../controllers/VisitorCard.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const visitorCardController = new VisitorCardController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', visitorCardController.createVisitorCard);
router.get('/', visitorCardController.listVisitorCards);
router.get('/:id', visitorCardController.getVisitorCardById);

export const visitorCardsRouter = router;
