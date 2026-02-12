import { Router } from 'express';
import { FloorController } from '../controllers/Floor.controller';
import { BlueprintElementController } from '../controllers/BlueprintElement.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const floorController = new FloorController();
const blueprintElementController = new BlueprintElementController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', floorController.createFloor);

// Blueprint elements routes nested under floors
router.get('/:id/blueprint', blueprintElementController.getBlueprintElementsByFloor);

export const floorsRouter = router;
