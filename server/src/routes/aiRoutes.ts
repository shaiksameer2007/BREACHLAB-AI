import { Router } from 'express';
import {
  analyzeIncidentWithGemini,
  GeminiNotConfiguredError,
  GeminiUpstreamError,
} from '../services/geminiService.js';
import { validateIncidentAnalysisRequest } from '../validation/incidentAnalysisValidator.js';

export const aiRouter = Router();

aiRouter.post('/incident-analysis', async (req, res) => {
  const validation = validateIncidentAnalysisRequest(req.body);
  if (!validation.ok) {
    res.status(400).json({
      error: 'Invalid incident analysis request payload.',
      details: validation.errors,
    });
    return;
  }

  try {
    const analysis = await analyzeIncidentWithGemini(validation.data);
    res.status(200).json({
      advisoryOnly: true,
      analysis,
    });
  } catch (err) {
    if (err instanceof GeminiNotConfiguredError) {
      res.status(503).json({
        error:
          'Gemini AI is not configured on the server. Add GEMINI_API_KEY to your server .env file and restart the backend.',
      });
      return;
    }

    if (err instanceof GeminiUpstreamError) {
      res.status(502).json({
        error: err.message,
      });
      return;
    }

    res.status(500).json({
      error: 'Unexpected server error while generating incident analysis.',
    });
  }
});
