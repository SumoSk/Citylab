'use strict';
// Only this game's directory is controlled; no cache or external fetch proxy.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
const scope = new URL(self.registration.scope);
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob: data:; worker-src 'self' blob:; connect-src 'self' blob: https://jeqbyhzbpivscsduwkcj.supabase.co/functions/v1/hh2-private-levels; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) || request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;
  if (!['GET', 'HEAD'].includes(request.method)) return;
  event.respondWith((async () => {
    const refresh = request.mode === "navigate" || /\.(?:js|mjs|html|css)$/.test(url.pathname);
    const response = await fetch(request, refresh ? {cache:"no-cache"} : undefined);
    if (response.status === 0 || response.redirected) return response;
    const headers = new Headers(response.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
    headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    headers.set('Content-Security-Policy', csp);
    headers.set('Referrer-Policy', 'no-referrer');
    return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
  })());
});
