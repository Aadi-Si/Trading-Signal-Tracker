import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { initDb } from './models/database.js';
import signalRoutes from './routes/signals.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Trading Signal API running.' });
});

app.use('/api/signals', signalRoutes);

// ─── Error handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Boot ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT ?? 5000;

initDb();
app.listen(PORT, () => {
  console.log(`[Server] Express running on http://localhost:${PORT}`);
});

export default app;
