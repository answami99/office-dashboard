function hindiPanel38(port,dark){
 if(document.getElementById('speech38')){port.postMessage({done:true,error:'busy'});port.close();return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const panel=document.createElement('dialog');
 panel.id='speech38';
 panel.style.cssText='width:min(92vw,450px);max-height:88dvh;border:0;border-radius:20px;padding:22px;box-shadow:0 15px 80px #150c0860;font:15px/1.45 system-ui;background:'+(dark?'#302520;color:#fff6e5':'#fffdf6;color:#272522');
 panel.innerHTML=`<style>#speech38::backdrop{background:#20181588}#speech38 button{font:600 14px system-ui;padding:12px 14px;border:0;border-radius:11px;cursor:pointer;background:#eee9d7;color:#272522}#speech38 button:disabled{opacity:.5}#speech38 button[hidden]{display:none}</style>
 <strong style="font-size:21px">Hindi voice \u00b7 \u0939\u093f\u0928\u094d\u0926\u0940</strong>
 <p role="status"></p>
 <textarea lang="hi" aria-label="Hindi transcript" placeholder="\u092f\u0939\u093e\u0901 \u092c\u094b\u0932\u0915\u0930 \u0932\u093f\u0916\u0947\u0902\u2026" style="width:100%;box-sizing:border-box;padding:12px;min-height:100px;border:1px solid #998778;border-radius:12px;background:transparent;color:inherit;font:19px/1.5 Mangal,sans-serif"></textarea>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button style="background:#ffbf39">Start speaking</button><button style="background:#704b98;color:white" disabled>Insert</button><button>Cancel</button></div>
 <small style="display:block;margin-top:14px">For keyboard dictation, tap the box, select the Hindi keyboard and tap its microphone.</small>`;
 document.body.append(panel);
 const [start,insert,cancel]=panel.querySelectorAll('button'),field=panel.querySelector('textarea'),hint=panel.querySelector('p');
 let current,timeout,closed=false;
 function sync(){insert.disabled=!field.value.trim()}
 function reset(message){
  clearTimeout(timeout);
  const old=current;current=null;
  if(old)try{old.abort()}catch{}
  field.readOnly=false;start.textContent='Start speaking';hint.textContent=message;sync()
 }
 function close(save){
  if(closed)return;closed=true;reset('');
  if(save&&field.value.trim())port.postMessage({text:field.value.trim()});
  port.postMessage({done:true});port.close();panel.close();panel.remove();
  window.removeEventListener('pagehide',leave)
 }
 const leave=()=>close(false);
 field.oninput=sync;
 insert.onclick=()=>close(true);cancel.onclick=leave;panel.oncancel=leave;
 port.onmessage=leave;window.addEventListener('pagehide',leave);
 const keyboard='Use the Hindi keyboard microphone in the box below.';
 start.hidden=!Speech;
 hint.textContent=Speech?'Tap Start speaking to dictate in Hindi. Your browser may process audio online.':keyboard;
 start.onclick=()=>{
  if(current){
   try{current.stop()}catch{reset('Check the text before inserting.');return}
   clearTimeout(timeout);timeout=setTimeout(()=>reset('Check the text before inserting.'),1800);return
  }
  try{
   const rec=current=new Speech(),before=field.value.trim();
   rec.lang='hi-IN';rec.interimResults=true;rec.continuous=false;
   start.textContent='Stop';field.readOnly=true;
   hint.textContent='Allow microphone access when prompted.';
   rec.onstart=()=>{if(rec===current){hint.textContent='Listening \u00b7 \u0939\u093f\u0928\u094d\u0926\u0940 \u092e\u0947\u0902 \u092c\u094b\u0932\u0947\u0902\u2026';clearTimeout(timeout);timeout=setTimeout(()=>reset('Check your text or continue speaking.'),60000)}};
   rec.onresult=e=>{
    if(rec!==current)return;
    const spoken=Array.from(e.results,r=>r[0].transcript.trim()).join(' ');
    field.value=[before,spoken].filter(Boolean).join(' ');sync()
   };
   rec.onerror=e=>{
    if(rec!==current)return;
    const msg={'not-allowed':'Allow microphone and speech access for this site.','service-not-allowed':'Speech service blocked.','network':'Speech service unreachable.','no-speech':'No speech detected.','audio-capture':'Microphone unavailable.','language-not-supported':'Hindi recognition unavailable.'};
    reset((msg[e.error]||'Speech unavailable.')+' '+keyboard)
   };
   rec.onend=()=>{if(rec===current)reset(field.value.trim()===before?'No speech detected. '+keyboard:'Review your text, then tap Insert.')};
   timeout=setTimeout(()=>reset('Speech did not start. '+keyboard),15000);
   rec.start()
  }catch{reset('Speech unavailable. '+keyboard)}
 };
 panel.showModal();port.postMessage({ready:true})
}
// Only the dashboard frame receives a private port for its browser session.
if (window === window.top) {
  const frame = document.createElement('iframe');
  frame.title = 'Office Dashboard';
  frame.allow = 'clipboard-read; clipboard-write';
  const status = document.getElementById('status');
  const endpoint = 'https://script.google.com/macros/s/AKfycbzcY6mPRNypi0yK14iya3p98J4kgfeICcXp6fWEGbQKxWEJSPOiFuf93kFl12SqWPQN/exec';
  const timeout = setTimeout(() => {
    document.body.className = 'blocked';
    status.hidden = false;
    status.textContent = 'Unable to connect. Allow site storage for this dashboard and reload the page.';
  }, 30000);
  window.addEventListener('message', function ready(event) {
    if (!/^https:\/\/(?:[a-z0-9-]+\.)*googleusercontent\.com$/.test(event.origin) || !event.source) return;
    if (event.data === 'office-handshake-20') {
      let peer = event.source;
      for (let i = 0; i < 6 && peer && peer !== frame.contentWindow && peer !== window; i++) peer = peer.parent;
      if (peer !== frame.contentWindow) return;
      window.addEventListener('message', e => {
        if (e.source !== event.source || e.origin !== event.origin ||
            (e.data?.type !== 'office-hindi-38' && e.data !== 'office-hindi-37') || !e.ports[0]) return;
        const port = e.ports[0];
        hindiPanel38(port, e.data?.dark === true);
      });
      const slot = 'office-session-29:' + endpoint;
      const channel = new MessageChannel();
      channel.port1.onmessage = ({data}) => {
        try {
          if (data.action === 'save' && /^[a-f0-9]{64}$/.test(data.token)) {
            localStorage.setItem(slot, data.token);
            navigator.storage?.persist?.().catch(() => {});
          }
          if (data.action === 'clear' && localStorage.getItem(slot) === data.token) localStorage.removeItem(slot);
          channel.port1.postMessage({id:data.id, token:localStorage.getItem(slot)});
        } catch { channel.port1.postMessage({id:data.id, failed:true}); }
      };
      event.source.postMessage('office-site-20', event.origin, [channel.port2]);
    } else if (event.data === 'office-ready-20') {
      window.removeEventListener('message', ready);
      clearTimeout(timeout);
      document.body.className = 'ready';
    }
  });
  frame.src = endpoint + '?embed=1';
  document.body.appendChild(frame);
}
