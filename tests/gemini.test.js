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

test('the server reads Netlify settings supplied after module initialization', async () => {
  const original=globalThis.Netlify;
  const key=process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const values={GEMINI_API_KEY:'request-only',GEMINI_MODEL:'gemini-request-model'};
    globalThis.Netlify={env:{get:name=>values[name]}};
    const response=await handler(new Request('https://verdicta.test/api/status'));
    const status=await response.json();
    assert.equal(status.liveAI,true);
    assert.equal(status.model,'gemini-request-model');
    assert.doesNotMatch(JSON.stringify(status),/request-only/);
  } finally {
    process.env.GEMINI_API_KEY=key;
    if(original===undefined)delete globalThis.Netlify;
    else globalThis.Netlify=original;
  }
});

test('lawyers answer the other opening and the judge rules on the complete exchange', async t => {
  const urls=[];
  const records=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    urls.push(String(url));
    const request=JSON.parse(options.body);
    const prompt=request.systemInstruction.parts[0].text;
    const input=JSON.parse(request.contents[0].parts[0].text);
    records.push({prompt,input});
    if(prompt.includes('impartial judge'))return answer({winner:'against',reason:'The opposition addressed the maintenance cost.',support:55,challenge:65,evidence:0});
    if(prompt.includes('fictional witness'))return answer({statement:'I am a fictional resident.'});
    const side=prompt.includes('for the motion')?'Affirmative':'Opposition';
    return answer({statement:input.otherOpening?side+' answers '+input.otherOpening:side+' opening'});
  });
  const result=await debate();
  assert.equal(result.source,'ai');
  assert.equal(result.verdict.evidence,0);
  assert.equal(result.verdict.winner,'against');
  assert.match(result.events.at(-1).text,/The opposition wins/);
  assert.deepEqual(result.events.slice(3,5).map(e=>e.text),['Affirmative answers Opposition opening','Opposition answers Affirmative opening']);
  assert.deepEqual(records.at(-1).input.events,result.events.slice(1,6));
  assert.equal(urls.length,6);
  for(const url of urls)assert.ok(url.startsWith('https://gateway.example.test/v1beta/models/gemini-test:generateContent'));
});

test('a failed judge returns a complete scripted hearing and safe notice', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const prompt = JSON.parse(options.body).systemInstruction.parts[0].text;
    return prompt.includes('impartial judge')
      ? Response.json({ error: { message: 'private diagnostic API_KEY_INVALID', code: 400 } }, { status: 400 })
      : answer({ statement: 'Partial provider output' });
  });
  const result = await debate();
  assert.equal(result.source, 'demo-fallback');
  assert.match(result.notice, /rejected the API key/i);
  assert.doesNotMatch(JSON.stringify(result), /private diagnostic|Partial provider output/);
});
