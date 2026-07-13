import { z } from 'zod';

const ToolCallSchema = z.object({
  id: z.string().min(1),
  type: z.string().optional().default('function'),
  function: z.object({
    name: z.string().min(1),
    arguments: z.string().optional().default('{}')
  })
});

// OpenAI spec helper:
// - assistant can include tool_calls
// - tool messages must reference a previous tool_call_id
// - we must never send orphan tool messages to the model.
export function validateNoOrphanToolMessages(messages) {
  const toolCallIds = new Set();

  for (const m of messages) {
    if (m && m.role === 'assistant' && Array.isArray(m.tool_calls)) {
      for (const tc of m.tool_calls) {
        const parsed = ToolCallSchema.safeParse(tc);
        if (parsed.success) toolCallIds.add(parsed.data.id);
      }
    }
  }

  for (const m of messages) {
    if (m && m.role === 'tool') {
      const toolCallId = m.tool_call_id;
      if (!toolCallId || !toolCallIds.has(toolCallId)) {
        throw new Error(`orphan_tool_message: tool_call_id=${toolCallId || 'missing'} does not match any prior assistant.tool_calls`);
      }
    }
  }
}

export function normalizeMessagesForOpenAI(messages) {
  // Pass-through with minimal safety normalization.
  // Expected roles: user|assistant|tool
  return messages.map((m) => {
    const base = {
      role: m.role,
      content: m.content ?? ''
    };

    if (m.role === 'assistant' && Array.isArray(m.tool_calls)) {
      base.tool_calls = m.tool_calls;
    }

    if (m.role === 'tool') {
      base.tool_call_id = m.tool_call_id;
      base.name = m.name;
    }

    return base;
  });
}

