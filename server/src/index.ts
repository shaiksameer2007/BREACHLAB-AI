import express, { type NextFunction, type Request, type Response } from 'express';
import { SERVER_PORT, isGeminiConfigured } from './config/env.js';
import { aiRouter } from './routes/aiRoutes.js';
import { healthRouter } from './routes/healthRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.use(express.json({ limit: '100kb' }));

app.use('/api', healthRouter);
app.use('/api/ai', aiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }
  console.error('[Server] Unhandled error');
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(SERVER_PORT, '127.0.0.1', () => {
  console.log(
    `[BREACHLAB AI Backend] Listening on http://127.0.0.1:${SERVER_PORT} (geminiConfigured=${isGeminiConfigured()})`
  );
});
