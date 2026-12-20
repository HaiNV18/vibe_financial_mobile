import { Router, Request, Response } from 'express';
import { marketCache } from '../services/cache.service';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'vn-finance-backend',
    uptimeSeconds: Math.round(process.uptime()),
    cache: marketCache.stats(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
