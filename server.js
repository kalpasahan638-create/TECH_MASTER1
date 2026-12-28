import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';
import { createTutorAnswer } from './ai.js';

const app = express();
const port = Number(process.env.PORT || 3000);
const origin = process.env.FRONTEND_ORIGIN;
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: origin ? origin.split(',').map(x => x.trim()) : false, methods: ['GET', 'POST'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnon = process.env.SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnon ? createClient(supabaseUrl, supabaseAnon, { auth: { persistSession: false } }) : null;

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'TECH MASTER AI API' }));

app.post('/api/ai/chat', async (req, res) => {
  try {
    // Require a real Supabase access token. The current uploaded HTML has demo-only
    // login, so this endpoint intentionally returns 401 until Supabase Auth is wired.
    if (!supabase) return res.status(503).json({ error: 'Authentication service is not configured.' });
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Please sign in to use the AI Tutor.' });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) return res.status(401).json({ error: 'Your session is invalid or expired. Please sign in again.' });

    const { message, subject, mode, history } = req.body || {};
    if (typeof message !== 'string' || !message.trim() || message.length > 4000) {
      return res.status(400).json({ error: 'Enter a question of up to 4,000 characters.' });
    }
    const answer = await createTutorAnswer({ message: message.trim(), subject, mode, history });
    return res.json({ answer });
  } catch (error) {
    console.error('AI request failed:', error?.message || 'Unknown error');
    return res.status(502).json({ error: 'AI සේවාවට තාවකාලිකව සම්බන්ධ විය නොහැක. පසුව නැවත උත්සාහ කරන්න.' });
  }
});

app.listen(port, () => console.log(`TECH MASTER AI API listening on ${port}`));
