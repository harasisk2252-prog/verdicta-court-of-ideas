// Each listening turn owns its recognizer. Late events cannot send a second turn.
class DebateMic {
  stop(){
    clearTimeout(this.timer);
    const old=this.active;
    this.active=null;
    try{old?.abort();}catch{}
  }
  listen(lang,preview,send,fallback){
    this.stop();
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech)return fallback('Speech input unavailable. Type below or try Chrome.');
    try{
      const mic=this.active=new Speech();
      mic.lang=lang;
      mic.continuous=true;
      mic.interimResults=true;
      const fail=message=>{
        if(this.active!==mic)return;
        this.stop();
        fallback(message);
      };
      mic.onresult=e=>{
        if(this.active!==mic)return;
        const words=Array.from(e.results,r=>r[0].transcript.trim()).join(' ').trim();
        clearTimeout(this.timer);
        this.timer=null;
        preview(words);
        if(words.length>1200)return fail('Please shorten your turn to 1,200 characters.');
        if(words)this.timer=setTimeout(()=>{
          if(this.active!==mic)return;
          this.stop();
          send(words);
        },2000);
      };
      mic.onerror=e=>fail(['not-allowed','service-not-allowed'].includes(e.error)?
        'Allow microphone access in site settings or type below.':
        'Could not hear you ('+e.error+'). Retry or type below.');
      mic.onend=()=>{if(!this.timer)fail('No speech detected. Retry or type below.');};
      this.timer=null;
      mic.start();
    }catch{this.stop();fallback('Microphone unavailable. Retry or type below.');}
  }
}
function finishCommand(words){
  return /^(finish (the )?debate|फिनिश डिबेट|बहस (खत्म|ख़त्म|समाप्त) करो|bahas khatam karo)[.!?।]*$/i.test(words.trim());
}
