import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

test('dictation replaces interim text, sends once, and stops on denial or pause',()=>{
  let mic, timer, draft, error;
  const sent=[];
  class Speech {start(){mic=this;} abort(){this.stopped=true;}}
  const {DebateMic,finishCommand}=vm.runInNewContext(readFileSync('public/voice-debate.js','utf8')+'\n;({DebateMic,finishCommand})',{
    window:{webkitSpeechRecognition:Speech},setTimeout(fn,ms){assert.equal(ms,2000);return timer=fn;},clearTimeout(){timer=null;}
  });
  const input=new DebateMic();
  const listen=()=>input.listen('hi-IN',s=>draft=s,s=>sent.push(s),s=>error=s);
  listen();
  const hear=s=>mic.onresult({results:[[{transcript:s}]]});
  hear('मेरा');hear('मेरा तर्क');
  assert.equal(draft,'मेरा तर्क');
  mic.onend();timer();
  assert.equal(mic.stopped,true);
  hear('echo');
  assert.deepEqual(sent,['मेरा तर्क']);
  listen();hear('draft');input.stop();assert.equal(timer,null);
  listen();mic.onerror({error:'not-allowed'});assert.match(error,/Allow microphone/);
  assert.ok(finishCommand('Finish debate.'));
  assert.ok(finishCommand('बहस खत्म करो'));
  assert.ok(!finishCommand('I will finish debate tomorrow'));
});
process.env.GEMINI_API_KEY='test-only';
process.env.GEMINI_MODEL='gemini-test';
process.env.GOOGLE_GEMINI_BASE_URL='https://gateway.example.test';
const {default:handler}=await import('../netlify/functions/api.mjs');
test('judge can challenge either side, then only rule on finish',async t=>{
  let answer;
  t.mock.method(globalThis,'fetch',async()=>Response.json({candidates:[{content:{role:'model',parts:[{text:JSON.stringify(answer)}]}}]}));
  const events=[{role:'human',text:'Trees cool streets.'}];
  const request=async(action='turn')=>handler(new Request('https://example.test/api/voice-debate',{method:'POST',body:JSON.stringify({topic:'Should we plant trees?',language:'hi',action,events})}));
  assert.equal((await request('finish')).status,400);
  answer={reply:'Consider water.',questionFor:'opponent',question:'How much?',clarification:'It varies.'};
  const first=await (await request()).json();
  assert.deepEqual(first.events.map(e=>e.role),['opponent','judge','opponent']);
  answer.questionFor='human';
  const second=await (await request()).json();
  assert.deepEqual(second.events.map(e=>e.role),['opponent','judge']);
  assert.equal(second.verdict,undefined);
  events.push(...second.events,{role:'human',text:'My local example.'});
  const third=await (await request()).json();
  assert.equal(third.events.length,1);
  events.push(...third.events);
  answer={winner:'for',support:65,challenge:70,reason:'उदाहरण अधिक स्पष्ट था।'};
  const final=await (await request('finish')).json();
  assert.equal(final.verdict.winner,'for');
  assert.equal(final.verdict.support,undefined);
  assert.equal(final.verdict.challenge,undefined);
  assert.ok(final.events[0].verdict);
});
