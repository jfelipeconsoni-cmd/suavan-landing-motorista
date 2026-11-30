(function () {
  'use strict';

  var CLARITY_PROJECT = 'xm3hw0zsli';
  var GOOGLE_TAG = 'GTM-5L6H2GVP';
  var STORAGE_KEY = 'suavan_consent_v2';
  var POLICY_URL = '/privacidade/';

  var currentScript = document.currentScript;
  var PAGE_STYLED = !!currentScript && currentScript.getAttribute('data-banner-style') === 'page';

  var IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);

  function queueStub() { (queueStub.q = queueStub.q || []).push(arguments); }
  if (typeof window.clarity !== 'function') { window.clarity = queueStub; window.clarity.q = queueStub.q = []; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  function readChoice() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function saveChoice(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {}
  }

  function loadClarity() {
    if (!window.clarity.q) { window.clarity = queueStub; window.clarity.q = queueStub.q = []; }
    if (IS_LOCAL) { logLocally(); return; }
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_PROJECT);
    window.clarity('consent');
  }

  function logLocally() {
    var queued = window.clarity.q || [];
    window.clarity = function () {
      console.info('[Clarity em teste local, nada é enviado]', Array.prototype.slice.call(arguments).join(' '));
    };
    queued.forEach(function (args) { window.clarity.apply(null, args); });
    window.clarity('consent');
  }

  function loadGoogle() {
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted' });
    if (IS_LOCAL) { console.info('[Google Ads em teste local, nada é enviado]'); return; }
    gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GOOGLE_TAG;
    document.head.appendChild(s);
  }

  var loaded = false;

  function loadAll() {
    if (loaded) return;
    loaded = true;
    loadClarity();
    loadGoogle();
  }

  function dropQueue() {
    window.clarity = function () {};
  }

  function clearCookies() {
    var host = window.location.hostname;
    var domains = ['', host, '.' + host, '.' + host.split('.').slice(-3).join('.')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(_gcl|_gac|_clck|_clsk)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function removeBanner(el) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function setStyle(el, rules) {
    if (!PAGE_STYLED) el.style.cssText = rules.join(';');
  }

  var openBanner = null;

  function showBanner() {
    if (openBanner) return;

    var wrap = document.createElement('div');
    wrap.className = 'consent-banner';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-live', 'polite');
    wrap.setAttribute('aria-label', 'Aviso de cookies');
    setStyle(wrap, [
      'position:fixed', 'left:0', 'right:0', 'bottom:0', 'z-index:9999',
      'background:#111827', 'color:#E5E7EB',
      'font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif',
      'font-size:14px', 'line-height:1.6',
      'padding:16px 20px', 'box-shadow:0 -2px 16px rgba(0,0,0,.25)'
    ]);

    var inner = document.createElement('div');
    inner.className = 'consent-banner-inner';
    setStyle(inner, [
      'max-width:960px', 'margin:0 auto', 'display:flex',
      'gap:16px', 'align-items:center', 'flex-wrap:wrap',
      'justify-content:space-between'
    ]);

    var text = document.createElement('div');
    text.className = 'consent-banner-text';
    setStyle(text, ['flex:1 1 320px', 'min-width:260px']);
    text.innerHTML =
      'Usamos o Microsoft Clarity, para entender como o site é usado, e o Google Ads, ' +
      'para saber se os nossos anúncios trazem visitas e instalações. ' +
      '<strong>Os dois só funcionam se você aceitar.</strong> ' +
      'Você pode mudar a escolha quando quiser, em "Cookies", no rodapé. ' +
      '<a class="consent-banner-link" href="' + POLICY_URL + '" target="_blank" rel="noopener"' +
      (PAGE_STYLED ? '' : ' style="color:#FACC15;text-decoration:underline"') + '>' +
      'Política de Privacidade</a>';

    var actions = document.createElement('div');
    actions.className = 'consent-banner-actions';
    setStyle(actions, ['display:flex', 'gap:10px', 'flex-shrink:0']);

    function makeButton(label, primary) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'consent-banner-button ' + (primary ? 'consent-banner-accept' : 'consent-banner-decline');
      b.textContent = label;
      setStyle(b, [
        'font-family:inherit', 'font-size:14px', 'font-weight:600',
        'padding:10px 18px', 'border-radius:8px', 'cursor:pointer',
        'border:' + (primary ? 'none' : '1px solid #4B5563'),
        'background:' + (primary ? '#FFC500' : 'transparent'),
        'color:' + (primary ? '#111827' : '#E5E7EB')
      ]);
      return b;
    }

    var no = makeButton('Recusar', false);
    var yes = makeButton('Aceitar', true);

    function close() {
      removeBanner(wrap);
      openBanner = null;
    }

    no.addEventListener('click', function () {
      saveChoice('declined');
      close();
      if (loaded) {
        window.clarity('consent', false);
        gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied' });
        clearCookies();
        window.location.reload();
        return;
      }
      dropQueue();
    });

    yes.addEventListener('click', function () {
      saveChoice('accepted');
      close();
      loadAll();
    });

    actions.appendChild(no);
    actions.appendChild(yes);
    inner.appendChild(text);
    inner.appendChild(actions);
    wrap.appendChild(inner);
    openBanner = wrap;

    function attach() { document.body.appendChild(wrap); }
    if (document.body) attach();
    else document.addEventListener('DOMContentLoaded', attach);
  }

  function bindCookieLinks() {
    document.querySelectorAll('.js-cookies').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        showBanner();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindCookieLinks);
  else bindCookieLinks();

  var choice = readChoice();
  if (choice === 'accepted') {
    loadAll();
  } else if (choice === 'declined') {
    dropQueue();
  } else {
    showBanner();
  }
})();
