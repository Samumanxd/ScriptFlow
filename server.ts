import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { type GeneratedScript, type ScriptGenerationRequest } from './src/types/script.ts';
import { countSpokenWords } from './src/utils/scriptStats.ts';
import {
  buildSystemInstruction,
  buildUserPrompt,
  scriptResponseSchema,
} from './server/promptBuilder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/scripts/generate', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<ScriptGenerationRequest>;

      if (!body.topic || typeof body.topic !== 'string' || body.topic.trim().length < 3) {
        res.status(400).json({
          error: 'Por favor escribe un tema de al menos 3 caracteres para generar tu guión.',
        });
        return;
      }

      if (!body.platform || !body.duration || !body.format) {
        res.status(400).json({
          error: 'Faltan parámetros requeridos (red social, duración o formato).',
        });
        return;
      }

      const payload: ScriptGenerationRequest = {
        topic: body.topic.trim(),
        platform: body.platform,
        duration: body.duration,
        format: body.format,
        tone: body.tone ?? null,
        variationIndex: typeof body.variationIndex === 'number' ? body.variationIndex : 0,
      };

      const { prompt, seed } = buildUserPrompt(payload);
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: buildSystemInstruction(),
          responseMimeType: 'application/json',
          responseSchema: scriptResponseSchema,
          ...(seed !== undefined ? { seed } : {}),
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El modelo devolvió una respuesta vacía. Intenta regenerar el guión.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as GeneratedScript;
      const realWords = countSpokenWords(parsed);
      if (realWords > 0 && parsed.technicalSummary) {
        parsed.technicalSummary.estimatedWords = realWords;
      }

      res.json({ script: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Error generating script:', message);

      if (message === 'MISSING_API_KEY') {
        res.status(500).json({
          error: 'No se encontró una clave válida de Gemini en el servidor. Configura GEMINI_API_KEY en Settings > Secrets.',
        });
        return;
      }

      if (message === 'INVALID_PARAMETERS') {
        res.status(400).json({
          error: 'Los parámetros seleccionados no son válidos.',
        });
        return;
      }

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error: 'La clave de Gemini API no es válida o no tiene permisos. Verifica GEMINI_API_KEY en Settings > Secrets.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Se alcanzó el límite temporal de solicitudes de la API. Espera unos segundos e intenta de nuevo.',
        });
        return;
      }

      if (message.includes('NOT_FOUND') || message.includes('404')) {
        res.status(404).json({
          error: 'El modelo de Gemini configurado no está disponible actualmente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Ocurrió un error al conectar con Gemini para redactar el guión. Por favor intenta de nuevo.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScriptFlow server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ScriptFlow server:', err);
  process.exit(1);
});
