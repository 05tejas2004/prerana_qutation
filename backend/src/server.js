import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import { router as healthRouter } from './routes/health.js';
import { router as aiRouter } from './routes/ai.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.use('/api/health', healthRouter);
app.use('/api/ai', aiRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal_error', message: err?.message || 'Unexpected error' });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Prerana backend listening on http://localhost:${port}`);
});

