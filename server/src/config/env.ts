import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const SERVER_PORT = (() => {
  const raw = Number(process.env.PORT);
  return Number.isInteger(raw) && raw > 0 && raw < 65536 ? raw : 3001;
})();

export function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'your_key_here') {
    return null;
  }
  return key;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}
