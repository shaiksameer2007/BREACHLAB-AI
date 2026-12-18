import { Router } from 'express';
import { GEMINI_MODEL, isGeminiConfigured } from '../config/env.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'breachlab-ai-backend',
    geminiConfigured: isGeminiConfigured(),
    model: GEMINI_MODEL,
    timestamp: new Date().toISOString(),
  });
});
