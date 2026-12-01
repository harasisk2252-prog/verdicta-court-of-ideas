import test from 'node:test';
import assert from 'node:assert/strict';

// This test file runs in its own Node test process. No real provider is contacted.
process.env.GEMINI_API_KEY = 'test-only';
process.env.GEMINI_MODEL = 'gemini-test';
process.env.GOOGLE_GEMINI_BASE_URL = 'https://gateway.example.test';
const { default: handler } = await import('../netlify/functions/api.mjs');
const topic = 'Should cities plant more trees?';
const debate = async () => {
  const response = await handler(new Request('https://verdicta.test/api/debate', {
    method: 'POST', body: JSON.stringify({ topic, mode: 'ai-ai' }),
  }));
  return response.json();
};
const answer = content => Response.json({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(content) }] } }] });

test('Gemini uses its configured gateway and preserves zero scores', async t => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    urls.push(String(url));
    const input = JSON.parse(options.body);
    return input.systemInstruction.parts[0].text.includes('impartial judge')
      ? answer({ witness: 'A fictional witness.', decision: 'Conditional', verdict: 'More evidence is needed.', evidence: 0 })
      : answer({ opening: 'An opening argument.', rebuttal: 'A rebuttal.' });
  });
  const result = await debate();
  assert.equal(result.source, 'ai');
  assert.equal(result.verdict.evidence, 0);
  assert.equal(urls.length, 3);
  for (const url of urls) assert.match(url, /^https:\/\/gateway\.example\.test\/v1beta\/models\/gemini-test:generateContent/);
});

test('a failed judge returns a complete scripted hearing and safe notice', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const prompt = JSON.parse(options.body).systemInstruction.parts[0].text;
    return prompt.includes('impartial judge')
      ? Response.json({ error: { message: 'private diagnostic API_KEY_INVALID', code: 400 } }, { status: 400 })
      : answer({ opening: 'Partial provider output', rebuttal: 'Partial provider output' });
  });
  const result = await debate();
  assert.equal(result.source, 'demo-fallback');
  assert.match(result.notice, /rejected the API key/i);
  assert.doesNotMatch(JSON.stringify(result), /private diagnostic|Partial provider output/);
});
