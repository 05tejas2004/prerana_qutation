import 'dotenv/config';
import { z } from 'zod';

// LiteLLM node package varies by version; keep integration isolated.
// We call the LiteLLM HTTP endpoint via fetch, so this stays stable.

const ChatRequestSchema = z.object({
  model: z.string().min(1),
  messages: z.array(z.object({ role: z.string(), content: z.string().nullable().optional() })).min(1),
  tools: z.array(z.any()).optional(),
  tool_choice: z.any().optional(),
  temperature: z.number().optional()
});

export async function llmChatCompletion({ model, messages, temperature }) {
  const provider = process.env.LITELLM_PROVIDER || 'openai';

  // LiteLLM local route patterns differ; using env to build URL.
  // Common default: LiteLLM gateway at http://localhost:4001.
  // If you want fully in-process without gateway, swap this to LiteLLM SDK once stable.
  const liteUrl = process.env.LITELLM_BASE_URL || 'http://localhost:4001';

  const body = ChatRequestSchema.parse({ model, messages, temperature });

  const res = await fetch(`${liteUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // LiteLLM gateways often accept provider keys via headers; we keep it simple.
      // If your gateway is configured, it can read provider credentials from env.
    },
    body: JSON.stringify({
      ...body,
      // provider/model routing is gateway-specific; we keep it explicit.
      provider
    })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`litellm_error: ${res.status} ${text}`);
  }

  return res.json();
}

