import { Router } from 'express';
import { BlueprintElementController } from '../controllers/BlueprintElement.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const blueprintElementController = new BlueprintElementController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', blueprintElementController.createBlueprintElement);
router.patch('/:id', blueprintElementController.updateBlueprintElement);

export const blueprintElementsRouter = router;
