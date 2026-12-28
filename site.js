function record40(port){
 let stream,ctx,source,node,closed=false,frames=[],count=0,silent=0,speech=0,queued=0;
 const send=obj=>port.postMessage(obj);
 const stopTracks=()=>stream?.getTracks().forEach(t=>t.stop());
 function flush(){
  if(speech>=.12){
   const ratio=ctx.sampleRate/16000,n=Math.floor(count/ratio),buf=new ArrayBuffer(44+n*2),view=new DataView(buf);
   const label=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i))};
   const int=(i,v)=>view.setUint32(i,v,true),short=(i,v)=>view.setInt16(i,v,true);
   label(0,'RIFF');int(4,36+2*n);label(8,'WAVEfmt ');int(16,16);short(20,1);short(22,1);int(24,16000);int(28,32000);short(32,2);short(34,16);label(36,'data');int(40,n*2);
   const samples=new Float32Array(count);let j=0;
   for(const a of frames){samples.set(a,j);j+=a.length}
   for(let i=0;i<n;i++){
    const start=Math.floor(i*ratio),end=Math.min(count,Math.max(start+1,Math.floor((i+1)*ratio)));
    let sum=0;for(let k=start;k<end;k++)sum+=samples[k];
    short(44+2*i,Math.round(32767*Math.max(-1,Math.min(1,sum/(end-start)))))
   }
   queued++;port.postMessage({wav:buf},[buf])
  }
  frames=[];count=0;speech=silent=0
 }
 function finish(save,error=''){
  if(closed)return;closed=true;
  clearTimeout(timer);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',abort);
  if(node){node.onaudioprocess=null;node.disconnect()}source?.disconnect();stopTracks();
  if(save&&ctx)flush();
  ctx?.close().catch(()=>{});send({done:true,error});port.close()
 }
 const abort=()=>finish(false),hide=()=>{if(document.hidden)finish(true)};
 let timer=setTimeout(()=>finish(false,'timeout'),30000);
 port.onmessage=({data})=>{if(data==='ack'){queued--;return}finish(data==='stop')};
 if(document.hidden||navigator.userActivation&&!navigator.userActivation.isActive)return finish(false,'gesture');
 if(!navigator.mediaDevices?.getUserMedia)return finish(false,'unsupported');
 document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',abort);
 send({ready:true});
 (async()=>{
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   const resume=ctx.resume().catch(()=>{});
   stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
   if(closed)return stopTracks();
   stream.getAudioTracks()[0].onended=()=>finish(true);
   await resume;if(closed)return;
   if(ctx.state!=='running')return finish(false,'gesture');
   source=ctx.createMediaStreamSource(stream);node=ctx.createScriptProcessor(4096,1,1);
   node.onaudioprocess=e=>{
    if(closed)return;
    const a=e.inputBuffer.getChannelData(0),dt=a.length/ctx.sampleRate;
    let power=0;for(let i=0;i<a.length;i++)power+=a[i]*a[i];
    const level=Math.sqrt(power/a.length);
    frames.push(a.slice());count+=a.length;
    if(level>.006){speech+=dt;silent=0}else silent+=dt;
    send({level:Math.min(1,level*14)});
    if(count>=ctx.sampleRate*21||count>=ctx.sampleRate*3&&silent>.68)flush();
    if(queued>=4)finish(false,'slow')
   };
   source.connect(node);node.connect(ctx.destination);
   send({listening:true});clearTimeout(timer);timer=setTimeout(()=>finish(true),180000)
  }catch(e){finish(false,e.name||'audio')}
 })()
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
            e.data !== 'office-hindi-40' || !e.ports[0]) return;
        const port = e.ports[0];
        record40(port);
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
