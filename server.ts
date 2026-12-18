import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_ASPECT_RATIOS = new Set(['1:1', '4:3', '16:9', '3:4']);

const imageBetaAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    timeout: 300_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/studio/generate-layers', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(400).json({
          error: 'A paid Gemini API key is required in Settings > Secrets to generate new AI SVG layers with Nano Banana 3.',
        });
        return;
      }

      const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const rawAspect = typeof req.body?.aspectRatio === 'string' ? req.body.aspectRatio.trim() : '4:3';

      if (rawPrompt.length < 5 || rawPrompt.length > 500) {
        res.status(400).json({ error: 'Prompt must be between 5 and 500 characters.' });
        return;
      }

      const aspectRatio = ALLOWED_ASPECT_RATIOS.has(rawAspect) ? rawAspect : '4:3';

      const interaction = await imageBetaAi.interactions.create({
        model: 'gemini-nano-banana-3',
        input: `Architectural luxury residential floor plan and elevation illustration for Atharv Buildcon Group: ${rawPrompt}. Organize into distinct semantic <g> layers (Structure, Rooms, Dimensions, Furniture, Labels) with clean vector lines and readable <text> labels.`,
        generation_config: {
          image_config: {
            task: 'svg_layering',
          },
          thinking_level: 'medium',
        },
        response_format: {
          type: 'image',
          aspect_ratio: aspectRatio,
        },
        store: false,
      });

      let svgContent = '';
      let previewPngDataUrl = '';

      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'image' && block.data) {
              if (block.mime_type === 'image/svg+xml') {
                svgContent = Buffer.from(block.data, 'base64').toString('utf-8');
              } else if (!previewPngDataUrl) {
                previewPngDataUrl = `data:${block.mime_type || 'image/png'};base64,${block.data}`;
              }
            }
          }
        }
      }

      if (!svgContent) {
        res.status(502).json({
          error: 'Nano Banana 3 did not return an editable SVG layer payload. Verify that a paid API key is active in Settings > Secrets.',
        });
        return;
      }

      res.json({
        svg: svgContent,
        previewDataUrl: previewPngDataUrl || null,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate editable SVG layers.';
      res.status(500).json({ error: message });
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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atharv Buildcon Group server running on port ${PORT}`);
  });
}

startServer();
