// Disabled by default. This is a proposed website snapshot, never a node RPC.
(() => {
  const panel = document.querySelector('#network');
  if (!panel.dataset.feed || location.protocol !== 'https:') return;
  const status = panel.querySelector('#feed-status');
  const keys = ['height','transactions','interval','pending'];
  const fields = keys.map(key => panel.querySelector('#'+key));
  const reset = message => {
    fields.forEach(field => field.textContent = '—');
    status.textContent = message;
  };
  if (panel.dataset.feed !== 'network.json' || !panel.dataset.chain) {
    return reset('Network source is not configured.');
  }
  const maxAge = 120000;
  let active = false;
  let expiry;
  async function update() {
    if (active || document.hidden) return;
    active = true;
    try {
      const response = await fetch('./network.json', {
        cache:'no-store', credentials:'omit', mode:'same-origin', redirect:'error',
        signal:AbortSignal.timeout(6000), referrerPolicy:'no-referrer'
      });
      if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/json') throw Error();
      const reader = response.body.getReader();
      let size = 0;
      const decoder = new TextDecoder('utf-8',{fatal:true});
      let body = '';
      while (true) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 4096) { await reader.cancel(); throw Error(); }
        body += decoder.decode(value,{stream:true});
      }
      const data = JSON.parse(body+decoder.decode());
      const age = Date.now()-data.observedAt;
      if (data.version !== 1 || data.network !== 'testnet' || data.chain !== panel.dataset.chain ||
          !Number.isSafeInteger(data.observedAt) || age < 0 || age >= maxAge ||
          !keys.every(key=>Number.isSafeInteger(data[key]) && data[key]>=0) ||
          data.height < 20 || data.interval === 0) throw Error();
      const format = new Intl.NumberFormat('en-US');
      fields.forEach((field,i) => field.textContent = format.format(data[keys[i]])+(i===2?' s':''));
      status.textContent = 'Testnet · Reporting node snapshot · '+new Date(data.observedAt).toUTCString();
      clearTimeout(expiry);
      expiry = setTimeout(()=>reset('Snapshot expired. Waiting for fresh data.'),maxAge-age);
    } catch {
      reset('Fresh testnet data unavailable. Retrying automatically.');
    } finally { active = false; }
  }
  setInterval(update,60000);
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) {
      reset('Checking testnet data…');
      update();
    }
  });
  update();
})();
