/* One scene owns the speech queue and its timers until playback moves on. */
class HearingPlayer {
  constructor({ onCaption, onStatus, onAdvance, onVoiceError }) {
    this.onCaption=onCaption;
    this.onStatus=onStatus;
    this.onAdvance=onAdvance;
    this.onVoiceError=onVoiceError;
    this.playing=false;
    this.voice=false;
    this.run=0;
    this.parts=[];
    this.position=0;
  }
  cancel() {
    this.run++;
    clearTimeout(this.timer);
    if(this.utterance){
      this.utterance.onstart=this.utterance.onend=this.utterance.onerror=null;
      this.utterance=null;
      window.speechSynthesis.cancel();
    }
  }
  pause() {
    this.cancel();
    this.playing=false;
    this.onStatus('Paused');
  }
  present(event) {
    this.cancel();
    this.role=event.role;
    this.language=event.language||'en-US';
    this.parts=[];
    // Small chunks also avoid the long-utterance limit in some desktop voices.
    for(const sentence of event.text.match(/[^.!?।]+[.!?।]*[”"’]?/g)||[event.text]){
      let part='';
      for(const word of sentence.trim().split(/\s+/)){
        if(part && part.length+word.length>140){this.parts.push(part);part='';}
        part+=(part?' ':'')+word;
      }
      if(part)this.parts.push(part);
    }
    this.position=0;
    this.finished=false;
    if(this.voice||this.playing)this.playPart();
    else this.onStatus('Ready to play');
  }
  play() {
    this.cancel();
    this.playing=true;
    if(this.finished){this.position=0;this.finished=false;}
    this.playPart();
  }
  setVoice(enabled) {
    this.cancel();
    this.voice=enabled;
    if(this.parts.length && (this.playing||enabled)){
      if(this.finished){this.position=0;this.finished=false;}
      this.playPart();
    } else this.onStatus('Voice off');
  }
  playPart() {
    const token=++this.run;
    const line=this.parts[this.position];
    if(!line){
      this.finished=true;
      if(this.playing)this.onAdvance();
      else this.onStatus('Ready to play');
      return;
    }
    this.onCaption(line);
    const next=()=>{
      if(token!==this.run)return;
      clearTimeout(this.timer);
      this.utterance=null;
      this.position++;
      this.playPart();
    };
    if(!this.voice){
      this.onStatus('Playing captions');
      this.timer=setTimeout(next,Math.max(1400,line.split(/\s+/).length*335));
      return;
    }
    const fail=()=>{
      if(token!==this.run)return;
      this.cancel();
      this.voice=false;
      this.onVoiceError();
      if(this.playing)this.playPart();else this.onStatus('Voice unavailable');
    };
    try {
      const synth=window.speechSynthesis;
      const voice=new SpeechSynthesisUtterance(line);
      this.utterance=voice;
      const voices=synth.getVoices().filter(v=>v.lang.slice(0,2).toLowerCase()===this.language.slice(0,2)).sort((a,b)=>Number(b.localService)-Number(a.localService));
      const profiles={advocate:[0,1.03,1.07],opponent:[1,.98,.91],judge:[2,.93,.98],witness:[3,.99,1.04],human:[0,1,1]};
      const [index,rate,pitch]=profiles[this.role]||profiles.judge;
      voice.lang=this.language;voice.rate=rate;voice.pitch=pitch;
      if(voices.length){voice.voice=voices[index%voices.length];voice.lang=voice.voice.lang;}
      this.onStatus('Starting voice');
      this.timer=setTimeout(fail,6500);
      voice.onstart=()=>{
        if(token!==this.run)return;
        this.onStatus('Speaking');
        clearTimeout(this.timer);
        this.timer=setTimeout(fail,Math.max(10000,line.length*145));
      };
      voice.onend=next;
      voice.onerror=fail;
      synth.speak(voice);
    } catch { fail(); }
  }
}
