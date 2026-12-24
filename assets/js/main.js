/* ============================================================
   СайтСмит — студия сайтов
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

  /* ---------- Витрина «Примеры работ»: разворачивание ---------- */
  var workToggle = $('#workToggle');
  var workGallery = $('#workGallery');

  if (workToggle && workGallery) {
    workToggle.addEventListener('click', function () {
      var open = !workGallery.classList.contains('is-open');
      workGallery.classList.toggle('is-open', open);
      workToggle.classList.toggle('is-open', open);
      workToggle.setAttribute('aria-expanded', open ? 'true' : 'false');

      if (open) {
        window.setTimeout(function () {
          workGallery.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
        }, prefersReduced ? 0 : 140);
      }
    });
  }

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
  var MAX_URL = 'https://max.ru/u/f9LHodD0cOK4_t0NqBZ_YVcwKs9guDmq-vQzevhD-WN1w2qOTQJVZOSrmBg';
  var EMAIL = 'hhffcgubv@gmail.com';

  /* ---------- Слайдер услуг и чипсы бюджета в форме ---------- */
  var fTypeInput = $('#fType');
  var fBudgetInput = $('#fBudget');
  var typeRadios = $$('input[name="typeChoice"]');
  var budgetRadios = $$('input[name="budgetChoice"]');

  function setTypeValue(value) {
    var matched = null;
    typeRadios.forEach(function (radio) {
      radio.checked = radio.value === value;
      if (radio.checked) matched = radio;
    });
    if (!matched) return;
    if (fTypeInput) fTypeInput.value = value;
    var chip = matched.closest('.type-chip');
    var track = matched.closest('.type-slider__track');
    if (chip && track) {
      var left = chip.offsetLeft - track.clientWidth / 2 + chip.offsetWidth / 2;
      track.scrollTo({ left: left, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }

  function setBudgetValue(value) {
    var matched = false;
    budgetRadios.forEach(function (radio) {
      radio.checked = radio.value === value;
      if (radio.checked) matched = true;
    });
    if (matched && fBudgetInput) fBudgetInput.value = value;
  }

  typeRadios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (radio.checked && fTypeInput) fTypeInput.value = radio.value;
    });
  });
  budgetRadios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (radio.checked && fBudgetInput) fBudgetInput.value = radio.value;
    });
  });

  $$('.type-slider__nav').forEach(function (button) {
    button.addEventListener('click', function () {
      var slider = button.closest('.type-slider');
      var track = slider ? slider.querySelector('.type-slider__track') : null;
      if (!track) return;
      var dir = Number(button.getAttribute('data-slide-dir')) || 1;
      var step = Math.max(250, track.clientWidth * 0.72);
      track.scrollBy({ left: dir * step, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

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
        if (fTypeInput) fTypeInput.value = (typeRadios.filter(function (r) { return r.checked; })[0] || {}).value || 'Лендинг';
        if (fBudgetInput) fBudgetInput.value = (budgetRadios.filter(function (r) { return r.checked; })[0] || {}).value || 'Пока не определён';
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
      var contact = $('#contact');

      if (value) setTypeValue(value);

      if (contact) {
        contact.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }

      window.setTimeout(function () {
        var nameField = $('#fName');
        if (nameField) nameField.focus({ preventScroll: true });
      }, prefersReduced ? 0 : 520);
    });
  });
  /* ---------- Hero: карусель живых кейсов ---------- */
  var heroMock = $('#heroMock');

  if (heroMock) {
    var slides = $$('.mock__slide', heroMock);
    var slideTabs = $$('.mock__tab', heroMock);
    var mockUrl = $('#mockUrl');
    var slideIndex = 0;
    var slideTimer = null;
    var slidePaused = false;

    var showSlide = function (index) {
      slideIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === slideIndex);
      });
      slideTabs.forEach(function (tab, i) {
        var active = i === slideIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (mockUrl) mockUrl.textContent = slides[slideIndex].getAttribute('data-url') || '';
    };

    var stopSlides = function () {
      if (slideTimer) {
        window.clearInterval(slideTimer);
        slideTimer = null;
      }
    };

    var startSlides = function () {
      stopSlides();
      if (prefersReduced || slides.length < 2) return;
      slideTimer = window.setInterval(function () {
        if (!slidePaused) showSlide(slideIndex + 1);
      }, 5200);
    };

    slideTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        showSlide(Number(tab.getAttribute('data-slide')) || 0);
        startSlides();
      });
    });

    heroMock.addEventListener('mouseenter', function () { slidePaused = true; });
    heroMock.addEventListener('mouseleave', function () { slidePaused = false; });
    heroMock.addEventListener('focusin', function () { slidePaused = true; });
    heroMock.addEventListener('focusout', function () { slidePaused = false; });

    showSlide(0);
    startSlides();
  }

  /* ---------- Калькулятор стоимости ---------- */
  var calc = $('#calc');

  if (calc) {
    var CALC_TYPES = {
      landing: { name: 'Лендинг', base: 3000, days: 2, perPage: 1000, units: ['страница', 'страницы', 'страниц'] },
      corporate: { name: 'Корпоративный сайт на CMS', base: 5000, days: 4, perPage: 1000, units: ['страница', 'страницы', 'страниц'] },
      shop: { name: 'Интернет-магазин', base: 15000, days: 10, perPage: 1500, units: ['страница', 'страницы', 'страниц'] },
      app: { name: 'Веб-приложение', base: 30000, days: 30, perPage: 3000, units: ['экран', 'экрана', 'экранов'] }
    };

    var pagesInput = $('#calcPages');
    var pagesOut = $('#calcPagesOut');
    var calcMin = $('#calcMin');
    var calcMax = $('#calcMax');
    var calcTerm = $('#calcTerm');
    var calcList = $('#calcList');
    var calcCta = $('#calcCta');

    var plural = function (n, forms) {
      var abs = Math.abs(n) % 100;
      var last = abs % 10;
      if (abs > 10 && abs < 20) return forms[2];
      if (last > 1 && last < 5) return forms[1];
      if (last === 1) return forms[0];
      return forms[2];
    };

    var formatNumber = function (value) {
      return new Intl.NumberFormat('ru-RU').format(value);
    };

    var roundTo = function (value, step) {
      return Math.round(value / step) * step;
    };

    var getType = function () {
      var checked = calc.querySelector('input[name="calcType"]:checked');
      return CALC_TYPES[checked ? checked.value : 'landing'];
    };

    var getExtras = function () {
      return $$('input[name="calcExtra"]:checked', calc).map(function (input) {
        var label = input.closest('.opt');
        return {
          name: label ? label.querySelector('span').textContent.trim() : input.value,
          price: Number(input.getAttribute('data-price')) || 0,
          discount: Number(input.getAttribute('data-discount')) || 0,
          days: Number(input.getAttribute('data-days')) || 0
        };
      });
    };

    var renderCalc = function () {
      var type = getType();
      var pages = Number(pagesInput.value);
      var extras = getExtras();
      var urgencyInput = calc.querySelector('input[name="calcUrgency"]:checked');
      var urgent = urgencyInput && urgencyInput.value === 'fast';

      var extraSum = extras.reduce(function (sum, item) { return sum + item.price; }, 0);
      var discountSum = extras.reduce(function (sum, item) { return sum + item.discount; }, 0);
      var extraDays = extras.reduce(function (sum, item) { return sum + item.days; }, 0);
      var pageCost = (pages - 1) * type.perPage;

      var base = Math.max(type.base + pageCost + extraSum - discountSum, 1000);
      if (urgent) base = Math.round(base * 1.3);

      var min = roundTo(base, 1000);
      var max = roundTo(base * 1.25, 1000);

      var days = type.days + Math.ceil(extraDays * 0.8) + Math.ceil((pages - 1) / 3);
      if (urgent) days = Math.ceil(days * 0.75);
      var daysMax = Math.ceil(days * 1.4);

      calcMin.textContent = formatNumber(min);
      calcMax.textContent = formatNumber(max);
      calcTerm.textContent = days + '–' + daysMax + ' ' + plural(daysMax, ['день', 'дня', 'дней']);

      var items = [type.name + ' · ' + pages + ' ' + plural(pages, type.units)];
      extras.forEach(function (item) { items.push(item.name); });
      if (urgent) items.push('Срочная разработка');
      items.push('Адаптив, SEO-база и аналитика');

      calcList.innerHTML = items.map(function (text) { return '<li>' + text + '</li>'; }).join('');

      var percent = ((pages - 1) / (Number(pagesInput.max) - 1)) * 100;
      pagesInput.style.setProperty('--fill', percent + '%');
      if (pagesOut) pagesOut.textContent = String(pages);

      if (calcCta) {
        calcCta.setAttribute('data-min', String(min));
        calcCta.setAttribute('data-max', String(max));
        calcCta.setAttribute('data-summary', items.join(' · ') + ' — ' + formatNumber(min) + '–' + formatNumber(max) + ' ₽, срок ' + days + '–' + daysMax + ' ' + plural(daysMax, ['день', 'дня', 'дней']));
      }
    };

    calc.addEventListener('input', renderCalc);
    calc.addEventListener('change', renderCalc);
    renderCalc();

    if (calcCta) {
      calcCta.addEventListener('click', function () {
        var summary = calcCta.getAttribute('data-summary') || '';
        var min = Number(calcCta.getAttribute('data-min')) || 0;
        var budgetSelect = $('#fBudget');
        var about = $('#fAbout');
        var contact = $('#contact');

        var mapping = {
          landing: 'Лендинг',
          corporate: 'Лендинг на CMS (WordPress / Bitrix)',
          shop: 'Интернет-магазин',
          app: 'B2B / сложный веб-проект'
        };
        var desired = mapping[(calc.querySelector('input[name="calcType"]:checked') || {}).value] || 'Лендинг';
        setTypeValue(desired);

        if (budgetSelect) {
          var budget = min < 5000 ? 'До 5 000 ₽'
            : min < 15000 ? '5 000–15 000 ₽'
              : min < 50000 ? '15 000–50 000 ₽'
                : min < 200000 ? '50 000–200 000 ₽'
                  : 'Более 200 000 ₽';
          setBudgetValue(budget);
        }

        if (about && !about.value.trim()) {
          about.value = 'Расчёт с сайта: ' + summary;
        }

        if (contact) contact.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
        window.setTimeout(function () {
          var nameField = $('#fName');
          if (nameField) nameField.focus({ preventScroll: true });
        }, prefersReduced ? 0 : 520);
      });
    }
  }

  /* ---------- Липкая панель на мобильных ---------- */
  var ctaBar = $('#ctaBar');
  var contactSection = $('#contact');

  if (ctaBar) {
    var hideBarNearContact = false;

    var updateCtaBar = function () {
      var y = window.scrollY || window.pageYOffset;
      var visible = y > 640 && !hideBarNearContact;
      ctaBar.classList.toggle('is-visible', visible);
    };

    if (contactSection && 'IntersectionObserver' in window) {
      var contactObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          hideBarNearContact = entry.isIntersecting;
          updateCtaBar();
        });
      }, { threshold: 0.12 });

      contactObserver.observe(contactSection);
    }

    window.addEventListener('scroll', updateCtaBar, { passive: true });
    updateCtaBar();
  }
})();
