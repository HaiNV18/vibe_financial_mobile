import { Router } from 'express';
import healthRoutes from './health.routes';
import marketRoutes from './market.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/', marketRoutes);

export default router;
