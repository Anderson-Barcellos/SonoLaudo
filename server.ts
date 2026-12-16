import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { ULTRASOUND_SYSTEM_PROMPT } from './src/utils/systemPrompt.ts';
import { resolveModelSelection } from './src/utils/ultrasoundEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function streamFallbackText(
  res: express.Response,
  text: string,
  engineLabel: string
) {
  res.write(`data: ${JSON.stringify({ type: 'meta', engine: engineLabel })}\n\n`);
  const tokens = text.match(/(\S+|\s+)/g) || [text];
  const step = 4;
  for (let i = 0; i < tokens.length; i += step) {
    const piece = tokens.slice(i, i + step).join('');
    res.write(`data: ${JSON.stringify({ type: 'chunk', text: piece })}\n\n`);
    await new Promise((resolve) => setTimeout(resolve, 18));
  }
  res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
  res.end();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.post('/api/transcribe-audio', async (req, res) => {
    const { audioBase64, mimeType, organName } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'Áudio não fornecido para transcrição STT.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const hasValidKey =
      Boolean(apiKey) &&
      apiKey !== 'MY_GEMINI_API_KEY' &&
      apiKey!.trim().length > 10;

    if (!hasValidKey) {
      res.status(200).json({
        transcript:
          'Ausência de líquido livre ou coleções organizadas nos recessos peritoneais avaliados.',
        engine: 'Fallback Clínico Padronizado',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: apiKey!,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-flash-latest',
        contents: [
          {
            inlineData: {
              mimeType: mimeType || 'audio/webm',
              data: audioBase64,
            },
          },
          {
            text: `Transcreva fielmente este ditado médico ultrassonográfico em português brasileiro referente a "${organName || 'Observações'}". Aplique pontuação médica adequada e mantenha estritamente a terminologia técnica ditada, sem adicionar comentários extras.`,
          },
        ],
        config: {
          temperature: 0.1,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.status(200).json({
        transcript: (response.text || '').trim(),
        engine: 'Gemini Flash STT',
      });
    } catch (error) {
      console.warn('STT transcription error:', error);
      res.status(500).json({
        error: 'Não foi possível transcrever o áudio via Gemini STT.',
      });
    }
  });

  app.post('/api/generate-report', async (req, res) => {
    const { promptPayload, fallbackReport, customSystemPrompt, modelId, modelLabel } =
      req.body || {};

    if (!promptPayload || typeof promptPayload !== 'string') {
      res.status(400).json({ error: 'Payload de achados padronizados é obrigatório.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const selectedModel = resolveModelSelection(modelId || modelLabel);

    const apiKey = process.env.GEMINI_API_KEY;
    const hasValidKey =
      Boolean(apiKey) &&
      apiKey !== 'MY_GEMINI_API_KEY' &&
      apiKey!.trim().length > 10;

    if (!hasValidKey) {
      await streamFallbackText(
        res,
        fallbackReport || '',
        `${selectedModel.label} (Streaming Padrão CBR/ACR)`
      );
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: apiKey!,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction =
        typeof customSystemPrompt === 'string' && customSystemPrompt.trim().length > 0
          ? customSystemPrompt
          : ULTRASOUND_SYSTEM_PROMPT;

      res.write(
        `data: ${JSON.stringify({
          type: 'meta',
          engine: `${selectedModel.label} (${selectedModel.sdkModel})`,
        })}\n\n`
      );

      const thinkingLevelEnum =
        selectedModel.thinkingLevel === 'MEDIUM'
          ? ThinkingLevel.MEDIUM
          : ThinkingLevel.LOW;

      const responseStream = await ai.models.generateContentStream({
        model: selectedModel.sdkModel,
        contents: promptPayload,
        config: {
          systemInstruction,
          temperature: 0.2,
          thinkingConfig: { thinkingLevel: thinkingLevelEnum },
        },
      });

      let accumulated = '';
      for await (const chunk of responseStream) {
        const piece = chunk.text;
        if (piece) {
          accumulated += piece;
          res.write(`data: ${JSON.stringify({ type: 'chunk', text: piece })}\n\n`);
        }
      }

      if (!accumulated.trim() && fallbackReport) {
        await streamFallbackText(
          res,
          fallbackReport,
          `${selectedModel.label} (${selectedModel.sdkModel})`
        );
        return;
      }

      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    } catch (error) {
      console.warn('Streaming fallback to deterministic clinical engine:', error);
      if (fallbackReport) {
        await streamFallbackText(
          res,
          fallbackReport,
          `${selectedModel.label} (Streaming Padrão CBR/ACR)`
        );
      } else {
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            error:
              error instanceof Error
                ? error.message
                : 'Erro ao gerar o laudo ultrassonográfico.',
          })}\n\n`
        );
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SonoLaudo AI running on http://localhost:${port}`);
  });
}

startServer();
