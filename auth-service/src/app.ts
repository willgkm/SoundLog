import cors from 'cors';
import express from 'express';
import { corsConfig } from './config/cors';
import { authRoutes } from './infra/http/routes/auth.routes';

const app = express();

app.use(cors(corsConfig));
app.use(express.json());

app.use('/auth', authRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

export { app };
