import { Router } from 'express';
import { create, listAll, getOne, remove, liveStatus } from '../controllers/signalController.js';

const router = Router();

router.post('/', create);           // POST   /api/signals
router.get('/', listAll);           // GET    /api/signals
router.get('/:id', getOne);         // GET    /api/signals/:id
router.delete('/:id', remove);      // DELETE /api/signals/:id
router.get('/:id/status', liveStatus); // GET /api/signals/:id/status

export default router;
