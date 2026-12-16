import { authorizeBoot } from './hh2-private.js';
const ready = () => window.crossOriginIsolated && typeof SharedArrayBuffer === 'function';
const engine = () => import('./assets/index-tC0SasNC.js');
const retryKey = 'highway2.pages-isolation-retry:' + location.pathname;
function readRetry() { try {return sessionStorage.getItem(retryKey) === '1';} catch {return new URL(location.href).searchParams.has('hw2-coi');} }
function clearRetry() { try {sessionStorage.removeItem(retryKey);} catch {} }
function reloadOnce() {
  try { sessionStorage.setItem(retryKey, '1'); location.reload(); }
  catch { const url = new URL(location.href); url.searchParams.set('hw2-coi','1'); location.replace(url); }
}
function displayError(message, allowContinue = false) {
  const panel = document.createElement('section');
  panel.style.cssText = 'position:fixed;z-index:10000;inset:0;display:grid;place-content:center;gap:16px;background:#192820;color:white;font:16px system-ui;padding:24px;box-sizing:border-box;';
  const heading = document.createElement('h1'); heading.textContent = 'SM CITY 2.1 · Highway2';
  const detail = document.createElement('p'); detail.textContent = message;
  const retry = document.createElement('button'); retry.textContent = 'ลองใหม่'; retry.onclick = () => {clearRetry(); const url=new URL(location.href);url.searchParams.delete('hw2-coi');location.replace(url);};
  panel.append(heading,detail,retry);
  if (allowContinue) {const cont = document.createElement('button');cont.textContent='ทดลองเข้าเกมโดยไม่ใช้ isolation';cont.onclick=()=>{panel.remove();engine().catch(err=>displayError('เปิดเกมไม่สำเร็จ: '+err.message));};panel.append(cont);}
  document.body.append(panel);
}
async function start() {
  if (ready()) {clearRetry();return engine();}
  // Preserve the existing localhost/LAN test path; HTTP LAN cannot install SW.
  if (!window.isSecureContext || location.protocol !== 'https:') return engine();
  if (!('serviceWorker' in navigator)) return displayError('เบราว์เซอร์นี้ไม่รองรับ Service Worker',true);
  if (readRetry()) return displayError('ยังเปิด cross-origin isolation ไม่สำเร็จหลังโหลดใหม่ ลองใหม่หรือทดลองเข้าเกมแบบเดิม',true);
  const step = document.querySelector('.boot-step'); if (step) step.textContent='Preparing browser runtime…';
  let timer;
  try {
    const controlled = new Promise(resolve => {
      if (navigator.serviceWorker.controller) resolve();
      else navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true});
    });
    const setup = async () => {
      await navigator.serviceWorker.register('./pages-isolation-sw.js', {scope:'./',updateViaCache:'none'});
      await controlled;
    };
    await Promise.race([setup(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Service Worker timeout')),15000);})]);
    reloadOnce();
  } catch (err) {displayError('เตรียมเบราว์เซอร์ไม่สำเร็จ: '+err.message,true);}
  finally {clearTimeout(timer);}
}
// HH2 touch camera controls: the game engine consumes this mode in bindMobileInput.
function installHH2Controls() {
  if(document.getElementById('hh2-touch-controls')) return;
  const style=document.createElement('style');style.textContent=`
    #hh2-touch-controls{position:fixed;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));z-index:9;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px;max-width:calc(100vw - 16px);font:600 12px system-ui,sans-serif;pointer-events:none}
    #hh2-touch-controls a,#hh2-touch-controls button{pointer-events:auto;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:5px 10px;border:1px solid #ffffff50;border-radius:9px;background:#24352be8;color:#fff;text-decoration:none;touch-action:manipulation;font:inherit;cursor:pointer}
    #hh2-touch-controls button[aria-pressed=true]{background:#c5e5a8;color:#142316;border-color:#c5e5a8}
    #hh2-touch-controls .hh2-touch-only{display:none}
    @media (any-pointer:coarse){#hh2-touch-controls .hh2-touch-only{display:inline-flex}#hh2-touch-controls a,#hh2-touch-controls button{min-height:44px}}
  `;document.head.append(style);
  const bar=document.createElement('nav');bar.id='hh2-touch-controls';bar.setAttribute('aria-label','HH2 controls');
  globalThis.__hh2TouchMode='auto';const buttons=[];
  for(const [mode,label,tip] of [['auto','อัตโนมัติ','ลากเพื่อใช้เครื่องมือที่เลือก; สองนิ้วควบคุมกล้อง'],['pan','เลื่อน','ลากเพื่อเลื่อนแผนที่แม้เลือกเครื่องมือสร้าง']]){
    const button=document.createElement('button');button.type='button';button.className='hh2-touch-only';button.textContent=label;button.title=tip;button.setAttribute('aria-label',tip);button.setAttribute('aria-pressed',String(mode==='auto'));
    button.addEventListener('click',()=>{globalThis.__hh2TouchMode=mode;for(const item of buttons)item.button.setAttribute('aria-pressed',String(item.mode===mode))});buttons.push({mode,button});bar.append(button);
  }
  document.body.append(bar);
}
// An older isolation worker may still inject the previous connect-src policy.
// Update it before the PIN gate, and reload when its replacement takes control.
if(navigator.serviceWorker?.controller){
  const changed=()=>{if(!window.__hh2PrivateBooted)location.reload();};
  navigator.serviceWorker.addEventListener('controllerchange',changed,{once:true});
  navigator.serviceWorker.register('./pages-isolation-sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
}
authorizeBoot().then(()=>{window.__hh2PrivateBooted=true;installHH2Controls();return start();}).catch(err=>displayError('เปิดเกมไม่สำเร็จ: '+err.message));
