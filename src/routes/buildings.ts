import { Router } from 'express';
import { BuildingController } from '../controllers/Building.controller';
import { FloorController } from '../controllers/Floor.controller';
import { authenticate } from '../middleware/auth';
import { authorizeOwner } from '../middleware/auth';

const router = Router();
const buildingController = new BuildingController();
const floorController = new FloorController();

// All routes require authentication and OWNER role
router.use(authenticate);
router.use(authorizeOwner);

router.post('/', buildingController.createBuilding);
router.get('/', buildingController.getBuildings);

// Floors routes nested under buildings
router.get('/:id/floors', floorController.getFloorsByBuilding);

export const buildingsRouter = router;
