(function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
  if (window.__bibliotecaTracking) return;
  var language = document.documentElement.lang;
  if (language !== 'en' && language !== 'es') return;
  window.__bibliotecaTracking = true;
  function identifier() {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
  var visitor = identifier();
  try {
    var stored = localStorage.getItem('cv_id');
    if (stored && /^[a-zA-Z0-9_-]{1,64}$/.test(stored)) visitor = stored;
    else localStorage.setItem('cv_id', visitor);
  } catch (_) {}
  var endpoint = 'https://arquivo.arquivosoculto.com.br/api/webhook/library-event';
  function send(type) {
    var payload = JSON.stringify({eventId:identifier(), visitorId:visitor, page:'biblioteca-' + language, eventType:type});
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(endpoint, new Blob([payload], {type:'text/plain'}))) return;
    } catch (_) {}
    try {
      fetch(endpoint, {method:'POST', headers:{'Content-Type':'text/plain'}, body:payload, keepalive:true, credentials:'omit'}).catch(function () {});
    } catch (_) {}
  }
  function start() {
    send('page_view');
    document.querySelectorAll('a[data-biblioteca-checkout]').forEach(function (link) {
      link.addEventListener('click', function () { send('checkout_click'); });
      link.addEventListener('auxclick', function (event) { if (event.button === 1) send('checkout_click'); });
    });
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', start, {once:true});
  else start();
})();
