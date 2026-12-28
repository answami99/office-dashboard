function listen39(port){
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 let rec,closed=false,timer;
 const finish=(error='')=>{
  if(closed)return;
  closed=true;clearTimeout(timer);window.removeEventListener('pagehide',cancel);
  document.removeEventListener('visibilitychange',hide);
  port.postMessage({done:true,error});port.close();
  if(rec)try{rec.abort()}catch{}
 };
 const cancel=()=>finish(),hide=()=>{if(document.hidden)cancel()};
 if(!Engine||document.hidden)return finish('unsupported');
 if(navigator.userActivation&&!navigator.userActivation.isActive)return finish('gesture');
 try{
  rec=new Engine();rec.lang='hi-IN';rec.interimResults=true;rec.continuous=false;
  window.addEventListener('pagehide',cancel);document.addEventListener('visibilitychange',hide);
  port.onmessage=({data})=>{
   if(data!=='stop')return cancel();
   clearTimeout(timer);timer=setTimeout(cancel,2000);try{rec.stop()}catch{cancel()}
  };
  rec.onstart=()=>{if(closed)return;clearTimeout(timer);timer=setTimeout(cancel,60000);port.postMessage({listening:true})};
  rec.onresult=e=>{
   if(!closed)port.postMessage({transcript:Array.from(e.results,r=>r[0].transcript.trim()).filter(Boolean).join(' ')})
  };
  rec.onerror=e=>finish(e.error);rec.onend=cancel;
  timer=setTimeout(()=>finish('timeout'),15000);
  port.postMessage({ready:true});rec.start()
 }catch{finish('unsupported')}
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
            e.data !== 'office-hindi-39' || !e.ports[0]) return;
        const port = e.ports[0];
        listen39(port);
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
