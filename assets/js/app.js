/* ============================================================================
   Fine Green Exports Nursery — Core Multi-Page App, Animations & Basket Engine
   ============================================================================ */

(function () {
  const PAGE_ID = document.body.dataset.page || 'home';
  const HEADER_MODE = document.body.dataset.header || 'solid'; // 'over-dark' or 'solid'
  const BASKET_KEY = 'fg_quote_basket_v1';

  const NAV_ITEMS = [
    { id: 'home', label: 'Home', href: 'index.html', num: '01' },
    { id: 'plants', label: 'Plants', href: 'plants.html', num: '02' },
    { id: 'services', label: 'Services', href: 'services.html', num: '03' },
    { id: 'exports', label: 'Exports', href: 'exports.html', num: '04' },
    { id: 'gallery', label: 'Gallery', href: 'gallery.html', num: '05' },
    { id: 'about', label: 'About', href: 'about.html', num: '06' },
    { id: 'contact', label: 'Contact', href: 'contact.html', num: '07' }
  ];

  /* Exact FG Geometric Vector Mark (interlocking green + crimson strokes) */
  window.FG_SVG_MARK = `
    <svg viewBox="0 0 260 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path class="draw-g" d="M28 134 V40 C28 28 36 20 48 20 H222" stroke="#0A8340" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
      <path class="draw-r" d="M222 66 H104 C92 66 84 74 84 86 V114 C84 126 92 134 104 134 H168" stroke="#B52228" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
      <path class="draw-g" d="M148 100 H206 C216 100 222 106 222 116 V134" stroke="#0A8340" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
    </svg>
  `;

  /* Small SVG Icons */
  const ICONS = {
    arrowRight: '<svg class="arrow-move" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
    insta: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>'
  };

  /* Basket State */
  window.FG_BASKET = {
    get() {
      try {
        return JSON.parse(localStorage.getItem(BASKET_KEY) || '[]');
      } catch {
        return [];
      }
    },
    save(list) {
      localStorage.setItem(BASKET_KEY, JSON.stringify(list));
      this.syncUI();
    },
    has(id) {
      return this.get().includes(id);
    },
    toggle(id) {
      const list = this.get();
      const idx = list.indexOf(id);
      const plant = (window.FG_DATA?.plants || []).find(p => p.id === id);
      if (idx === -1) {
        list.push(id);
        this.save(list);
        showToast(`${plant ? plant.name : 'Plant'} added to quote list`);
      } else {
        list.splice(idx, 1);
        this.save(list);
        showToast(`Removed from quote list`);
      }
      this.bumpBadge();
      return idx === -1;
    },
    clear() {
      this.save([]);
    },
    bumpBadge() {
      const badge = document.querySelector('.bag-count');
      if (!badge) return;
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 320);
    },
    syncUI() {
      const list = this.get();
      document.querySelectorAll('.bag-count').forEach(el => {
        el.textContent = list.length;
      });
      document.querySelectorAll('[data-quote-toggle]').forEach(btn => {
        const id = btn.getAttribute('data-quote-toggle');
        const active = list.includes(id);
        btn.classList.toggle('added', active);
        btn.textContent = active ? '✓ In Quote List' : '+ Add to Quote';
      });
      renderDrawerItems();
    }
  };

  /* Inject Chrome: Progress Bar, Transition Curtain, Header, Mobile Nav, Drawer, Footer, Toast, Top */
  function injectChrome() {
    // 1. Scroll progress
    const prog = document.createElement('div');
    prog.className = 'scroll-progress';
    document.body.prepend(prog);

    // 2. Page Transition Curtain
    const curtain = document.createElement('div');
    curtain.className = 'page-transition';
    curtain.id = 'pageTransition';
    curtain.innerHTML = `
      <div class="transition-emblem">${window.FG_SVG_MARK}</div>
      <div class="transition-tagline">plants feed the soul</div>
    `;
    document.body.prepend(curtain);

    // 3. Header
    const header = document.createElement('header');
    header.className = `site-header ${HEADER_MODE}`;
    header.id = 'siteHeader';
    header.innerHTML = `
      <div class="header-inner">
        <a href="index.html" class="brand-link" data-nav>
          <div class="brand-logo-wrap">
            <img src="assets/images/fg-logo.jpeg" alt="Fine Green Exports Nursery FG Logo" class="brand-logo-img" />
          </div>
          <div class="brand-text">
            <div class="brand-name"><span class="g-word">Fine</span><span class="r-word">Green</span></div>
            <div class="brand-sub">plants feed the soul</div>
          </div>
        </a>

        <nav class="desktop-nav" aria-label="Main navigation">
          ${NAV_ITEMS.map(item => `
            <a href="${item.href}" class="nav-link ${PAGE_ID === item.id ? 'active' : ''}" data-nav>${item.label}</a>
          `).join('')}
        </nav>

        <div class="header-actions">
          <button type="button" class="quote-bag-btn" id="openBasketBtn" aria-label="Open quote list">
            ${ICONS.bag}
            <span class="label-txt">Quote List</span>
            <span class="bag-count">0</span>
          </button>
          <button type="button" class="menu-toggle" id="menuToggle" aria-label="Toggle menu" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    `;
    document.body.prepend(header);

    // 4. Mobile Nav Drawer
    const mobileNav = document.createElement('div');
    mobileNav.className = 'mobile-nav';
    mobileNav.id = 'mobileNav';
    mobileNav.innerHTML = `
      <div class="mobile-nav-links">
        ${NAV_ITEMS.map(item => `
          <a href="${item.href}" class="${PAGE_ID === item.id ? 'active' : ''}" data-nav>
            <span>${item.label}</span>
            <span class="num">${item.num}</span>
          </a>
        `).join('')}
      </div>
      <div class="mobile-nav-footer">
        <strong style="color:#fff">Fine Green Exports Nursery</strong>
        <span>Veeravaram Rd, Kadiyam Mandal – 533126, A.P</span>
        <a href="tel:+919940179003" style="color:#77E6A5;font-weight:700">+91 99401 79003</a>
      </div>
    `;
    document.body.appendChild(mobileNav);

    // 5. Quote Drawer + Backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'backdrop';
    backdrop.id = 'globalBackdrop';
    document.body.appendChild(backdrop);

    const drawer = document.createElement('aside');
    drawer.className = 'quote-drawer';
    drawer.id = 'quoteDrawer';
    drawer.setAttribute('aria-label', 'Wholesale Quote List');
    drawer.innerHTML = `
      <div class="drawer-header">
        <div>
          <h3>Quote List</h3>
          <span style="font-size:0.8rem;color:var(--fg-muted)">Select plants & request bulk pricing</span>
        </div>
        <button type="button" class="icon-close" id="closeBasketBtn" aria-label="Close quote list">${ICONS.close}</button>
      </div>
      <div class="drawer-body" id="basketItemsWrap"></div>
      <div class="drawer-footer">
        <a href="contact.html#quoteForm" class="btn btn-primary" data-nav style="width:100%">
          Proceed to Bulk Quote ${ICONS.arrowRight}
        </a>
        <button type="button" class="btn btn-outline btn-sm" id="clearBasketBtn" style="width:100%">Clear List</button>
      </div>
    `;
    document.body.appendChild(drawer);

    // 6. Plant Detail Quick-View Modal
    const modal = document.createElement('div');
    modal.className = 'plant-modal';
    modal.id = 'plantModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `<div id="plantModalContent" style="display:contents"></div>`;
    document.body.appendChild(modal);

    // 7. Footer
    const biz = window.FG_DATA.business;
    const footerSlot = document.getElementById('siteFooter');
    if (footerSlot) {
      footerSlot.className = 'site-footer';
      footerSlot.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <div class="footer-logo-box">
                <img src="assets/images/fg-logo.jpeg" alt="Fine Green Exports Nursery" />
                <span style="font-weight:800;font-size:0.95rem;color:#0A8340">Fine <span style="color:#B52228">Green</span></span>
              </div>
              <div class="footer-tagline">"${biz.tagline}"</div>
              <p style="font-size:0.9rem;max-width:340px">
                Wholesale plant nursery & exporters from Kadiyam Mandal, Andhra Pradesh. Supplying specimen trees, palms, flowering avenues, and ornamental foliage across India & the UAE.
              </p>
              <div class="social-row">
                <a class="social-btn" href="${biz.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.insta}</a>
                <a class="social-btn" href="${biz.mapsUrl}" target="_blank" rel="noopener" aria-label="Google Maps">${ICONS.pin}</a>
                <a class="social-btn" href="tel:${biz.phonePrimary.replace(/\s/g,'')}" aria-label="Call">${ICONS.phone}</a>
                <a class="social-btn" href="mailto:${biz.email}" aria-label="Email">${ICONS.mail}</a>
              </div>
            </div>

            <div class="footer-col">
              <h4>Explore Pages</h4>
              <div class="footer-links">
                ${NAV_ITEMS.map(i => `<a href="${i.href}" data-nav>${i.label}</a>`).join('')}
              </div>
            </div>

            <div class="footer-col">
              <h4>Plant Collections</h4>
              <div class="footer-links">
                <a href="plants.html?cat=specimen" data-nav>Specimen & Bonsai Trees</a>
                <a href="plants.html?cat=palms" data-nav>Ornamental Palms</a>
                <a href="plants.html?cat=flowering" data-nav>Flowering Avenue Trees</a>
                <a href="plants.html?cat=foliage" data-nav>Crimson & Garden Foliage</a>
                <a href="plants.html?cat=fruit" data-nav>Fruiting Orchard Trees</a>
                <a href="plants.html?cat=supplies" data-nav>Pots, Soil & Supplies</a>
              </div>
            </div>

            <div class="footer-col">
              <h4>Visit & Contact</h4>
              <div class="footer-links" style="gap:12px">
                <a href="${biz.mapsUrl}" target="_blank" rel="noopener">
                  ${biz.addressLine1}, ${biz.addressLine2}
                </a>
                <a href="tel:+919940179003" style="color:#8CF0B5;font-weight:700">${biz.phonePrimary}</a>
                <a href="tel:+917305250503">${biz.phoneGM} (GM)</a>
                <a href="mailto:${biz.email}" style="word-break:break-all">${biz.email}</a>
                <span style="font-size:0.8rem;color:rgba(255,255,255,0.52)">GSTIN: ${biz.gstin} · Plus Code: ${biz.plusCode}</span>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} Fine Green Exports Nursery (${biz.teluguName}). All rights reserved.</span>
            <span>Sister Concern of <a href="https://highgrowntrees.com/" target="_blank" rel="noopener" style="color:#8CF0B5;text-decoration:underline">High Grown Trees Eco Trading LLC</a> (UAE) & JP Garden</span>
          </div>
        </div>
      `;
    }

    // 8. Toast + Back-to-top
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.id = 'globalToast';
    document.body.appendChild(toast);

    const btt = document.createElement('button');
    btt.type = 'button';
    btt.className = 'back-to-top';
    btt.id = 'backToTop';
    btt.setAttribute('aria-label', 'Back to top');
    btt.innerHTML = ICONS.up;
    document.body.appendChild(btt);
  }

  function showToast(message) {
    const toast = document.getElementById('globalToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.__fgToastTimer);
    window.__fgToastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }
  window.showFGToast = showToast;

  function renderDrawerItems() {
    const wrap = document.getElementById('basketItemsWrap');
    if (!wrap) return;
    const ids = window.FG_BASKET.get();
    if (!ids.length) {
      wrap.innerHTML = `
        <div style="text-align:center;padding:42px 16px;color:var(--fg-muted)">
          <div style="font-size:2.4rem;margin-bottom:8px">🌿</div>
          <strong style="color:var(--fg-ink);display:block;margin-bottom:6px">Your quote list is empty</strong>
          <p style="font-size:0.88rem;margin-bottom:18px">Browse our nursery catalog and add trees, palms, or foliage for custom wholesale pricing.</p>
          <a href="plants.html" class="btn btn-primary btn-sm" data-nav>Browse Plants</a>
        </div>
      `;
      return;
    }
    const plants = window.FG_DATA.plants;
    wrap.innerHTML = ids.map(id => {
      const p = plants.find(x => x.id === id);
      if (!p) return '';
      return `
        <div class="basket-item">
          <img src="${p.image}" alt="${p.name}" class="${p.cropWm ? 'crop-bottom-wm' : ''}" />
          <div>
            <strong>${p.name}</strong>
            <span>${p.height} · ${p.categoryLabel}</span>
          </div>
          <button type="button" class="icon-close" style="width:32px;height:32px" data-remove-basket="${p.id}" aria-label="Remove ${p.name}">${ICONS.trash}</button>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-remove-basket]').forEach(btn => {
      btn.addEventListener('click', () => window.FG_BASKET.toggle(btn.dataset.removeBasket));
    });
  }

  /* Open/Close Drawers & Plant Modal */
  function closeOverlays() {
    document.getElementById('quoteDrawer')?.classList.remove('open');
    document.getElementById('plantModal')?.classList.remove('open');
    document.getElementById('globalBackdrop')?.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  window.openPlantModal = function (id) {
    const p = (window.FG_DATA?.plants || []).find(x => x.id === id);
    if (!p) return;
    const content = document.getElementById('plantModalContent');
    const inList = window.FG_BASKET.has(p.id);
    content.innerHTML = `
      <div class="plant-modal-media">
        <img src="${p.image}" alt="${p.name}" class="${p.cropWm ? 'crop-bottom-wm' : ''}" />
        <span class="plant-badge ${p.featured ? 'featured' : ''}">${p.badge}</span>
      </div>
      <div class="plant-modal-body">
        <button type="button" class="icon-close" id="closePlantModalBtn" style="position:absolute;top:18px;right:18px" aria-label="Close modal">${ICONS.close}</button>
        <div class="eyebrow" style="margin-bottom:8px">${p.categoryLabel}</div>
        <h2 style="font-family:var(--font-serif);font-size:2.2rem;line-height:1.1;margin-bottom:4px">${p.name}</h2>
        <div style="font-family:var(--font-serif);font-style:italic;color:var(--fg-green);font-size:1.15rem;margin-bottom:14px">${p.botanical}</div>
        <p style="color:var(--fg-ink-soft);font-size:0.95rem;line-height:1.7">${p.desc}</p>
        <div class="plant-modal-specs">
          <div class="pms-box"><span>Typical Height</span><strong>${p.height}</strong></div>
          <div class="pms-box"><span>Sunlight</span><strong>${p.sun}</strong></div>
          <div class="pms-box"><span>Watering</span><strong>${p.water}</strong></div>
          <div class="pms-box"><span>Supply Format</span><strong>${p.container}</strong></div>
          <div class="pms-box" style="grid-column:1 / -1"><span>Ideal Applications</span><strong>${p.use}</strong></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <button type="button" class="btn btn-primary" data-modal-quote="${p.id}">
            ${inList ? '✓ Added to Quote List' : '+ Add to Quote List'}
          </button>
          <a href="contact.html#quoteForm" class="btn btn-outline" data-nav>Direct Inquiry</a>
        </div>
      </div>
    `;
    document.getElementById('closePlantModalBtn')?.addEventListener('click', closeOverlays);
    const qBtn = content.querySelector('[data-modal-quote]');
    qBtn?.addEventListener('click', () => {
      const added = window.FG_BASKET.toggle(p.id);
      qBtn.textContent = added ? '✓ Added to Quote List' : '+ Add to Quote List';
    });
    document.getElementById('globalBackdrop')?.classList.add('open');
    document.getElementById('plantModal')?.classList.add('open');
    document.body.classList.add('modal-open');
  };

  /* Bind Global Listeners */
  function bindGlobalEvents() {
    const header = document.getElementById('siteHeader');
    const prog = document.querySelector('.scroll-progress');
    const btt = document.getElementById('backToTop');

    const onScroll = () => {
      const sy = window.scrollY;
      header?.classList.toggle('scrolled', sy > 44);
      btt?.classList.toggle('show', sy > 480);
      const docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      if (prog) prog.style.transform = `scaleX(${Math.min(sy / docH, 1)})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btt?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Mobile Nav
    const menuBtn = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');
    menuBtn?.addEventListener('click', () => {
      const open = !mobileNav.classList.contains('open');
      mobileNav.classList.toggle('open', open);
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open);
      document.body.classList.toggle('nav-open', open);
    });

    // Basket Drawer
    document.getElementById('openBasketBtn')?.addEventListener('click', () => {
      document.getElementById('quoteDrawer')?.classList.add('open');
      document.getElementById('globalBackdrop')?.classList.add('open');
      document.body.classList.add('modal-open');
    });
    document.getElementById('closeBasketBtn')?.addEventListener('click', closeOverlays);
    document.getElementById('globalBackdrop')?.addEventListener('click', closeOverlays);
    document.getElementById('clearBasketBtn')?.addEventListener('click', () => {
      window.FG_BASKET.clear();
      showToast('Quote list cleared');
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeOverlays();
        document.getElementById('lightbox')?.classList.remove('open');
      }
    });

    // Smooth Multi-Page Transition Curtain
    document.addEventListener('click', e => {
      const link = e.target.closest('a[data-nav]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      // Same page hash jump?
      const [file] = href.split('#');
      const currentFile = location.pathname.split('/').pop() || 'index.html';
      if (file === currentFile && href.includes('#')) {
        mobileNav?.classList.remove('open');
        menuBtn?.classList.remove('open');
        document.body.classList.remove('nav-open');
        closeOverlays();
        return;
      }
      e.preventDefault();
      mobileNav?.classList.remove('open');
      menuBtn?.classList.remove('open');
      document.body.classList.remove('nav-open');
      const curtain = document.getElementById('pageTransition');
      curtain?.classList.add('active');
      setTimeout(() => {
        window.location.href = href;
      }, 360);
    });
  }

  /* Scroll Reveal Observer */
  function initScrollReveals() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('revealed'), delay);
        io.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  }
  window.refreshFGReveals = initScrollReveals;

  /* Count-Up Metric Animation */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const start = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = (target * eased).toFixed(decimals);
          el.textContent = `${prefix}${val}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  /* Rating Bars Animation */
  function initRatingBars() {
    const bars = document.querySelectorAll('[data-bar-width]');
    if (!bars.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.style.width = entry.target.dataset.barWidth;
        io.unobserve(entry.target);
      });
    }, { threshold: 0.3 });
    bars.forEach(b => io.observe(b));
  }

  /* 3D Perspective Card Tilt */
  function initTiltCards() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* Magnetic Buttons */
  function initMagneticButtons() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.btn-primary, .btn-crimson').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* Ambient Botanical Floating Leaves & Sunlit Motes Canvas (Hero) */
  function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];
    let mx = 0, my = 0;

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', e => {
      mx = (e.clientX / window.innerWidth - 0.5) * 18;
      my = (e.clientY / window.innerHeight - 0.5) * 14;
    }, { passive: true });

    const count = window.innerWidth < 700 ? 18 : 34;
    for (let i = 0; i < count; i++) {
      const isLeaf = i % 3 === 0;
      const isCrimson = i % 7 === 0;
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: isLeaf ? 6 + Math.random() * 8 : 1.4 + Math.random() * 2.4,
        vy: -0.22 - Math.random() * 0.42,
        vx: (Math.random() - 0.5) * 0.35,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.015,
        alpha: isLeaf ? 0.18 + Math.random() * 0.24 : 0.25 + Math.random() * 0.45,
        isLeaf,
        isCrimson,
        depth: 0.4 + Math.random() * 0.9
      });
    }

    function drawLeaf(x, y, size, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.75, -size * 0.4, size * 0.75, size * 0.6, 0, size);
      ctx.bezierCurveTo(-size * 0.75, size * 0.6, -size * 0.75, -size * 0.4, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y < -30) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        const px = p.x + mx * p.depth;
        const py = p.y + my * p.depth;
        const color = p.isCrimson ? '#D8434A' : (p.isLeaf ? '#5CE092' : '#D5FBE4');
        if (p.isLeaf) {
          drawLeaf(px, py, p.r, p.rot, color, p.alpha);
        } else {
          ctx.beginPath();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = color;
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* Smooth Scrolling Banner Carousel (Index Page) */
  function initBannerCarousel() {
    const carousel = document.getElementById('bannerCarousel');
    const track = document.getElementById('bannerTrack');
    const dotsWrap = document.getElementById('bannerDots');
    if (!carousel || !track) return;

    const slides = track.querySelectorAll('.banner-slide');
    const dots = dotsWrap ? dotsWrap.querySelectorAll('.banner-dot') : [];
    const prevBtn = document.getElementById('bannerPrev');
    const nextBtn = document.getElementById('bannerNext');
    let idx = 0;
    let timer = null;
    let touchStartX = 0;
    let paused = false;

    const update = (next) => {
      idx = (next + slides.length) % slides.length;
      track.style.transform = `translate3d(-${idx * 100}%, 0, 0)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    };

    const startAuto = () => {
      clearInterval(timer);
      if (paused || slides.length < 2) return;
      timer = setInterval(() => update(idx + 1), 4500);
    };

    prevBtn?.addEventListener('click', () => { update(idx - 1); startAuto(); });
    nextBtn?.addEventListener('click', () => { update(idx + 1); startAuto(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { update(i); startAuto(); }));

    carousel.addEventListener('mouseenter', () => { paused = true; clearInterval(timer); });
    carousel.addEventListener('mouseleave', () => { paused = false; startAuto(); });

    carousel.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
      paused = true;
      clearInterval(timer);
    }, { passive: true });

    carousel.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) update(dx < 0 ? idx + 1 : idx - 1);
      paused = false;
      startAuto();
    }, { passive: true });

    update(0);
    startAuto();
  }

  /* Hero Multi-Scene Banner Switcher */
  function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot-btn');
    if (slides.length < 2) return;
    let idx = 0, timer;

    const goTo = (next) => {
      idx = (next + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      dots.forEach((d, i) => {
        d.classList.remove('active');
        void d.offsetWidth;
        d.classList.toggle('active', i === idx);
      });
      clearTimeout(timer);
      timer = setTimeout(() => goTo(idx + 1), 7000);
    };

    dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
    timer = setTimeout(() => goTo(1), 7000);
  }

  /* Parallax on Scroll */
  function initParallax() {
    const els = document.querySelectorAll('[data-parallax]');
    if (!els.length) return;
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      els.forEach(el => {
        const speed = parseFloat(el.dataset.parallax || '0.08');
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* Accordion */
  function initAccordions() {
    document.querySelectorAll('.acc-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.acc-item');
        const panel = item.querySelector('.acc-panel');
        const isOpen = item.classList.contains('open');
        item.parentElement.querySelectorAll('.acc-item.open').forEach(other => {
          if (other !== item) {
            other.classList.remove('open');
            other.querySelector('.acc-panel').style.maxHeight = null;
          }
        });
        item.classList.toggle('open', !isOpen);
        panel.style.maxHeight = !isOpen ? panel.scrollHeight + 'px' : null;
      });
    });
  }

  /* Helper to Build Plant Card Markup */
  window.buildPlantCard = function (p, delay = 0) {
    const inList = window.FG_BASKET.has(p.id);
    return `
      <article class="plant-card" data-reveal="up" data-delay="${delay}">
        <div class="plant-card-media">
          <img src="${p.image}" alt="${p.name}" loading="lazy" class="${p.cropWm ? 'crop-bottom-wm' : ''}" />
          <span class="plant-badge ${p.featured ? 'featured' : ''}">${p.badge}</span>
        </div>
        <div class="plant-card-body">
          <div class="plant-botanical">${p.botanical}</div>
          <h3 class="plant-name">${p.name}</h3>
          <p class="plant-desc">${p.desc}</p>
          <div class="plant-specs-mini">
            <span class="spec-chip">${p.height}</span>
            <span class="spec-chip">${p.sun}</span>
          </div>
          <div class="plant-card-actions">
            <button type="button" class="add-quote-btn ${inList ? 'added' : ''}" data-quote-toggle="${p.id}">
              ${inList ? '✓ In Quote List' : '+ Add to Quote'}
            </button>
            <button type="button" class="view-spec-btn" data-open-plant="${p.id}">Details</button>
          </div>
        </div>
      </article>
    `;
  };

  /* Delegate clicks for plant modal & quote toggle */
  document.addEventListener('click', e => {
    const toggleBtn = e.target.closest('[data-quote-toggle]');
    if (toggleBtn) {
      window.FG_BASKET.toggle(toggleBtn.dataset.quoteToggle);
      return;
    }
    const openBtn = e.target.closest('[data-open-plant]');
    if (openBtn) {
      window.openPlantModal(openBtn.dataset.openPlant);
    }
  });

  /* Init Everything on DOMContentLoaded */
  document.addEventListener('DOMContentLoaded', () => {
    injectChrome();
    bindGlobalEvents();
    window.FG_BASKET.syncUI();
    initBannerCarousel();
    initHeroParticles();
    initHeroSlider();
    initScrollReveals();
    initCounters();
    initRatingBars();
    initTiltCards();
    initMagneticButtons();
    initParallax();
    initAccordions();

    // Let bfcache reset transition curtain cleanly
    window.addEventListener('pageshow', () => {
      document.getElementById('pageTransition')?.classList.remove('active');
    });
  });
})();
