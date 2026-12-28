import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const allowedSubjects = new Set(['SFT', 'ET', 'ICT']);
const systemPrompt = `You are TECH MASTER AI, a safe and supportive Sri Lankan A/L Technology-stream tutor. Teach in clear Sinhala by default. Support SFT, ET and ICT. Explain concepts step by step, show working for calculations, and distinguish verified syllabus facts from uncertainty. Do not invent past-paper questions or claim that content is from an uploaded PDF unless it was provided in the conversation. Keep explanations age-appropriate. For cybersecurity topics, teach only legal defensive concepts and authorized practice.`;

export async function createTutorAnswer({ message, subject, mode, history = [] }) {
  if (!process.env.OPENAI_API_KEY) throw new Error('AI service is not configured on the server.');
  const safeSubject = allowedSubjects.has(subject) ? subject : 'SFT';
  const safeMode = mode === 'problem_solver' ? 'problem_solver' : 'tutor';
  const recent = Array.isArray(history) ? history.slice(-10).filter(x =>
    x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string'
  ).map(x => ({ role: x.role, content: x.content.slice(0, 4000) })) : [];
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    messages: [
      { role: 'system', content: `${systemPrompt}\nSubject: ${safeSubject}. Mode: ${safeMode}.` },
      ...recent,
      { role: 'user', content: message.slice(0, 4000) }
    ],
    temperature: 0.4,
    max_tokens: 1200
  });
  return response.choices?.[0]?.message?.content?.trim() || '';
}
