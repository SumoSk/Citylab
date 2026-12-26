 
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
 
