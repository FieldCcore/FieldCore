// Ask FieldCore — provider abstraction.
//
// OWNER DECISION REQUIRED before public enablement:
// 1. Select a model provider and verify its data-handling terms.
// 2. Confirm the provider's data-retention and model-training policy
//    for anonymous API inputs (inputs that are not customer data).
// 3. Update /privacy to cover assistant conversational inputs and, if required,
//    list the provider as a subprocessor.
// 4. Set ASK_FIELDCORE_ENABLED=true in the production environment.
//
// Supported providers (checked in order):
//   ANTHROPIC_API_KEY → Anthropic Messages API (claude-haiku-4-5-20251001)
//   OPENAI_API_KEY    → OpenAI Chat Completions (gpt-4o-mini)
//
// All provider calls are server-side only. No provider secret is exposed
// to the client bundle.

export function isAskEnabled() {
  return process.env.ASK_FIELDCORE_ENABLED === 'true' && !!getProvider();
}

export function getProvider() {
  if (process.env.ANTHROPIC_API_KEY) return { type: 'anthropic' };
  if (process.env.OPENAI_API_KEY) return { type: 'openai' };
  return null;
}

export async function callProvider({ system, userMessage, history = [] }) {
  const provider = getProvider();
  if (!provider) throw new Error('No provider configured');

  switch (provider.type) {
    case 'anthropic': return callAnthropic({ system, userMessage, history });
    case 'openai':    return callOpenAI({ system, userMessage, history });
    default: throw new Error(`Unknown provider: ${provider.type}`);
  }
}

async function callAnthropic({ system, userMessage, history }) {
  const messages = [
    ...history,
    { role: 'user', content: userMessage },
  ];
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system,
      messages,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Anthropic ${res.status}`);
  }
  const data = await res.json();
  return data.content?.[0]?.text ?? '';
}

async function callOpenAI({ system, userMessage, history }) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 512,
      messages: [
        { role: 'system', content: system },
        ...history,
        { role: 'user', content: userMessage },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI ${res.status}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}
