import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY yapılandırılmamış. Lütfen Ayarlar > Secrets panelini kontrol edin.');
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

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/generate-lesson-pack', async (req, res) => {
  try {
    const {
      grade = '5. Sınıf',
      subject = 'Fen Bilimleri',
      weekLabel = '12. Hafta',
      annualUnit = 'Ünite',
      dailyTopic = '',
      objective = '',
      classSize = 24,
      maxDuration = 40,
    } = req.body ?? {};

    if (!dailyTopic || typeof dailyTopic !== 'string' || dailyTopic.trim().length < 2) {
      res.status(400).json({ error: 'Lütfen geçerli bir günlük ders konusu girin.' });
      return;
    }

    const safeClassSize = Math.min(Math.max(Number(classSize) || 24, 5), 60);
    const safeMaxDuration = Math.min(Math.max(Number(maxDuration) || 40, 10), 40);

    const ai = getGeminiClient();

    const promptText = `Türkçe dilinde, MEB müfredatına ve öğretmen pratiğine tam uyumlu bir ders oyun ve etkinlik paketi hazırla.
Sınıf Düzeyi: ${grade}
Ders: ${subject}
Yıllık Plan Haftası: ${weekLabel}
Yıllık Plan Ünitesi: ${annualUnit}
Günlük Konu: ${dailyTopic}
Kazanım: ${objective || dailyTopic}
Sınıf Mevcudu: ${safeClassSize} öğrenci
Maksimum Süre Sınırı: ${safeMaxDuration} dakika (KESİNLİKLE 1 ders saatini yani ${safeMaxDuration} dakikayı aşmasın!)

Kurallar:
1. 2 adet eğlenceli, uygulanabilir sınıf içi oyun/etkinlik öner. En az biri az malzemeli veya sıfır hazırlıklı olsun. Her oyunun süresi ${safeMaxDuration} dakikadan küçük veya eşit olsun ve ${safeClassSize} kişilik sınıf mevcuduna uygun grup/düzen önerisi içersin.
2. Her oyun için gerekli malzemeleri sınıf mevcuduna (${safeClassSize} kişi) göre adet belirterek listele (malzeme gerekmiyorsa "Ekstra malzeme gerekmez, sadece tahta/tebeşir" yaz).
3. Aynı ders konusuna uygun 4 adet çoktan seçmeli/hazır sınıf sorusu üret (açıklamasıyla birlikte).
4. Aynı ders konusuna uygun 3 adet eğlenceli, zihin açıcı Türkçe bilmece üret (ipucu ve cevabıyla birlikte).
5. Öğrencilerin ders koduyla katılıp evde/dersten sonra tekrar edebileceği 1 adet ödev/tekrar etkinliği öner.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction:
          'Sen deneyimli, yaratıcı bir Türk sınıf ve branş öğretmenisin. Tüm yanıtların akıcı, hatasız Türkçe olmalı. Oyun süreleri asla 40 dakikayı (1 ders saati) geçmemeli.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            games: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    description: 'hareketli | takim | bilgi | yaratici',
                  },
                  summary: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                  minStudents: { type: Type.INTEGER },
                  maxStudents: { type: Type.INTEGER },
                  seatingFormat: { type: Type.STRING },
                  zeroPrep: { type: Type.BOOLEAN },
                  steps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  materials: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        item: { type: Type.STRING },
                        quantityNote: { type: Type.STRING },
                      },
                      required: ['item', 'quantityNote'],
                    },
                  },
                  teacherTip: { type: Type.STRING },
                },
                required: [
                  'title',
                  'category',
                  'summary',
                  'durationMinutes',
                  'minStudents',
                  'maxStudents',
                  'seatingFormat',
                  'zeroPrep',
                  'steps',
                  'materials',
                  'teacherTip',
                ],
              },
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctAnswer', 'explanation', 'difficulty'],
              },
            },
            riddles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  riddle: { type: Type.STRING },
                  hint: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
                required: ['riddle', 'hint', 'answer'],
              },
            },
            homeworkSuggestion: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                instructions: { type: Type.STRING },
                durationMinutes: { type: Type.INTEGER },
              },
              required: ['title', 'instructions', 'durationMinutes'],
            },
          },
          required: ['games', 'questions', 'riddles', 'homeworkSuggestion'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    // Clamp durations to never exceed 40 minutes
    if (Array.isArray(parsed.games)) {
      parsed.games = parsed.games.map((g: Record<string, unknown>) => ({
        ...g,
        durationMinutes: Math.min(Math.max(Number(g.durationMinutes) || 20, 5), 40),
      }));
    }

    res.json(parsed);
  } catch (error) {
    console.error('Gemini lesson pack error:', error);
    const message =
      error instanceof Error ? error.message : 'Ders paketi oluşturulurken beklenmeyen bir hata oluştu.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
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
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DersAtölyesi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
