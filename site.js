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
