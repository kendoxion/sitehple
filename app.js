/* ==========================================================================
   ХПЛЕ // 1975 — Core Interactive Engine, Lenis & GSAP ScrollTrigger
   ========================================================================== */

(function initApp() {
  'use strict';

  /* ------------------------------------------------------------------------
     1. STRUCTURED CATALOG DATA (ALL 8 PROFESSIONS)
     ------------------------------------------------------------------------ */
  const PROFESSIONS = [
    {
      id: 'pc-electromechanic',
      code: 'КОД 7241',
      title: 'Електромеханік з ремонту та обслуговування лічильно-обчислювальних машин',
      bases: ['9', '11'],
      baseLabel: 'Після 9 та 11 класу',
      duration: '3 роки (після 9 кл.) / 1,5 роки (після 11 кл.)',
      icon: 'cpu',
      shortDesc: 'Архітектура ПК, діагностика материнських плат, локальні мережі та серверне обладнання.',
      summary: 'Комплексна інженерно-технічна підготовка спеціалістів з апаратного ремонту комп\'ютерних систем, мікросхемотехніки обчислювальної техніки та адміністрування локальних мереж.',
      skills: [
        'Апаратна діагностика материнських плат, блоків живлення та відеокарт',
        'Збірка, модернізація та тестування робочих станцій і серверів',
        'Монтаж структурованих кабельних систем та налаштування маршрутизаторів',
        'Встановлення, резервування та відновлення операційних систем і BIOS/UEFI',
      ],
      equipment: 'Пости апаратної діагностики POST-картами, інфрачервоні та термоповітряні паяльні станції, мережеві тестери, серверні стійки та комутаційне обладнання.',
      careers: ['Сервісні центри IT', 'Системний технік', 'Інженер локальних мереж', 'Техпідтримка підприємств'],
    },
    {
      id: 'auto-diagnostics-master',
      code: 'КОД 7241',
      title: 'Майстер з діагностики та налагодження електронного устаткування автомобільних засобів',
      bases: ['11'],
      baseLabel: 'Після 11 класу',
      duration: '1,5 роки (після 11 класу)',
      icon: 'gauge',
      shortDesc: 'Комп\'ютерна діагностика авто, CAN-шини, датчики, електронні блоки керування.',
      summary: 'Підготовка висококваліфікованих діагностів бортової електроніки сучасних автомобілів: від читання кодів несправностей до осцилографічного аналізу сигналів датчиків та шин даних.',
      skills: [
        'Комп\'ютерна діагностика електронних блоків керування (ECU, ABS, SRS, BCM)',
        'Аналіз цифрових шин передачі даних CAN, LIN та FlexRay',
        'Перевірка датчиків двигуна, паливної апаратури та систем запалювання мотор-тестером',
        'Пошук прихованих несправностей у бортових мережах за електричними схемами',
      ],
      equipment: 'Мультимарочні діагностичні сканери OBD-II, автомобільні багатоканальні осцилографи, лабораторні стенди систем упорскування та бортової автоматики.',
      careers: ['Офіційні дилерські СТО', 'Автодіагност-електронщик', 'Спеціаліст з автоелектроніки', 'Власна діагностична студія'],
    },
    {
      id: 'radio-mechanic',
      code: 'КОД 7243',
      title: 'Радіомеханік з обслуговування та ремонту радіотелевізійної апаратури',
      bases: ['9'],
      baseLabel: 'Після 9 класу',
      duration: '3 роки (після 9 класу)',
      icon: 'radio',
      shortDesc: 'Схемотехніка, робота з осцилографом, паяльні станції, ремонт сучасної аудіо- та відеотехніки.',
      summary: 'Фундаментальна школа електроніки та схемотехніки: читання принципових схем, компонентна діагностика, паяння SMD/BGA-елементів та відновлення сучасної цифрової апаратури.',
      skills: [
        'Аналіз аналогових і цифрових електронних схем та імпульсних блоків живлення',
        'Прецизійне паяння SMD-компонентів і мікросхем під мікроскопом',
        'Вимірювання сигналів цифровим осцилографом, мультиметром та ESR-метром',
        'Діагностика й ремонт LED/OLED-панелей, підсилювачів, аудіосистем та побутової електроніки',
      ],
      equipment: 'Цифрові запам\'ятовуючі осцилографи, термоповітряні паяльні станції, генератори сигналів, лабораторні джерела живлення та бінокулярні мікроскопи.',
      careers: ['Сервіс-інженер електроніки', 'Монтажник РЕА на виробництві', 'Майстер компонентного ремонту', 'Спеціаліст аудіо/відео систем'],
    },
    {
      id: 'security-electrician',
      code: 'КОД 7244',
      title: 'Електромонтер охоронно-пожежної сигналізації',
      bases: ['9'],
      baseLabel: 'Після 9 класу',
      duration: '3 роки (після 9 класу)',
      icon: 'shield-alert',
      shortDesc: 'Системи відеоспостереження, контроль доступу, розумні охоронні комплекси.',
      summary: 'Проєктування, монтаж та пусконалагодження сучасних слабкострумових систем безпеки, IP-відеоспостереження, протипожежного захисту та контролю доступу на комерційних і житлових об\'єктах.',
      skills: [
        'Монтаж та програмування приймально-контрольних приладів охоронної і пожежної сигналізації',
        'Налаштування систем IP-відеоспостереження, відеореєстраторів та PoE-мереж',
        'Встановлення систем контролю й управління доступом (СКУД), електромагнітних замків і домофонів',
        'Тестування шлейфів сигналізації, резервного живлення та бездротових датчиків',
      ],
      equipment: 'Навчальні стенди охоронно-пожежних централей, IP-камери, біометричні та RFID-зчитувачі, прилади тестування слабкострумових ліній.',
      careers: ['Інженер систем безпеки', 'Монтажник СКУД та відеонагляду', 'Охоронні компанії', 'Інтегратор систем розумного дому'],
    },
    {
      id: 'auto-electrician',
      code: 'КОД 7241',
      title: 'Слюсар-електрик з ремонту електроустаткування (автоелектрик)',
      bases: ['11'],
      baseLabel: 'Після 11 класу',
      duration: '1,5 роки (після 11 класу)',
      icon: 'zap',
      shortDesc: 'Силові ланцюги, стартери, генератори, проводка сучасного транспорту.',
      summary: 'Практична підготовка майстрів з ремонту силового електроустаткування легкового, комерційного та спеціалізованого транспорту: від генераторів і стартерів до повної ревізії джгутів проводки.',
      skills: [
        'Діагностика, розбирання та ремонт генераторів, стартерів і систем заряджання',
        'Виявлення коротких замикань, обривів та витоків струму в силових ланцюгах 12V/24V',
        'Відновлення джгутів електропроводки, реле, систем освітлення та клімат-контролю',
        'Встановлення додаткового електрообладнання та систем запуску транспорту',
      ],
      equipment: 'Стенди навантажувальної перевірки генераторів і стартерів, струмові кліщі, тепловізори, кабельні тестери та діючі агрегати автоелектрики.',
      careers: ['Автоелектрик СТО', 'Агрегатний майстер стартерів/генераторів', 'Автотранспортні підприємства', 'Сервіс спецтехніки'],
    },
    {
      id: 'telecom-operator',
      code: 'КОД 4229',
      title: 'Оператор електронно-комунікаційних послуг',
      bases: ['11'],
      baseLabel: 'Після 11 класу',
      duration: '1,5 роки (після 11 класу)',
      icon: 'radio-tower',
      shortDesc: 'Телекомунікації, цифрові сервіси, клієнтська та технічна підтримка.',
      summary: 'Підготовка фахівців для сфери сучасних телекомунікацій, цифрових сервісів, контакт-центрів та операторів зв\'язку з акцентом на технічну грамотність та роботу з інформаційними системами.',
      skills: [
        'Обслуговування абонентів телекомунікаційних мереж та цифрових платформ',
        'Робота з CRM-системами, електронною документацією та базами даних',
        'Первинна діагностика інтернет-з\'єднань, VoIP-телефонії та клієнтського обладнання',
        'Ділова комунікація, обробка технічних інцидентів та маршрутизація заявок',
      ],
      equipment: 'Комп\'ютеризовані робочі місця, навчальні CRM та хелпдеск-тренажери, симулятори VoIP-телефонії та мережевого адміністрування.',
      careers: ['Телеком-провайдери', 'Спеціаліст техпідтримки (HelpDesk)', 'Оператор цифрових сервісів', 'Поштово-логістичні компанії'],
    },
    {
      id: 'refrigeration-electromechanic',
      code: 'КОД 7241',
      title: 'Електромеханік торговельного та холодильного устаткування',
      bases: ['9', '11'],
      baseLabel: 'Після 9 та 11 класу',
      duration: '3 роки (після 9 кл.) / 1,5 роки (після 11 кл.)',
      icon: 'thermometer-snowflake',
      shortDesc: 'Промислові системи охолодження, автоматика, контролери.',
      summary: 'Інженерно-технічна підготовка спеціалістів з монтажу, автоматизації та сервісного обслуговування комерційних і промислових холодильних установок, компресорних агрегатів і електронних контролерів.',
      skills: [
        'Діагностика холодильного контуру, вакуумування, паяння мідних трубопроводів і заправка холодоагентом',
        'Налаштування електронних контролерів температури, реле тиску та частотних перетворювачів',
        'Обслуговування компресорів, конденсаторів, випарників та силових щитів автоматики',
        'Пусконалагодження холодильних камер, торговельних вітрин і чилерів',
      ],
      equipment: 'Манометричні колектори, вакуумні насоси, газові пости паяння міді, течошукачі, навчальні холодильні агрегати та цифрові контролери.',
      careers: ['Сервіс промислового холоду', 'Харчові виробництва та агрокомплекси', 'Торговельні мережі', 'Інженер холодильної автоматики'],
    },
    {
      id: 'hvac-installer',
      code: 'КОД 7233',
      title: 'Монтажник систем вентиляції та кондиціонування',
      bases: ['9', '11'],
      baseLabel: 'Після 9 та 11 класу',
      duration: '3 роки (після 9 кл.) / 1,5 роки (після 11 кл.)',
      icon: 'wind',
      shortDesc: 'Кліматичні інженерні системи, монтаж та обслуговування.',
      summary: 'Підготовка кваліфікованих монтажників сучасних кліматичних та вентиляційних систем: від побутових інверторних спліт-систем до промислових припливно-витяжних установок із рекуперацією.',
      skills: [
        'Читання інженерних креслень HVAC-систем та трасування повітропроводів',
        'Монтаж, вальцювання трас та запуск інверторних і мультизональних VRF-систем',
        'Балансування повітряних потоків, встановлення рекуператорів та теплових насосів',
        'Регламентна діагностика, чищення та налаштування автоматики мікроклімату',
      ],
      equipment: 'Діючі стенди спліт-систем і припливно-витяжної вентиляції, анемометри, вакуумно-заправні комплекти, інструмент обробки мідних магістралей.',
      careers: ['Кліматичні інжинірингові компанії', 'Монтажник HVAC та теплових насосів', 'Експлуатація бізнес-центрів', 'Власна монтажна бригада'],
    },
  ];

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  let activeFilter = 'all';
  let activeDossierProfession = null;
  let lastFocusedTrigger = null;

  /* ------------------------------------------------------------------------
     2. INITIALIZE LUCIDE ICONS
     ------------------------------------------------------------------------ */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ------------------------------------------------------------------------
     3. RENDER PROFESSIONS GRID & FILTER TABS
     ------------------------------------------------------------------------ */
  const gridEl = document.getElementById('professions-grid');
  const tabs = Array.from(document.querySelectorAll('.tesla-tab'));
  const tabIndicator = document.getElementById('tab-indicator');

  function updateTabCounts() {
    const countAll = PROFESSIONS.length;
    const count9 = PROFESSIONS.filter((p) => p.bases.includes('9')).length;
    const count11 = PROFESSIONS.filter((p) => p.bases.includes('11')).length;

    tabs.forEach((tab) => {
      const f = tab.dataset.filter;
      const badge = tab.querySelector('.tab-count');
      if (!badge) return;
      if (f === 'all') badge.textContent = String(countAll);
      if (f === '9') badge.textContent = String(count9);
      if (f === '11') badge.textContent = String(count11);
    });
  }

  function positionTabIndicator(activeBtn, springAnimate = false) {
    if (!tabIndicator || !activeBtn) return;
    const targetW = `${activeBtn.offsetWidth}px`;
    const targetX = `translateX(${activeBtn.offsetLeft - 4}px)`;

    if (springAnimate && !prefersReduced && window.Motion && typeof window.Motion.animate === 'function') {
      window.Motion.animate(
        tabIndicator,
        { width: targetW, transform: targetX },
        { type: 'spring', stiffness: 440, damping: 34, mass: 0.85 }
      );
    } else {
      tabIndicator.style.width = targetW;
      tabIndicator.style.transform = targetX;
    }
  }

  function renderProfessions(filter = 'all', animate = false) {
    if (!gridEl) return;
    activeFilter = filter;

    const filtered = filter === 'all'
      ? PROFESSIONS
      : PROFESSIONS.filter((p) => p.bases.includes(filter));

    gridEl.innerHTML = filtered
      .map((prof) => {
        return `
          <button
            type="button"
            class="profession-card"
            data-prof-id="${prof.id}"
            aria-haspopup="dialog"
            aria-label="${prof.title} — відкрити деталі спеціальності"
          >
            <div class="prof-card-top">
              <div class="prof-code-group">
                <span class="prof-code">
                  <span class="prof-code-dot" aria-hidden="true"></span>
                  ${prof.code}
                </span>
                <span class="prof-base-tag">${prof.baseLabel}</span>
              </div>
              <span class="prof-icon-wrap" aria-hidden="true">
                <i data-lucide="${prof.icon}"></i>
              </span>
            </div>

            <div class="prof-card-body">
              <h3 class="prof-title">${prof.title}</h3>
              <p class="prof-desc">${prof.shortDesc}</p>
            </div>

            <div class="prof-card-footer">
              <span class="prof-duration">${prof.duration}</span>
              <span class="prof-more-cta">
                Специфікація
                <i data-lucide="arrow-right" aria-hidden="true"></i>
              </span>
            </div>
          </button>
        `;
      })
      .join('');

    refreshIcons();

    if (animate && !prefersReduced) {
      const cards = gridEl.querySelectorAll('.profession-card');
      if (window.Motion && typeof window.Motion.animate === 'function') {
        window.Motion.animate(
          cards,
          { opacity: [0, 1], transform: ['translateY(10px) scale(0.985)', 'translateY(0px) scale(1)'] },
          {
            delay: window.Motion.stagger(0.03),
            type: 'spring',
            stiffness: 420,
            damping: 32,
          }
        );
      } else if (window.gsap) {
        window.gsap.fromTo(
          cards,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.26,
            stagger: 0.032,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }

    // Recalculate ScrollTrigger offsets because section 3 height changes when filtered
    if (window.ScrollTrigger) {
      window.requestAnimationFrame(() => {
        window.ScrollTrigger.refresh();
      });
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      if (filter === activeFilter) return;

      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });

      positionTabIndicator(tab, true);
      renderProfessions(filter, true);
    });
  });

  /* ------------------------------------------------------------------------
     4. PROFESSION TECHNICAL DOSSIER SLIDE-OVER DRAWER
     ------------------------------------------------------------------------ */
  const dossierDrawer = document.getElementById('dossier-drawer');
  const dossierBackdrop = document.getElementById('dossier-backdrop');
  const dossierCloseBtn = document.getElementById('dossier-close');
  const dossierApplyBtn = document.getElementById('dossier-apply-btn');

  const dossierCode = document.getElementById('dossier-code');
  const dossierBase = document.getElementById('dossier-base');
  const dossierTitle = document.getElementById('dossier-title');
  const dossierSummary = document.getElementById('dossier-summary');
  const dossierDuration = document.getElementById('dossier-duration');
  const dossierSkills = document.getElementById('dossier-skills');
  const dossierEquipment = document.getElementById('dossier-equipment');
  const dossierCareers = document.getElementById('dossier-careers');

  function openDossier(profId, triggerEl) {
    const prof = PROFESSIONS.find((p) => p.id === profId);
    if (!prof || !dossierDrawer) return;

    activeDossierProfession = prof;
    lastFocusedTrigger = triggerEl || null;

    dossierCode.textContent = prof.code;
    dossierBase.textContent = prof.baseLabel;
    dossierTitle.textContent = prof.title;
    dossierSummary.textContent = prof.summary;
    dossierDuration.textContent = prof.duration;
    dossierEquipment.textContent = prof.equipment;

    dossierSkills.innerHTML = prof.skills.map((s) => `<li>${s}</li>`).join('');
    dossierCareers.innerHTML = prof.careers
      .map((c) => `<span class="career-tag">${c}</span>`)
      .join('');

    dossierDrawer.classList.add('is-open');
    dossierBackdrop.classList.add('is-open');
    dossierDrawer.setAttribute('aria-hidden', 'false');
    dossierBackdrop.setAttribute('aria-hidden', 'false');

    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';

    window.setTimeout(() => {
      dossierCloseBtn?.focus();
    }, 100);
  }

  function closeDossier() {
    if (!dossierDrawer || !dossierDrawer.classList.contains('is-open')) return;

    dossierDrawer.classList.remove('is-open');
    dossierBackdrop.classList.remove('is-open');
    dossierDrawer.setAttribute('aria-hidden', 'true');
    dossierBackdrop.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = '';
    if (lenis) lenis.start();

    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  if (gridEl) {
    gridEl.addEventListener('click', (e) => {
      const card = e.target.closest('.profession-card');
      if (!card) return;
      openDossier(card.dataset.profId, card);
    });
  }

  dossierCloseBtn?.addEventListener('click', closeDossier);
  dossierBackdrop?.addEventListener('click', closeDossier);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDossier();
      closeMobileMenu();
    }
  });

  dossierApplyBtn?.addEventListener('click', () => {
    const selected = activeDossierProfession;
    closeDossier();
    if (!selected) return;

    // Pre-select compatible admission base & profession in the online form
    const baseRadios = document.querySelectorAll('input[name="admissionBase"]');
    const targetBase = selected.bases.length === 1 ? selected.bases[0] : null;
    if (targetBase) {
      baseRadios.forEach((r) => {
        r.checked = r.value === targetBase;
      });
      populateProfessionSelect(targetBase);
    }

    const selectEl = document.getElementById('applicant-profession');
    if (selectEl) {
      selectEl.value = selected.id;
      clearFieldError(selectEl, 'error-profession');
    }

    scrollToSection('#application-form', () => {
      document.getElementById('applicant-name')?.focus({ preventScroll: true });
    });
  });

  /* ------------------------------------------------------------------------
     5. MOBILE MENU & SMOOTH SCROLL NAVIGATION
     ------------------------------------------------------------------------ */
  const headerEl = document.getElementById('site-header');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function openMobileMenu() {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileToggle || !mobileDrawer || !mobileDrawer.classList.contains('is-open')) return;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
  }

  mobileToggle?.addEventListener('click', () => {
    const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeMobileMenu();
    else openMobileMenu();
  });

  function scrollToSection(selector, onComplete) {
    const target = document.querySelector(selector);
    if (!target) return;

    const headerHeight = headerEl ? headerEl.offsetHeight : 72;

    if (lenis && !prefersReduced) {
      lenis.scrollTo(target, {
        offset: -headerHeight + 1,
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        onComplete: () => {
          if (typeof onComplete === 'function') onComplete();
        },
      });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
      if (typeof onComplete === 'function') window.setTimeout(onComplete, 400);
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      closeMobileMenu();
      scrollToSection(href);
    });
  });

  /* ------------------------------------------------------------------------
     6. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER ORCHESTRATION
     ------------------------------------------------------------------------ */
  function initMotionSystem() {
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    // Configure Lenis Smooth Scroll
    if (typeof window.Lenis !== 'undefined' && !prefersReduced) {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
      });

      if (hasGSAP) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function rafLoop(time) {
          lenis.raf(time);
          window.requestAnimationFrame(rafLoop);
        }
        window.requestAnimationFrame(rafLoop);
      }
    }

    // Header scrolled state
    window.addEventListener('scroll', () => {
      if (!headerEl) return;
      headerEl.classList.toggle('is-scrolled', window.scrollY > 36);
    }, { passive: true });

    if (!hasGSAP) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    // A. Hero Staggered Reveal (clip-path + Y shift)
    if (!prefersReduced) {
      const heroTimeline = gsap.timeline({ defaults: { ease: 'power4.out' } });

      heroTimeline
        .fromTo(
          '.hero-telemetry',
          { opacity: 0, y: 14, clipPath: 'inset(0 0 100% 0)' },
          { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.75, clearProps: 'clipPath,transform' }
        )
        .fromTo(
          '.hero-title .line-inner',
          { yPercent: 105, clipPath: 'inset(0 0 100% 0)' },
          {
            yPercent: 0,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.95,
            stagger: 0.11,
            clearProps: 'clipPath,transform',
          },
          '-=0.48'
        )
        .fromTo(
          '.hero-subtitle',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.75, clearProps: 'transform,opacity' },
          '-=0.52'
        )
        .fromTo(
          '.hero-actions',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, clearProps: 'transform,opacity' },
          '-=0.55'
        );
    }

    // B. Section Headings Reveal (clip-path + Y shift)
    if (!prefersReduced) {
      document.querySelectorAll('.reveal-heading').forEach((heading) => {
        gsap.fromTo(
          heading,
          { y: 28, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
          {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: heading,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }

    // C. Animated Telemetry Counters (Stats HUD)
    document.querySelectorAll('.counter').forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const start = Number(el.dataset.start || 0);
      const suffix = el.dataset.suffix || '';

      if (prefersReduced) {
        el.textContent = `${target}${suffix}`;
        return;
      }

      const obj = { val: start };
      ScrollTrigger.create({
        trigger: el.closest('.stats-hud-grid') || el,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: target,
            duration: 1.55,
            ease: 'power3.out',
            onUpdate: () => {
              const rounded = Math.round(obj.val);
              el.textContent = `${rounded}${suffix}`;
            },
          });
        },
      });
    });

    // D. Smooth Dark <-> Light Section Contrast Transition (Tesla Polarity Shift)
    const profSection = document.getElementById('professions');
    if (profSection && headerEl) {
      ScrollTrigger.create({
        trigger: profSection,
        start: 'top 80px',
        end: 'bottom 80px',
        onEnter: () => {
          headerEl.setAttribute('data-theme', 'light');
          document.body.style.backgroundColor = '#F4F5F7';
        },
        onLeave: () => {
          headerEl.setAttribute('data-theme', 'dark');
          document.body.style.backgroundColor = '#090A0F';
        },
        onEnterBack: () => {
          headerEl.setAttribute('data-theme', 'light');
          document.body.style.backgroundColor = '#F4F5F7';
        },
        onLeaveBack: () => {
          headerEl.setAttribute('data-theme', 'dark');
          document.body.style.backgroundColor = '#090A0F';
        },
      });
    }

    // E. Active Nav Highlight Tracking
    const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
    ['#professions', '#laboratories', '#admission-terms', '#contacts'].forEach((secId) => {
      const secEl = document.querySelector(secId);
      const matchLink = navLinks.find((l) => l.getAttribute('href') === secId);
      if (!secEl || !matchLink) return;

      ScrollTrigger.create({
        trigger: secEl,
        start: 'top 42%',
        end: 'bottom 42%',
        onToggle: (self) => {
          if (self.isActive) {
            navLinks.forEach((l) => l.classList.remove('is-active'));
            matchLink.classList.add('is-active');
          }
        },
      });
    });

    // F. Horizontal Pinned Laboratories Slider (Desktop >= 960px via matchMedia)
    const labsWrapper = document.getElementById('labs-pin-wrapper');
    const labsTrack = document.getElementById('labs-track');
    const labsProgressFill = document.getElementById('labs-progress-fill');
    const labsCurrentIdx = document.getElementById('labs-current-idx');

    if (labsWrapper && labsTrack) {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 960px)', () => {
        const getScrollDistance = () => {
          return Math.max(0, labsTrack.scrollWidth - window.innerWidth);
        };

        const tween = gsap.to(labsTrack, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: labsWrapper,
            pin: true,
            scrub: 0.75,
            start: 'top top',
            end: () => `+=${Math.max(900, getScrollDistance() * 1.15)}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              if (labsProgressFill) {
                labsProgressFill.style.width = `${Math.max(25, Math.min(100, 25 + p * 75))}%`;
              }
              if (labsCurrentIdx) {
                const idx = Math.min(4, Math.floor(p * 3.99) + 1);
                labsCurrentIdx.textContent = `0${idx}`;
              }
            },
          },
        });

        return () => {
          tween.kill();
          gsap.set(labsTrack, { clearProps: 'transform' });
        };
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. ONLINE APPLICATION FORM & TECHNICAL TOAST
     ------------------------------------------------------------------------ */
  const formEl = document.getElementById('applicant-form');
  const nameInput = document.getElementById('applicant-name');
  const phoneInput = document.getElementById('applicant-phone');
  const profSelect = document.getElementById('applicant-profession');
  const baseRadios = Array.from(document.querySelectorAll('input[name="admissionBase"]'));
  const successPanel = document.getElementById('form-success-panel');
  const successRefId = document.getElementById('success-ref-id');
  const successReceipt = document.getElementById('success-receipt');
  const resetBtn = document.getElementById('form-reset-btn');

  const toastEl = document.getElementById('tech-toast');
  const toastTitle = document.getElementById('toast-title');
  const toastMsg = document.getElementById('toast-msg');
  const toastClose = document.getElementById('toast-close');
  let toastTimer = null;

  function showToast(title, message) {
    if (!toastEl) return;
    toastTitle.textContent = title;
    toastMsg.textContent = message;
    toastEl.classList.add('is-visible');
    toastEl.setAttribute('aria-hidden', 'false');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, 6200);
  }

  function hideToast() {
    if (!toastEl) return;
    toastEl.classList.remove('is-visible');
    toastEl.setAttribute('aria-hidden', 'true');
  }

  toastClose?.addEventListener('click', hideToast);

  function populateProfessionSelect(selectedBase) {
    if (!profSelect) return;
    const prevValue = profSelect.value;

    const matching = PROFESSIONS.filter((p) => p.bases.includes(selectedBase));
    const other = PROFESSIONS.filter((p) => !p.bases.includes(selectedBase));

    const buildOptions = (list) =>
      list
        .map((p) => `<option value="${p.id}">${p.code} — ${p.title}</option>`)
        .join('');

    profSelect.innerHTML = `
      <option value="">Оберіть технічну професію зі списку</option>
      <optgroup label="Рекомендовано для обраної бази (після ${selectedBase} класу)">
        ${buildOptions(matching)}
      </optgroup>
      ${
        other.length
          ? `<optgroup label="Інші професії ліцею">${buildOptions(other)}</optgroup>`
          : ''
      }
    `;

    if (prevValue && PROFESSIONS.some((p) => p.id === prevValue)) {
      profSelect.value = prevValue;
    }
  }

  baseRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        populateProfessionSelect(radio.value);
      }
    });
  });

  function setFieldError(inputEl, errorId, message) {
    inputEl?.classList.add('is-invalid');
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(inputEl, errorId) {
    inputEl?.classList.remove('is-invalid');
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = '';
  }

  nameInput?.addEventListener('input', () => clearFieldError(nameInput, 'error-name'));
  phoneInput?.addEventListener('input', () => clearFieldError(phoneInput, 'error-phone'));
  profSelect?.addEventListener('change', () => clearFieldError(profSelect, 'error-profession'));

  formEl?.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;
    const fullName = nameInput.value.trim();
    const rawPhone = phoneInput.value.trim();
    const digitsOnly = rawPhone.replace(/\D/g, '');
    const selectedBase = baseRadios.find((r) => r.checked)?.value || '9';
    const selectedProfId = profSelect.value;

    if (fullName.length < 3 || !/\s/.test(fullName)) {
      setFieldError(nameInput, 'error-name', 'Вкажіть ім\'я та прізвище вступника');
      isValid = false;
    } else {
      clearFieldError(nameInput, 'error-name');
    }

    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      setFieldError(phoneInput, 'error-phone', 'Введіть коректний номер телефону (наприклад, +38 097 123 45 67)');
      isValid = false;
    } else {
      clearFieldError(phoneInput, 'error-phone');
    }

    if (!selectedProfId) {
      setFieldError(profSelect, 'error-profession', 'Оберіть бажану професію зі списку');
      isValid = false;
    } else {
      clearFieldError(profSelect, 'error-profession');
    }

    if (!isValid) return;

    const profObj = PROFESSIONS.find((p) => p.id === selectedProfId);
    const serial = String(Math.floor(1000 + Math.random() * 9000));
    const refCode = `KPLE-2026-${serial}`;
    const baseText = selectedBase === '9' ? 'Після 9 класу (3 роки)' : 'Після 11 класу (1,5 роки)';

    successRefId.textContent = refCode;
    successReceipt.innerHTML = `
      <div class="receipt-row"><dt>АБІТУРІЄНТ</dt><dd>${escapeHtml(fullName)}</dd></div>
      <div class="receipt-row"><dt>ТЕЛЕФОН</dt><dd>${escapeHtml(rawPhone)}</dd></div>
      <div class="receipt-row"><dt>БАЗА ВСТУПУ</dt><dd>${baseText}</dd></div>
      <div class="receipt-row"><dt>ПРОФЕСІЯ</dt><dd>${escapeHtml(profObj ? `${profObj.code} • ${profObj.title}` : selectedProfId)}</dd></div>
    `;

    formEl.hidden = true;
    successPanel.hidden = false;
    refreshIcons();

    showToast(
      `SYS // РЕЄСТРАЦІЯ ${refCode}`,
      `Заявку для ${fullName} успішно зафіксовано приймальною комісією ХПЛЕ.`
    );
  });

  resetBtn?.addEventListener('click', () => {
    formEl.reset();
    populateProfessionSelect('9');
    successPanel.hidden = true;
    formEl.hidden = false;
    nameInput?.focus();
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     8. TESLA HERO SHOWCASE CAROUSEL + MOTION SPRING CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  function initHeroCarousel() {
    const slides = Array.from(document.querySelectorAll('#hero-slides .hero-slide'));
    const dots = Array.from(document.querySelectorAll('.hero-dot'));
    const pauseBtn = document.getElementById('hero-pause-btn');
    const copyStage = document.getElementById('hero-copy-stage');
    const telemetryEl = document.getElementById('hero-telemetry-text');
    const titleEl = document.getElementById('hero-title');
    const subtitleEl = document.getElementById('hero-subtitle');
    const heroSection = document.getElementById('hero');

    if (!slides.length || !dots.length) return;

    const SLIDE_COPY = [
      {
        telemetry: '[ ДЕРЖАВНИЙ НАВЧАЛЬНИЙ ЗАКЛАД • ЗАСНОВАНО 1975 ]',
        lines: ['Хмельницький', 'професійний ліцей', 'електроніки'],
        subtitle: 'Мікроелектроніка. Автодіагностика. Комп\'ютерні системи. Опануй реальні інженерні технології.',
      },
      {
        telemetry: '[ 01 // ЛАБОРАТОРІЯ МІКРОЕЛЕКТРОНІКИ ]',
        lines: ['Цифрові стенди', 'та реальна', 'схемотехніка'],
        subtitle: 'Осцилографи, SMD/BGA паяльні станції та компонентна діагностика сучасної електроніки.',
      },
      {
        telemetry: '[ 02 // ЦЕНТР АВТОДІАГНОСТИКИ ]',
        lines: ['Бортова', 'електроніка та', 'CAN-шини'],
        subtitle: 'Комп\'ютерна діагностика ЕБУ, датчики двигуна та сучасна автоелектрика на реальних автомобілях.',
      },
    ];

    let currentIdx = 0;
    let isPaused = prefersReduced;
    let autoTimer = null;

    function renderCopy(idx) {
      const data = SLIDE_COPY[idx];
      if (!data) return;
      if (telemetryEl) telemetryEl.textContent = data.telemetry;
      if (titleEl) {
        titleEl.innerHTML = data.lines
          .map((line) => `<span class="line-wrap"><span class="line-inner">${line}</span></span>`)
          .join('');
      }
      if (subtitleEl) subtitleEl.textContent = data.subtitle;

      if (!prefersReduced && copyStage && window.Motion && typeof window.Motion.animate === 'function') {
        window.Motion.animate(
          copyStage,
          { opacity: [0.35, 1], transform: ['translateY(12px)', 'translateY(0px)'] },
          { type: 'spring', stiffness: 320, damping: 30 }
        );
      }
    }

    function goToSlide(nextIdx) {
      const targetIdx = (nextIdx + slides.length) % slides.length;
      if (targetIdx === currentIdx) return;

      const prevSlide = slides[currentIdx];
      const nextSlide = slides[targetIdx];

      prevSlide.classList.remove('is-active');
      prevSlide.setAttribute('aria-hidden', 'true');
      nextSlide.classList.add('is-active');
      nextSlide.setAttribute('aria-hidden', 'false');

      if (!prefersReduced && window.Motion && typeof window.Motion.animate === 'function') {
        window.Motion.animate(
          nextSlide,
          { opacity: [0, 1], transform: ['scale(1.04)', 'scale(1)'] },
          { duration: 0.65, easing: [0.23, 1, 0.32, 1] }
        );
      }

      dots.forEach((dot, i) => {
        const active = i === targetIdx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      currentIdx = targetIdx;
      if (window.KPLEHeroCanvas && typeof window.KPLEHeroCanvas.setSlideActive === 'function') {
        window.KPLEHeroCanvas.setSlideActive(targetIdx === 0);
      }
      renderCopy(targetIdx);
      resetTimer();
    }

    function resetTimer() {
      window.clearInterval(autoTimer);
      if (!isPaused && !prefersReduced) {
        autoTimer = window.setInterval(() => goToSlide(currentIdx + 1), 6500);
      }
    }

    function updatePauseUI() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      pauseBtn.setAttribute(
        'aria-label',
        isPaused ? 'Відновити анімацію вітрини' : 'Призупинити анімацію вітрини'
      );
      pauseBtn.innerHTML = isPaused
        ? '<i data-lucide="play" aria-hidden="true"></i>'
        : '<i data-lucide="pause" aria-hidden="true"></i>';
      refreshIcons();
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.slideTo || 0);
        goToSlide(idx);
      });
    });

    pauseBtn?.addEventListener('click', () => {
      isPaused = !isPaused;
      updatePauseUI();
      if (window.KPLEHeroCanvas && typeof window.KPLEHeroCanvas.setPaused === 'function') {
        window.KPLEHeroCanvas.setPaused(isPaused);
      }
      resetTimer();
    });

    // Touch swipe support on mobile Hero showcase
    let touchStartX = 0;
    heroSection?.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0]?.clientX || 0;
    }, { passive: true });

    heroSection?.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0]?.clientX || 0;
      const delta = endX - touchStartX;
      if (Math.abs(delta) > 48) {
        goToSlide(delta < 0 ? currentIdx + 1 : currentIdx - 1);
      }
    }, { passive: true });

    updatePauseUI();
    resetTimer();
  }

  function initMotionSprings() {
    if (prefersReduced || !window.Motion || typeof window.Motion.inView !== 'function') return;

    const { animate, inView, stagger } = window.Motion;

    const springGroups = [
      { container: '.stats-hud-grid', items: '.stat-block', staggerSec: 0.06 },
      { container: '.terms-grid', items: '.term-cell', staggerSec: 0.05 },
      { container: '.community-grid', items: '.resource-card', staggerSec: 0.07 },
    ];

    springGroups.forEach(({ container, items, staggerSec }) => {
      const root = document.querySelector(container);
      if (!root) return;

      inView(
        root,
        () => {
          const targets = root.querySelectorAll(items);
          if (!targets.length) return;
          animate(
            targets,
            { opacity: [0.01, 1], transform: ['translateY(16px)', 'translateY(0px)'] },
            {
              delay: stagger(staggerSec),
              type: 'spring',
              stiffness: 320,
              damping: 28,
            }
          );
        },
        { amount: 0.2 }
      );
    });
  }

  function initStickyDock() {
    const dock = document.getElementById('tesla-sticky-dock');
    const formSection = document.getElementById('application-form');
    if (!dock || !formSection || !('IntersectionObserver' in window)) return;

    const syncDock = (formVisible) => {
      const drawerOpen =
        dossierDrawer?.classList.contains('is-open') ||
        mobileDrawer?.classList.contains('is-open');
      dock.classList.toggle('is-hidden', formVisible || Boolean(drawerOpen));
    };

    let isFormInView = false;
    const observer = new IntersectionObserver(
      (entries) => {
        isFormInView = entries[0].isIntersecting;
        syncDock(isFormInView);
      },
      { threshold: 0.15 }
    );
    observer.observe(formSection);

    // Keep dock out of the way whenever dossier or mobile drawer toggles
    [dossierCloseBtn, dossierBackdrop, mobileToggle].forEach((el) => {
      el?.addEventListener('click', () => window.setTimeout(() => syncDock(isFormInView), 30));
    });
    gridEl?.addEventListener('click', () => window.setTimeout(() => syncDock(isFormInView), 30));
  }

  function initGlassSheen() {
    if (prefersReduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const glassPanels = document.querySelectorAll(
      '.admission-terms-panel, .lab-card, .resource-card, .form-panel'
    );

    glassPanels.forEach((panel) => {
      panel.addEventListener(
        'pointermove',
        (e) => {
          const rect = panel.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
          panel.style.setProperty('--mx', `${x.toFixed(1)}%`);
          panel.style.setProperty('--my', `${y.toFixed(1)}%`);
        },
        { passive: true }
      );
    });
  }

  /* ------------------------------------------------------------------------
     9. BOOT SEQUENCE
     ------------------------------------------------------------------------ */
  updateTabCounts();
  renderProfessions('all', false);
  populateProfessionSelect('9');
  refreshIcons();

  // Position tab indicator after fonts/layout settle
  const initialActiveTab = document.querySelector('.tesla-tab.is-active');
  window.requestAnimationFrame(() => positionTabIndicator(initialActiveTab));

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      positionTabIndicator(document.querySelector('.tesla-tab.is-active'));
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  window.addEventListener('resize', () => {
    positionTabIndicator(document.querySelector('.tesla-tab.is-active'));
  });

  initMotionSystem();
  initHeroCarousel();
  initMotionSprings();
  initStickyDock();
  initGlassSheen();
})();
