// HH2 V13.1: local-only hardware hints; unknown capabilities are not low-end.
(() => {
  const n = navigator, q = new URLSearchParams(location.search);
  const mobile = /iPhone|iPad|iPod|Android/i.test(n.userAgent) ||
    (n.platform === 'MacIntel' && n.maxTouchPoints > 1) ||
    (n.maxTouchPoints > 0 && matchMedia('(pointer: coarse) and (hover: none)').matches && Math.min(screen.width,screen.height)<=900);
  if (!mobile || q.get('hh2renderer') === 'classic') return;
  const memory = n.deviceMemory, cores = n.hardwareConcurrency;
  const requested = q.get('hh2quality'), forced = ['high','mid','low'].includes(requested);
  let gpu = '';
  if (!forced) {
    let gl;
    try {
      const canvas = document.createElement('canvas');
      gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      if (ext) gpu = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
    } catch {} finally { try { gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {} }
  }
  const strong = /apple\s+(?:a(?:1[5-9]|2\d)|m\d+)|adreno(?:\s*\(tm\))?\s*(?:7[3-9]\d|8\d\d)|immortalis|mali-g(?:715|720|725)/i.test(gpu);
  const weak = /mali-(?:t\d+|g(?:31|51|52))|adreno(?:\s*\(tm\))?\s*[345]\d\d/i.test(gpu);
  const constrained = typeof memory === 'number' && memory <= 2;
  const tier = forced ? requested : constrained || weak ? 'low' : strong ? 'high' :
    (typeof cores === 'number' && cores <= 4) ? 'low' :
    (typeof memory === 'number' && memory >= 8 && cores >= 8) ? 'high' : 'mid';
  const profiles = {
    high: {dprCap:1.5, renderScale:.85, quality:'medium', frameCap:60, lodMultiplier:1.15, floor:1},
    mid: {dprCap:1.25, renderScale:.75, quality:'low', frameCap:60, lodMultiplier:1.25, floor:3},
    low: {dprCap:1, renderScale:.65, quality:'low', frameCap:30, lodMultiplier:1.35, floor:4}
  };
  globalThis.__HH2_V13_PROFILE__ = Object.freeze({tier,forced,gpu:gpu||'unknown',...profiles[tier]});
})();
// Opt-in only: actual successful calls to the engine's paced world renderer.
if (new URLSearchParams(location.search).get('debug') === '1') {
  let count=0, last=0, worst=0, latest=0;
  globalThis.__HH2_V131_RENDER_SAMPLE__ = now => {
    if (last && now-last<1000) worst=Math.max(worst,now-last);
    last=now; count++;
  };
  const start=()=>{
    const el=document.createElement('output');
    el.style.cssText='position:fixed;bottom:8px;right:8px;z-index:99999;background:#14231ded;color:white;padding:6px 9px;font:11px monospace;pointer-events:none;white-space:pre';
    document.body.append(el);
    let at=performance.now();
    const reset=()=>{count=last=worst=latest=0;at=performance.now();};
    document.addEventListener('visibilitychange',reset);
    const timer=setInterval(()=>{
      const now=performance.now(), elapsed=now-at;
      if(document.hidden){reset();return;}
      latest=Math.round(count*1000/Math.max(1,elapsed));
      const p=globalThis.__HH2_V13_PROFILE__;
      el.textContent=`World render ${latest} FPS | gap ${worst?worst.toFixed(1)+' ms':'–'}\n${p?.tier??'desktop/classic'}${p?.forced?' (test)':''} | DPR cap ${p?.dprCap??2}`;
      count=worst=0;at=now;
    },1000);
    window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);delete globalThis.__HH2_V131_RENDER_SAMPLE__;} });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}
