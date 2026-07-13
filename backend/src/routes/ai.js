import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';

import { db } from '../db/index.js';
import { llmChatCompletion } from '../llm/litellm.js';
import { validateNoOrphanToolMessages } from '../llm/toolCallValidator.js';

export const router = Router();

const SendSchema = z.object({
  sessionId: z.string().min(1).optional(),
  userMessage: z.string().min(1),
  language: z.string().min(2).max(5).optional(),
  messages: z.array(z.any()).optional()
});

const SYSTEM_PROMPT = `You are "Prerana AI", a smart business assistant for the Prerana One platform — a comprehensive business and entrepreneurship ecosystem.

Keep responses concise, friendly, and helpful. If the user wants to use a service, mention they can navigate to it. Respond in the user's language (English, Kannada, or Hindi).`;

function newId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function langLabel(code) {
  if (code === 'kn') return 'ಕನ್ನಡ';
  if (code === 'hi') return 'हिंदी';
  return 'English';
}

const SUGGESTED_QUESTIONS = [
  { text: "🏡 I want to buy a property", keywords: ["buy", "property", "land", "house", "plot", "apartment"], path: "/properties" },
  { text: "🏠 I want to sell my property", keywords: ["sell", "property", "land", "house"], path: "/sell-property" },
  { text: "🤝 I need a franchise", keywords: ["franchise", "brand", "business partner"], path: "/franchises" },
  { text: "🏢 Start my business", keywords: ["start", "business", "new business", "entrepreneur"], path: "/consultation" },
  { text: "📈 MSME Registration", keywords: ["msme", "udyam", "small business"], path: "/msme" },
  { text: "📄 GST Registration", keywords: ["gst", "tax"], path: "/registrations" },
  { text: "🌍 Import Export", keywords: ["import", "export", "iec", "trade", "shipping"], path: "/import-export" },
  { text: "📦 Raw Material Purchase", keywords: ["raw", "material", "supplier", "buy material"], path: "/marketplace" },
  { text: "📄 Resume Builder", keywords: ["resume", "cv", "ats"], path: "/resume-builder" },
  { text: "📅 Book Consultation", keywords: ["consult", "appointment", "meeting", "book"], path: "/consultation" },
  { text: "📞 Contact Support", keywords: ["contact", "support", "help", "phone", "email"], path: null },
  { text: "💳 Payment Help", keywords: ["payment", "pay", "invoice", "receipt"], path: "/dashboard" }
];

function findNavigation(text) {
  const lower = text.toLowerCase();
  for (const q of SUGGESTED_QUESTIONS) {
    if (q.path && q.keywords.some((k) => lower.includes(k))) return q;
  }
  return null;
}

router.post('/chat', async (req, res) => {
  const parsed = SendSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'bad_request', details: parsed.error.flatten() });
  }

  const { sessionId: incomingSessionId, userMessage, language, messages: clientMessages } = parsed.data;
  const sessionId = incomingSessionId || newId('sess');
  const languageCode = language || 'en';

  let history = Array.isArray(clientMessages) ? clientMessages : null;
  if (!history) {
    const persisted = await db('messages')
      .where({ session_id: sessionId })
      .orderBy('sequence', 'asc');
    history = persisted.map((m) => ({ role: m.role, content: m.content, metadata: m.metadata ? JSON.parse(m.metadata) : {} }));
  }

  const nav = findNavigation(userMessage);

  const openAiMessages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n\nUser language: ${langLabel(languageCode)}\nUser question: ${userMessage}` }
  ];

  for (const m of history) {
    if (m.role === 'user' || m.role === 'assistant' || m.role === 'tool') {
      const msg = { role: m.role, content: m.content || '' };
      if (m.role === 'assistant' && m.metadata?.tool_calls) msg.tool_calls = m.metadata.tool_calls;
      if (m.role === 'tool') {
        msg.tool_call_id = m.metadata?.tool_call_id;
        msg.name = m.metadata?.name;
      }
      openAiMessages.push(msg);
    }
  }

  openAiMessages.push({ role: 'user', content: userMessage });

  validateNoOrphanToolMessages(openAiMessages);

  const model = process.env.LITELLM_MODEL || 'gpt-4o-mini';
  const completion = await llmChatCompletion({ model, messages: openAiMessages, temperature: 0.2 });

  const assistant = completion?.choices?.[0]?.message;
  const assistantContent = assistant?.content || '';

  await db('chat_sessions')
    .insert({ id: sessionId, user_id: null, language_code: languageCode, title: '' })
    .catch(() => {});

  const lastSeqRow = await db('messages').where({ session_id: sessionId }).max('sequence as maxSeq').first();
  const lastSeq = lastSeqRow?.maxSeq ? Number(lastSeqRow.maxSeq) : 0;
  const nextSeq = lastSeq + 1;

  const userMsgId = newId('msg');
  const aiMsgId = newId('msg');

  await db('messages').insert({
    id: userMsgId,
    session_id: sessionId,
    role: 'user',
    content: userMessage,
    metadata: JSON.stringify({}),
    sequence: nextSeq
  });

  await db('messages').insert({
    id: aiMsgId,
    session_id: sessionId,
    role: 'assistant',
    content: assistantContent,
    metadata: JSON.stringify({ tool_calls: assistant?.tool_calls || [] }),
    sequence: nextSeq + 1
  });

  const payload = { sessionId, assistantMessage: assistantContent };
  if (nav?.path) payload.navigation = { label: nav.text.replace(/^[^\s]+\s/, ''), path: nav.path };

  return res.json(payload);
});

