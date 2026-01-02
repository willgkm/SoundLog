import express from 'express';
import cors from 'cors';
import routes from './infra/http/routes';

const app = express();

app.use(cors());

if (process.env.SKIP_EXPRESS_JSON === 'true') {
  app.use((_req, _res, next) => next());
} else {
  app.use(express.json());
}
app.use(routes);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof Error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }

  return res.status(500).json({ message: 'Internal server error' });
});

export { app };
