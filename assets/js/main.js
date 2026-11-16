/* ============================================================
   Даниил Рыбьяков — сайты под ключ
   Vanilla JS, no dependencies.
   ============================================================ */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Год в подвале ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Шапка: фон и прогресс скролла ---------- */
  var header = $('#header');
  var scrollBar = $('#scrollBar');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 12);

    if (scrollBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var progress = max > 0 ? Math.min(1, y / max) : 0;
      scrollBar.style.width = (progress * 100).toFixed(2) + '%';
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  var burger = $('#burger');
  var mobileMenu = $('#mobileMenu');
  var closeTimer = null;

  function openMenu() {
    if (!mobileMenu || !burger) return;
    window.clearTimeout(closeTimer);
    mobileMenu.hidden = false;
    // Форсируем reflow, чтобы transition сработал от исходного состояния
    // (requestAnimationFrame в фоновых вкладках и iframe может не вызываться).
    void mobileMenu.offsetHeight;
    mobileMenu.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('is-locked');
  }

  function closeMenu(immediate) {
    if (!mobileMenu || !burger) return;
    mobileMenu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('is-locked');
    if (immediate) {
      mobileMenu.hidden = true;
    } else {
      closeTimer = window.setTimeout(function () {
        if (!mobileMenu.classList.contains('is-open')) mobileMenu.hidden = true;
      }, 320);
    }
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      if (burger.getAttribute('aria-expanded') === 'true') {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    $$('a', mobileMenu).forEach(function (link) {
      link.addEventListener('click', function () { closeMenu(false); });
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMenu(false);
        burger.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && mobileMenu.classList.contains('is-open')) {
        closeMenu(true);
      }
    });
  }

  /* ---------- Анимация появления блоков ---------- */
  var revealItems = $$('.reveal');

  if ('IntersectionObserver' in window && !prefersReduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? $$('.reveal', el.parentElement) : [];
        var index = siblings.indexOf(el);
        el.style.transitionDelay = (index > 0 ? Math.min(index, 6) * 70 : 0) + 'ms';
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Подсветка активного пункта меню ---------- */
  var navLinks = $$('.nav a');
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ---------- Фильтр кейсов ---------- */
  var filters = $$('.filter');
  var cases = $$('.case');

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');

      filters.forEach(function (b) {
        var isActive = b === button;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      cases.forEach(function (card) {
        var matches = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  /* ---------- Бегущая строка: дублируем элементы для плавного цикла ---------- */
  $$('.stack__track').forEach(function (track) {
    var copy = track.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    while (copy.firstChild) track.appendChild(copy.firstChild);
  });

  /* ---------- Мягкое свечение за курсором в hero ---------- */
  var hero = $('#hero');
  var glow = $('#heroGlow');
  var canHover = window.matchMedia('(pointer: fine)').matches;

  if (hero && glow && canHover && !prefersReduced) {
    var raf = null;
    var targetX = 0;
    var targetY = 0;

    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      targetX = (e.clientX - rect.width / 2 - rect.left) * 0.06;
      targetY = (e.clientY - rect.height / 2 - rect.top) * 0.06;

      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        glow.style.setProperty('--glow-x', targetX.toFixed(1) + 'px');
        glow.style.setProperty('--glow-y', targetY.toFixed(1) + 'px');
        raf = null;
      });
    });
  }

  /* ---------- Уведомления и копирование ---------- */
  var toast = $('#toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-shown');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-shown');
    }, 3200);
  }

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();

    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  $$('[data-copy]').forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy') || '';
      copyText(value).then(function (ok) {
        showToast(ok ? 'Скопировано: ' + value : 'Не удалось скопировать — выделите вручную');
      });
    });
  });

  /* ---------- Политика конфиденциальности ---------- */
  var privacyDialog = $('#privacyDialog');

  if (privacyDialog) {
    $$('[data-open-privacy]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (typeof privacyDialog.showModal === 'function') {
          privacyDialog.showModal();
        } else {
          privacyDialog.setAttribute('open', '');
        }
      });
    });

    $$('[data-close-privacy]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (typeof privacyDialog.close === 'function') {
          privacyDialog.close();
        } else {
          privacyDialog.removeAttribute('open');
        }
      });
    });

    privacyDialog.addEventListener('click', function (e) {
      if (e.target === privacyDialog) privacyDialog.close();
    });
  }

  /* ---------- Форма заявки ---------- */
  var form = $('#briefForm');
  var result = $('#formResult');
  var resultText = $('#resultText');
  var sendTg = $('#sendTg');
  var sendMail = $('#sendMail');
  var copyResult = $('#copyResult');
  var resetForm = $('#resetForm');

  var TELEGRAM_URL = 'https://t.me/danilRyDeveloperFullStack';
  var EMAIL = 'hhffcgubv@gmail.com';

  function setError(input, message) {
    var field = input.closest('.field');
    var error = document.querySelector('[data-error-for="' + input.id + '"]');

    if (field) field.classList.toggle('has-error', Boolean(message));
    if (error) {
      error.textContent = message || '';
      error.classList.toggle('is-shown', Boolean(message));
    }
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[a-zа-я]{2,}$/i.test(value);
  }

  function isTelegram(value) {
    return /^@[a-z0-9_]{4,32}$/i.test(value);
  }

  function validate() {
    var name = $('#fName');
    var contact = $('#fContact');
    var agree = $('#fAgree');
    var firstInvalid = null;

    if (!name.value.trim() || name.value.trim().length < 2) {
      setError(name, 'Напишите, как к вам обращаться');
      firstInvalid = firstInvalid || name;
    } else {
      setError(name, '');
    }

    var contactValue = contact.value.trim();
    if (!contactValue) {
      setError(contact, 'Оставьте Telegram или email для ответа');
      firstInvalid = firstInvalid || contact;
    } else if (!isEmail(contactValue) && !isTelegram(contactValue)) {
      setError(contact, 'Укажите @username в Telegram или email вида mail@example.ru');
      firstInvalid = firstInvalid || contact;
    } else {
      setError(contact, '');
    }

    var agreeError = document.querySelector('[data-error-for="fAgree"]');
    if (!agree.checked) {
      if (agreeError) {
        agreeError.textContent = 'Нужно согласие на обработку данных';
        agreeError.classList.add('is-shown');
      }
      firstInvalid = firstInvalid || agree;
    } else if (agreeError) {
      agreeError.textContent = '';
      agreeError.classList.remove('is-shown');
    }

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
      return false;
    }
    return true;
  }

  function buildBrief() {
    var name = $('#fName').value.trim();
    var contact = $('#fContact').value.trim();
    var type = $('#fType').value;
    var budget = $('#fBudget').value;
    var about = $('#fAbout').value.trim();

    var lines = [
      'Заявка с сайта — разработка сайта',
      '',
      'Имя: ' + name,
      'Связь: ' + contact,
      'Что нужно: ' + type,
      'Бюджет: ' + budget,
      'О проекте: ' + (about || '—'),
      '',
      'Отправлено: ' + new Date().toLocaleString('ru-RU')
    ];

    return lines.join('\n');
  }

  if (form && result && resultText) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;

      var brief = buildBrief();
      resultText.value = brief;

      var subject = 'Заявка на сайт — ' + $('#fName').value.trim();
      if (sendMail) {
        sendMail.setAttribute(
          'href',
          'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(brief)
        );
      }
      if (sendTg) sendTg.setAttribute('href', TELEGRAM_URL);

      form.hidden = true;
      result.hidden = false;
      resultText.focus({ preventScroll: true });
      result.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });

      copyText(brief).then(function (ok) {
        if (ok) showToast('Заявка скопирована — вставьте её в Telegram');
      });
    });

    $$('#briefForm input, #briefForm textarea, #briefForm select').forEach(function (input) {
      input.addEventListener('input', function () {
        if (input.id === 'fName' || input.id === 'fContact') setError(input, '');
      });
    });

    $('#fAgree').addEventListener('change', function () {
      var agreeError = document.querySelector('[data-error-for="fAgree"]');
      if (this.checked && agreeError) {
        agreeError.textContent = '';
        agreeError.classList.remove('is-shown');
      }
    });

    if (copyResult) {
      copyResult.addEventListener('click', function () {
        copyText(resultText.value).then(function (ok) {
          showToast(ok ? 'Текст заявки скопирован' : 'Не удалось скопировать');
        });
      });
    }

    if (sendTg) {
      sendTg.addEventListener('click', function () {
        copyText(resultText.value).then(function (ok) {
          if (ok) showToast('Текст скопирован — вставьте его в чат Telegram');
        });
      });
    }

    if (resetForm) {
      resetForm.addEventListener('click', function () {
        form.reset();
        result.hidden = true;
        form.hidden = false;
        var nameField = $('#fName');
        nameField.focus({ preventScroll: true });
        nameField.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
      });
    }
  }

  /* ---------- Кнопки «Выбрать пакет» ---------- */
  $$('[data-package]').forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-package');
      var typeSelect = $('#fType');
      var contact = $('#contact');

      if (typeSelect && value) {
        var options = Array.prototype.slice.call(typeSelect.options).map(function (o) { return o.value; });
        if (options.indexOf(value) !== -1) typeSelect.value = value;
      }

      if (contact) {
        contact.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }

      window.setTimeout(function () {
        var nameField = $('#fName');
        if (nameField) nameField.focus({ preventScroll: true });
      }, prefersReduced ? 0 : 520);
    });
  });
})();
