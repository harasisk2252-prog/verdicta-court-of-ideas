import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script=readFileSync(new URL('../public/hearing-player.js',import.meta.url),'utf8');
function fixture(){
  const queue=[],timers=new Map(),captions=[];
  let advances=0,errors=0,timerID=0;
  const synth={getVoices:()=>[],speak:u=>queue.push(u),cancel:()=>{}};
  const Player=runInNewContext(script+'\nHearingPlayer',{
    window:{speechSynthesis:synth},
    SpeechSynthesisUtterance:class {constructor(text){this.text=text;}},
    setTimeout:fn=>{timers.set(++timerID,fn);return timerID;},
    clearTimeout:id=>timers.delete(id),
  });
  const player=new Player({onStatus:()=>{},onAdvance:()=>advances++,onCaption:s=>captions.push(s),onVoiceError:()=>errors++});
  return {player,queue,timers,captions,advances:()=>advances,errors:()=>errors};
}
test('pause cancels the active utterance and resumes at the same sentence',()=>{
  const {player,queue,advances}=fixture();
  player.present({role:'advocate',text:'First point. Second point.'});
  player.voice=true;
  player.play();
  queue[0].onend();
  assert.equal(queue[1].text,'Second point.');
  const stale=queue[1].onend;
  player.pause();
  stale();
  assert.equal(advances(),0);
  player.play();
  assert.equal(queue[2].text,'Second point.');
  queue[2].onend();
  assert.equal(advances(),1);
});
test('a missing voice falls back to captions and advances just once',()=>{
  const {player,queue,timers,advances,errors}=fixture();
  player.present({role:'judge',text:'The affirmative wins.'});
  player.voice=true;player.play();
  const stale=queue[0].onend;
  queue[0].onerror();
  assert.equal(errors(),1);
  assert.equal(player.voice,false);
  assert.equal(timers.size,1);
  stale();
  timers.values().next().value();
  assert.equal(advances(),1);
});
