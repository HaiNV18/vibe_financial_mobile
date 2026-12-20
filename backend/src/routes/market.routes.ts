import { Router } from 'express';
import {
  handleClearCache,
  handleConvertFx,
  handleGetDashboard,
  handleGetFx,
  handleGetGold,
  handleGetStocks,
} from '../controllers/market.controller';

const router = Router();

router.get('/dashboard', handleGetDashboard);
router.get('/gold', handleGetGold);
router.get('/fx', handleGetFx);
router.get('/fx/convert', handleConvertFx);
router.get('/stocks', handleGetStocks);
router.post('/cache/clear', handleClearCache);

export default router;
