import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const ACCOUNTS_FILE = path.join(os.tmpdir(), 'skillpilot-accounts.json');

interface StoredUserRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  college: string;
  department: string;
  yearOfStudy: string;
  interests: string[];
  teachSkills: string[];
  learnSkills: string[];
  availability: string[];
  createdAt: string;
}

interface PublicUserPayload {
  id: string;
  fullName: string;
  email: string;
  college: string;
  department: string;
  yearOfStudy: string;
  interests: string[];
  teachSkills: string[];
  learnSkills: string[];
  availability: string[];
  createdAt: string;
  isDemo: false;
}

function loadAccounts(): StoredUserRecord[] {
  try {
    if (!fs.existsSync(ACCOUNTS_FILE)) return [];
    const raw = fs.readFileSync(ACCOUNTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredUserRecord[]): void {
  try {
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist accounts file:', err);
  }
}

function toPublicUser(u: StoredUserRecord): PublicUserPayload {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    college: u.college,
    department: u.department,
    yearOfStudy: u.yearOfStudy,
    interests: u.interests,
    teachSkills: u.teachSkills,
    learnSkills: u.learnSkills,
    availability: u.availability,
    createdAt: u.createdAt,
    isDemo: false,
  };
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) return null;
    return decoded.sub;
  } catch {
    return null;
  }
}

const rateBuckets = new Map<string, number[]>();

function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return false;
}

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeStringArray(input: unknown, maxItems = 20, maxLen = 80): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: isGeminiConfigured(),
    });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`auth:${clientIp}`, 30, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many authentication requests. Please wait a few minutes.' });
      return;
    }

    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const college = typeof body.college === 'string' ? body.college.trim() : '';
    const department = typeof body.department === 'string' ? body.department.trim() : '';
    const yearOfStudy = typeof body.yearOfStudy === 'string' ? body.yearOfStudy.trim() : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      res.status(400).json({
        error: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
      });
      return;
    }
    if (!college || !department || !yearOfStudy) {
      res.status(400).json({ error: 'College name, department, and year of study are required.' });
      return;
    }

    const accounts = loadAccounts();
    if (accounts.some((a) => a.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newAccount: StoredUserRecord = {
      id: `user-${crypto.randomUUID()}`,
      fullName,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      college: college.slice(0, 120),
      department: department.slice(0, 100),
      yearOfStudy: yearOfStudy.slice(0, 40),
      interests: sanitizeStringArray(body.interests),
      teachSkills: sanitizeStringArray(body.teachSkills),
      learnSkills: sanitizeStringArray(body.learnSkills),
      availability: sanitizeStringArray(body.availability, 10, 40),
      createdAt: new Date().toISOString(),
    };

    accounts.push(newAccount);
    saveAccounts(accounts);

    const token = signToken(newAccount.id);
    res.status(201).json({
      token,
      user: toPublicUser(newAccount),
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`auth:${clientIp}`, 30, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body ?? {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const accounts = loadAccounts();
    const account = accounts.find((a) => a.email === email);
    if (!account || !verifyPassword(password, account.passwordHash, account.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(account.id);
    res.json({
      token,
      user: toPublicUser(account),
    });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const userId = verifyToken(token);
    if (!userId) {
      res.status(401).json({ error: 'Session expired or invalid.' });
      return;
    }
    const accounts = loadAccounts();
    const account = accounts.find((a) => a.id === userId);
    if (!account) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user: toPublicUser(account) });
  });

  app.post('/api/ai/study-plan', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`ai:${clientIp}`, 25, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'AI request limit reached. Please wait a few minutes and try again.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini API is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate AI study plans.',
      });
      return;
    }

    const body = req.body ?? {};
    const subjects = sanitizeStringArray(body.subjects, 12, 80);
    const topics = typeof body.topics === 'string' ? body.topics.trim().slice(0, 1200) : '';
    const examDates = Array.isArray(body.examDates) ? body.examDates.slice(0, 12) : [];
    const dailyHours = Number(body.dailyHours);
    const preferredTime = typeof body.preferredTime === 'string' ? body.preferredTime.trim().slice(0, 40) : 'Evening';
    const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim().slice(0, 30) : 'Intermediate';
    const goals = typeof body.goals === 'string' ? body.goals.trim().slice(0, 600) : '';

    if (subjects.length === 0) {
      res.status(400).json({ error: 'Please provide at least one subject to build a study plan.' });
      return;
    }
    if (!Number.isFinite(dailyHours) || dailyHours < 0.5 || dailyHours > 16) {
      res.status(400).json({ error: 'Daily study hours must be between 0.5 and 16.' });
      return;
    }

    const examSummary = examDates
      .filter(
        (e: unknown): e is { subject: string; date: string } =>
          Boolean(e) &&
          typeof e === 'object' &&
          typeof (e as { subject?: unknown }).subject === 'string' &&
          typeof (e as { date?: unknown }).date === 'string'
      )
      .map((e: { subject: string; date: string }) => `${e.subject.slice(0, 60)}: ${e.date.slice(0, 30)}`)
      .join('; ');

    const prompt = [
      'Create a structured 7-day personalized college study plan using ONLY the student-provided data below.',
      'Do NOT invent exam dates that were not supplied. Break large subjects into actionable sub-topics, prioritize subjects with upcoming exams, include spaced-repetition revision sessions, and respect the daily available study hours.',
      `Subjects: ${subjects.join(', ')}`,
      topics ? `Topics to cover: ${topics}` : 'Topics to cover: Break down foundational to advanced syllabus modules per subject.',
      examSummary ? `Provided Exam Dates: ${examSummary}` : 'Provided Exam Dates: None specified (balance evenly across subjects).',
      `Daily Available Hours: ${dailyHours} hours/day`,
      `Preferred Study Window: ${preferredTime}`,
      `Difficulty Level: ${difficulty}`,
      goals ? `Learning Goals: ${goals}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an expert academic study planner for university students. Return accurate, practical, structured JSON strictly conforming to the schema. Keep descriptions concise and concrete.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weeklySummary: {
                type: Type.STRING,
                description: 'Concise 2-sentence overview of the weekly strategy.',
              },
              examPriorities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Ordered priority list based on user-supplied exam dates or difficulty.',
              },
              pendingTopics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Key topics to review or watch closely.',
              },
              revisionSchedule: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Spaced-repetition revision recommendations for the week.',
              },
              sessions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: {
                      type: Type.STRING,
                      description: 'Day of week: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, or Sunday.',
                    },
                    subject: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    durationMinutes: { type: Type.INTEGER },
                    timeSlot: { type: Type.STRING },
                    priority: {
                      type: Type.STRING,
                      description: 'High, Medium, or Normal',
                    },
                    sessionType: {
                      type: Type.STRING,
                      description: 'Deep Study, Practice, or Revision',
                    },
                    notes: { type: Type.STRING },
                  },
                  required: [
                    'day',
                    'subject',
                    'topic',
                    'durationMinutes',
                    'timeSlot',
                    'priority',
                    'sessionType',
                    'notes',
                  ],
                },
              },
            },
            required: [
              'weeklySummary',
              'examPriorities',
              'pendingTopics',
              'revisionSchedule',
              'sessions',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (
        !parsed ||
        typeof parsed.weeklySummary !== 'string' ||
        !Array.isArray(parsed.sessions) ||
        parsed.sessions.length === 0
      ) {
        res.status(502).json({ error: 'Received malformed study plan structure from AI. Please retry.' });
        return;
      }

      res.json({ plan: parsed });
    } catch (err: unknown) {
      console.error('Gemini study-plan error:', err);
      const message = err instanceof Error ? err.message : 'Failed to generate study plan.';
      const status = message.includes('429') ? 429 : 502;
      res.status(status).json({
        error: message,
      });
    }
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`ai:${clientIp}`, 25, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'AI request limit reached. Please wait a few minutes and try again.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'GEMINI_NOT_CONFIGURED',
        error: 'Gemini API is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to use the AI Learning Assistant.',
      });
      return;
    }

    const body = req.body ?? {};
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const mode = typeof body.mode === 'string' ? body.mode : 'tutor';
    const studyMaterial =
      typeof body.studyMaterial === 'string' ? body.studyMaterial.trim().slice(0, 6000) : '';

    const validMessages = rawMessages
      .filter(
        (m: unknown): m is { role: 'user' | 'assistant'; content: string } =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as { role?: string }).role === 'user' || (m as { role?: string }).role === 'assistant') &&
          typeof (m as { content?: string }).content === 'string' &&
          (m as { content: string }).content.trim().length > 0
      )
      .slice(-14);

    if (validMessages.length === 0) {
      res.status(400).json({ error: 'Please enter a message or question for the AI tutor.' });
      return;
    }

    const modeInstructions: Record<string, string> = {
      tutor: 'Act as a friendly, patient college academic tutor. Give clear step-by-step explanations with concrete engineering or academic examples.',
      explain: 'Break down the concept into simple intuitive language first, then build up to formal definitions and a worked example.',
      notes: 'Generate structured, concise revision notes with key definitions, formulas, and common exam pitfalls.',
      mcq: 'Create 4 well-crafted multiple-choice practice questions (A-D) with an answer key and brief explanations at the bottom.',
      exercises: 'Generate 3 progressive practice exercises (Beginner, Intermediate, Applied) with hints.',
      summarize: 'Summarize the provided study material clearly, highlighting core takeaways, key terms, and formulas.',
    };

    const systemInstruction = [
      'You are SkillPilot AI Academic Assistant, a helpful university tutor.',
      modeInstructions[mode] ?? modeInstructions.tutor,
      'Do not fabricate factual citations, theorems, or statistics. If something is uncertain or requires syllabus-specific confirmation, remind the student to verify important academic details against their textbook or course notes.',
    ].join(' ');

    const transcript = validMessages
      .map(
        (m: { role: 'user' | 'assistant'; content: string }) =>
          `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content.slice(0, 2000)}`
      )
      .join('\n\n');

    const fullPrompt = studyMaterial
      ? `Reference Study Material:\n"""\n${studyMaterial}\n"""\n\nConversation:\n${transcript}`
      : transcript;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction,
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Gemini returned an empty reply. Please try rephrasing.' });
        return;
      }
      res.json({ reply });
    } catch (err: unknown) {
      console.error('Gemini chat error:', err);
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      const status = message.includes('429') ? 429 : 502;
      res.status(status).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillPilot AI server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
