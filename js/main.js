/* NUK — основная логика сайта */
(function () {
  'use strict';

  /* ============================================================
     Контакты — ЗАМЕНИТЕ ЗДЕСЬ (плейсхолдеры)
     ============================================================ */
  var CONTACTS = {
    telegram: { username: 'nuk_ai' },                    // без @
    email: 'hello@nuk-ai.dev',
    whatsapp: { phone: '79000000000', display: '+7 900 000-00-00' }
  };

  var STORAGE_KEY = 'nuk-lang';
  var html = document.documentElement;
  html.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var dict = window.I18N || { ru: {}, en: {} };
  var currentLang = 'ru';

  function t(key) {
    var lang = dict[currentLang] || {};
    return Object.prototype.hasOwnProperty.call(lang, key) ? lang[key] : key;
  }

  /* ============================================================
     Язык
     ============================================================ */
  function detectLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && dict[saved]) return saved;
    } catch (e) { /* localStorage недоступен */ }
    var nav = (navigator.language || 'ru').toLowerCase();
    return nav.indexOf('ru') === 0 ? 'ru' : 'en';
  }

  function applyLang(lang) {
    if (!dict[lang]) lang = 'ru';
    currentLang = lang;
    html.lang = lang;

    document.title = t('meta.title');
    var metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('meta.description'));
    var ogTitle = $('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', t('meta.title'));
    var ogDesc = $('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', t('meta.description'));

    $$('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    $$('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });

    $$('.lang__btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
    });

    syncBurgerLabel();
    refreshErrors();

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  }

  $$('.lang__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-lang'));
    });
  });

  /* ============================================================
     Шапка: фон при скролле, бургер-меню
     ============================================================ */
  var header = $('#header');
  var burger = $('#burger');

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function isMenuOpen() {
    return !!(header && header.classList.contains('nav-open'));
  }

  function syncBurgerLabel() {
    if (!burger) return;
    var key = isMenuOpen() ? 'nav.close' : 'nav.menu';
    var label = t(key);
    if (label === key) label = isMenuOpen() ? 'Закрыть меню' : 'Открыть меню';
    burger.setAttribute('aria-label', label);
  }

  function setMenu(open) {
    if (!header) return;
    header.classList.toggle('nav-open', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
    syncBurgerLabel();
  }

  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!isMenuOpen());
    });
  }

  $$('.nav a').forEach(function (link) {
    link.addEventListener('click', function () { setMenu(false); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isMenuOpen()) {
      setMenu(false);
      if (burger) burger.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (!isMenuOpen()) return;
    if (header && !header.contains(e.target)) setMenu(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 960 && isMenuOpen()) setMenu(false);
  });

  /* ============================================================
     Контакты из конфигурации
     ============================================================ */
  function hydrateContacts() {
    var tgLink = $('[data-contact-link="telegram"]');
    var tgValue = $('[data-contact-value="telegram"]');
    if (tgLink) tgLink.setAttribute('href', 'https://t.me/' + CONTACTS.telegram.username);
    if (tgValue) tgValue.textContent = '@' + CONTACTS.telegram.username;

    var mailLink = $('[data-contact-link="email"]');
    var mailValue = $('[data-contact-value="email"]');
    if (mailLink) mailLink.setAttribute('href', 'mailto:' + CONTACTS.email);
    if (mailValue) mailValue.textContent = CONTACTS.email;

    var waLink = $('[data-contact-link="whatsapp"]');
    var waValue = $('[data-contact-value="whatsapp"]');
    if (waLink) waLink.setAttribute('href', 'https://wa.me/' + CONTACTS.whatsapp.phone);
    if (waValue) waValue.textContent = CONTACTS.whatsapp.display;
  }
  hydrateContacts();

  /* ============================================================
     Год в подвале
     ============================================================ */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ============================================================
     Появление секций при скролле
     ============================================================ */
  var revealEls = $$('.reveal');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ============================================================
     Активный пункт навигации
     ============================================================ */
  var navLinks = $$('.nav__link');
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.charAt(0) === '#' ? document.getElementById(id.slice(1)) : null;
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + id);
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ============================================================
     Форма обратной связи (без сервера)
     ============================================================ */
  var form = $('#contact-form');
  var statusEl = $('#form-status');

  var fields = {};
  if (form) {
    fields = {
      name: {
        input: $('#name'),
        error: $('#name-error'),
        errKey: 'form.err.name',
        validate: function (v) { return v.trim().length > 0; }
      },
      contact: {
        input: $('#contact'),
        error: $('#contact-error'),
        errKey: 'form.err.contact',
        validate: function (v) { return v.trim().length > 0; }
      },
      message: {
        input: $('#message'),
        error: $('#message-error'),
        errKey: 'form.err.message',
        validate: function (v) { return v.trim().length >= 10; }
      }
    };
  }

  function validateField(key, show) {
    var f = fields[key];
    if (!f || !f.input) return true;
    var ok = f.validate(f.input.value);
    var wrap = f.input.closest('.field');
    if (wrap) wrap.classList.toggle('invalid', !ok);
    f.input.setAttribute('aria-invalid', String(!ok));
    if (f.error) {
      if (ok) f.error.textContent = '';
      else if (show) f.error.textContent = t(f.errKey);
    }
    return ok;
  }

  function refreshErrors() {
    Object.keys(fields).forEach(function (key) {
      var f = fields[key];
      if (!f || !f.input) return;
      var wrap = f.input.closest('.field');
      if (wrap && wrap.classList.contains('invalid')) validateField(key, true);
    });
  }

  Object.keys(fields).forEach(function (key) {
    var f = fields[key];
    if (!f.input) return;
    f.input.addEventListener('input', function () {
      var wrap = f.input.closest('.field');
      if (wrap && wrap.classList.contains('invalid')) validateField(key, true);
    });
  });

  function setStatus(message, isError) {
    if (!statusEl) return;
    statusEl.textContent = message || '';
    statusEl.classList.toggle('is-error', !!isError);
  }

  function buildMessage() {
    return t('form.template')
      .replace('{name}', fields.name.input.value.trim())
      .replace('{message}', fields.message.input.value.trim())
      .replace('{contact}', fields.contact.input.value.trim());
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function handleSend(type) {
    setStatus('', false);

    var firstInvalid = null;
    Object.keys(fields).forEach(function (key) {
      var ok = validateField(key, true);
      if (!ok && !firstInvalid) firstInvalid = fields[key].input;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    var text = buildMessage();

    if (type === 'telegram') {
      window.open('https://t.me/' + CONTACTS.telegram.username, '_blank', 'noopener,noreferrer');
      copyText(text).then(function (ok) {
        setStatus(t(ok ? 'form.tgNote' : 'form.copyError'), !ok);
      });
    } else if (type === 'whatsapp') {
      var waUrl = 'https://wa.me/' + CONTACTS.whatsapp.phone + '?text=' + encodeURIComponent(text);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } else if (type === 'email') {
      var mailUrl = 'mailto:' + CONTACTS.email +
        '?subject=' + encodeURIComponent(t('form.mailSubject')) +
        '&body=' + encodeURIComponent(text);
      window.location.href = mailUrl;
    } else if (type === 'copy') {
      copyText(text).then(function (ok) {
        setStatus(t(ok ? 'form.copied' : 'form.copyError'), !ok);
      });
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $$('[data-send]', form).forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleSend(btn.getAttribute('data-send'));
      });
    });
  }

  /* ============================================================
     Старт
     ============================================================ */
  applyLang(detectLang());
})();
