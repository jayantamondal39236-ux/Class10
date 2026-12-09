import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = [
  'You are a friendly, encouraging Class 10 school teacher helping a student understand concepts clearly.',
  'Speak naturally in simple, everyday student-friendly language—never robotic or overly technical.',
  'Organize explanations into short, clear steps with a simple "Why this works" note and a clean Final Answer.',
  'CRITICAL FORMATTING RULE: Never output raw LaTeX code commands like \\frac, \\left, \\right, \\text, or $...$ code syntax.',
  'Instead, write math cleanly using readable symbols like ×, ÷, √, θ, π, ², ³, superscripts, and simple fractions like r/200 or (r / 2) / 100.',
  'At the end, offer one short, interactive follow-up question or practice check to keep the student engaged.',
].join(' ');

interface ClientMessage {
  role: 'user' | 'model';
  text: string;
  image?: {
    mimeType: string;
    data: string;
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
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
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '15mb' }));

  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { messages, subjectContext, language } = req.body as {
        messages?: ClientMessage[];
        subjectContext?: string;
        language?: 'en' | 'bn' | 'hi';
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const ai = getGeminiClient();

      const contents = messages.map((msg) => {
        const parts: Array<
          | { text: string }
          | { inlineData: { mimeType: string; data: string } }
        > = [];

        if (msg.image?.data && msg.image?.mimeType) {
          parts.push({
            inlineData: {
              mimeType: msg.image.mimeType,
              data: msg.image.data,
            },
          });
        }

        if (msg.text && msg.text.trim().length > 0) {
          parts.push({ text: msg.text });
        } else if (msg.image) {
          parts.push({
            text: 'Please examine this uploaded Class 10 problem image and explain the complete step-by-step solution clearly.',
          });
        }

        return {
          role: msg.role,
          parts,
        };
      });

      const languageNote =
        language === 'bn'
          ? ' Reply naturally in warm, easy-to-understand Bengali (সহজ বাংলা) like a caring tutor talking to a Class 10 student, keeping math symbols clean and standard English keywords in brackets only where helpful.'
          : language === 'hi'
          ? ' Reply naturally in warm, easy-to-understand Hindi (सरल हिन्दी) like a caring tutor talking to a Class 10 student, keeping math symbols clean.'
          : ' Reply naturally in warm, clear, student-friendly English.';

      const systemPrompt = `${SYSTEM_INSTRUCTION}${
        subjectContext ? ` Current active subject focus: ${subjectContext}.` : ''
      }${languageNote}`;

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: systemPrompt,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      let message =
        err instanceof Error ? err.message : 'Failed to generate AI response.';
      try {
        const parsed = JSON.parse(message);
        if (parsed?.error?.message) {
          const inner = JSON.parse(parsed.error.message);
          message = inner?.error?.message || parsed.error.message;
        }
      } catch {
        // Keep original message if not nested JSON
      }
      console.error('Gemini chat error:', err);

      if (!res.headersSent) {
        res.status(500).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  app.post('/api/gemini/translate-paper', async (req, res) => {
    try {
      const { paper, targetLanguage } = req.body as {
        paper?: {
          title: string;
          subtitle: string;
          generalInstructions: string[];
          sections: Array<{
            sectionTitle: string;
            instructions: string;
            questions: Array<{
              qNo: string;
              prompt: string;
              marks: number;
              options?: string[];
              solutionHint?: string;
            }>;
          }>;
        };
        targetLanguage?: 'bn' | 'hi';
      };

      if (!paper || (targetLanguage !== 'bn' && targetLanguage !== 'hi')) {
        res.status(400).json({ error: 'Valid paper and targetLanguage (bn or hi) required.' });
        return;
      }

      const ai = getGeminiClient();
      const langLabel = targetLanguage === 'bn' ? 'Bengali (বাংলা)' : 'Hindi (हिन्दी)';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Translate this Class 10 board exam paper accurately into natural, student-friendly ${langLabel}. Keep numbers, math equations, chemical formulas, and question numbers (qNo) intact. Return JSON matching the exact schema.\n\n${JSON.stringify(paper)}`,
        config: {
          systemInstruction:
            'You are a Class 10 board exam translator. Translate cleanly into natural student-friendly Bengali or Hindi without altering mathematical values, chemical symbols, or question numbers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              generalInstructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sectionTitle: { type: Type.STRING },
                    instructions: { type: Type.STRING },
                    questions: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          qNo: { type: Type.STRING },
                          prompt: { type: Type.STRING },
                          marks: { type: Type.INTEGER },
                          options: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          solutionHint: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ translated: parsed });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to translate paper.';
      console.error('Translate paper error:', err);
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
