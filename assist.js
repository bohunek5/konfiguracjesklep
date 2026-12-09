'use strict';
(() => {
  const DATA = window.PRESCOT_SERVICES_DATA;
  if (!DATA) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pln = (n) => Number(n || 0).toFixed(2).replace('.', ',') + '\u00a0zł';
  const netPln = (gross) => pln(Number(gross || 0) / (DATA.vatRate || 1.23));

  const page = document.body.dataset.previewPage || 'home';
  const isVariantStrip = page === 'strip-variants';
  const isStripProduct = page === 'strip-product' || isVariantStrip;
  const isProfileProduct = page === 'profile';
  const isProduct = isStripProduct || isProfileProduct;

  const productCtx = isVariantStrip
    ? { sku: '24D160-035-4-NW50', name: 'Taśma LED Delux slim LB 24V 160led/m SMD2835 3.5W/m 4000K IP20 550lm/m 4mm CRI80 PL7Y 50m', price: 26.00, img: '/konfiguracjesklep/assets/strip-product.jpg', stripType: 'mono', stripTech: 'smd', isIP: false }
    : isStripProduct
      ? { sku: '24EC384-042-8-WWL27', name: 'Taśma LED Premium 24V COB 384 LED/m 2700K · rolka 5 m', price: 50.00, img: '/konfiguracjesklep/assets/strip-product.jpg', stripType: 'mono', stripTech: 'cob', isIP: false }
      : isProfileProduct
        ? { sku: 'A18059N_3', name: 'Profil LED RAM-TEK-50 3 m KLUŚ', price: 335.40, img: '/konfiguracjesklep/assets/ram-tek.webp', stripType: null, profileClass: 'arch' }
        : null;

  let popUid = 0;

  /* Bold, clean, minimal SVG icons — explicit intrinsic width/height prevents unconstrained flex blowouts */
  const ICONS = {
    wrench: '<svg class="psv2-ico-main psv2-ico-rock" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    solder: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 20 4.5-4.5"/><path d="m8.5 11.5 4 4L20 8l-4-4-7.5 7.5Z"/><path d="m14 6 4 4"/></svg>',
    wire: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h5a3 3 0 0 1 3 3v4a3 3 0 0 0 3 3h3"/><circle cx="4.5" cy="7" r="2"/><circle cx="19.5" cy="17" r="2"/><path d="M4.5 17h4.5"/></svg>',
    profile: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7.5 6v7.5h9V6"/><path d="M7.5 10.5h9"/></svg>',
    cut: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19h18"/><path d="M5 19v-5l6-5"/><path d="M11 8.5a5.8 5.8 0 0 1 8.6 1.5"/><circle cx="14.5" cy="12.5" r="4.2"/><circle cx="14.5" cy="12.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    plug: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8Z"/></svg>',
    chev: '<svg class="psv2-chev" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e14e26" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    box: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
    note: '<svg class="psv2-btn-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    cart: '<svg class="psv2-btn-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 4h2.6l2.2 10.6a1.5 1.5 0 0 0 1.5 1.2h9.4a1.5 1.5 0 0 0 1.4-1.1L21.5 7.5H6"/></svg>',
    arrow: '<svg class="psv2-btn-ico psv2-ico-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5C12 3.5 6 10.6 6 14.8a6 6 0 0 0 12 0C18 10.6 12 3.5 12 3.5Z"/><path d="M9.6 15.2a2.5 2.5 0 0 0 2.4 2.3"/></svg>',
    tube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.4 3.8C8.4 3.8 3.8 9.2 3.8 12.5a4.6 4.6 0 0 0 9.2 0C13 9.2 8.4 3.8 8.4 3.8Z"/><path d="M16.9 9.2C16.9 9.2 13.5 13.4 13.5 16a3.4 3.4 0 0 0 6.8 0c0-2.6-3.4-6.8-3.4-6.8Z"/></svg>',
    guard: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    copy: '<svg class="psv2-btn-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    checkCircle: '<span class="flash-message__icon psv2-check-badge" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 8.3 6.5 11.2 12.4 5.1"/></svg></span>'
  };

  function serviceIconForSku(sku) {
    const s = String(sku || '').toUpperCase();
    if (s.includes('LUT-IP') || s.startsWith('USL-KOSZ')) return ICONS.tube;
    if (s.startsWith('USL-LAK')) return ICONS.shield;
    if (s.startsWith('USL-LUT')) return ICONS.solder;
    if (s.startsWith('USL-PRZ')) return ICONS.wire;
    if (s.startsWith('USL-CIE')) return ICONS.cut;
    if (s.startsWith('USL-MON')) return ICONS.profile;
    if (s.startsWith('USL-AKC')) return ICONS.plug;
    return ICONS.wrench;
  }

  /* Kinetic flip helper matching PRESCOT .pv894-roll store buttons */
  const flipText = (orig, hover) =>
    `<span class="psv2-flip"><span class="psv2-flip__orig">${esc(orig)}</span><span class="psv2-flip__hover" aria-hidden="true">${esc(hover)}</span></span>`;

  /* Native Popover API + CSS Anchor Positioning subtle '?' help badge (0px grid shift!) */
  function renderHelpPopover(title, text, liveSummary = '') {
    popUid += 1;
    const pid = `psv2-pop-${popUid}`;
    const anchorName = `--ps-anc-${popUid}`;
    return `
      <button type="button" class="psv2-q-btn" popovertarget="${pid}" style="anchor-name:${anchorName};" aria-label="Informacja: ${esc(title)}">?</button>
      <div id="${pid}" popover="auto" class="psv2-q-popover" style="position-anchor:${anchorName};" role="tooltip">
        <div class="psv2-q-popover__inner">
          <strong>${esc(title)}</strong>
          ${liveSummary ? `<div class="psv2-q-popover__live">${esc(liveSummary)}</div>` : ''}
          <p>${esc(text)}</p>
        </div>
      </div>`;
  }

  /* --------------------------------------------------------------------------
     STATE: LOCAL CART, ORDER NOTES & PERSISTENT SERVICE CONFIGS (V34)
     -------------------------------------------------------------------------- */
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem('psv2-order-notes') || '[]'); if (!Array.isArray(notes)) notes = []; } catch {}
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('psv2-local-cart') || '[]'); if (!Array.isArray(cart)) cart = []; } catch {}
  let savedConfigs = {};
  try {
    savedConfigs = JSON.parse(localStorage.getItem('psv2-saved-configs-v1') || '{}');
    if (!savedConfigs || typeof savedConfigs !== 'object' || Array.isArray(savedConfigs)) savedConfigs = {};
  } catch {}

  const getConfigStorageKey = (mode) => `${productCtx?.sku || 'ogolne'}:${mode}`;

  function getCurrentModelSnap(mode, state) {
    if (productCtx) {
      let shortName = productCtx.sku;
      if (isProfileProduct) {
        const m = String(productCtx.name || '').match(/Profil LED\s+([A-Z0-9-]+)/i);
        shortName = m ? `${m[1]} · ${productCtx.sku}` : productCtx.sku;
      } else if (isVariantStrip && productCtx.variantMeta) {
        shortName = `${productCtx.sku} · ${productCtx.variantMeta}`;
      }
      return { sku: productCtx.sku, short: shortName, full: productCtx.name };
    }
    if (mode === 'ciecie' || mode === 'montaz') {
      const cls = DATA.profileClasses[state?.profileClass || 'std'] || DATA.profileClasses.std;
      return { sku: '', short: cls.shortName, full: cls.name };
    }
    const st = (state?.stripType || 'mono').toUpperCase();
    return { sku: '', short: `Taśma ${st}`, full: `Taśma LED ${st}` };
  }

  const updatePdpSavedBadges = () => {
    $$('.psv2-pdp-tab[data-pdp-mode]').forEach((tab) => {
      const mode = tab.dataset.pdpMode;
      const cfg = savedConfigs[getConfigStorageKey(mode)];
      const cnt = Array.isArray(cfg?.savedItems) ? cfg.savedItems.length : 0;
      let badge = tab.querySelector('.psv2-pdp-tab__saved');
      if (cnt > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'psv2-pdp-tab__saved';
          tab.append(badge);
        }
        badge.textContent = `${cnt} zap.`;
        badge.title = `Zapamiętane pozycje: ${cnt}`;
      } else if (badge) {
        badge.remove();
      }
    });
  };

  const saveSavedConfigs = () => {
    try { localStorage.setItem('psv2-saved-configs-v1', JSON.stringify(savedConfigs)); } catch {}
    updatePdpSavedBadges();
  };

  const syncInCartFlagsWithCart = () => {
    const activeServiceSkus = new Set(
      cart.filter((x) => x.isService || String(x.sku || '').startsWith('USL-')).map((x) => x.sku)
    );
    let changed = false;
    Object.values(savedConfigs).forEach((cfg) => {
      if (!cfg || !Array.isArray(cfg.savedItems)) return;
      cfg.savedItems.forEach((it) => {
        if (!it.inCart) return;
        const stillPresent = activeServiceSkus.size > 0 && (!it.cartSkus || it.cartSkus.some((s) => activeServiceSkus.has(s)));
        if (!stillPresent) {
          it.inCart = false;
          changed = true;
        }
      });
    });
    if (changed) saveSavedConfigs();
  };

  const saveNotes = () => {
    localStorage.setItem('psv2-order-notes', JSON.stringify(notes));
    updateDockBadges();
  };
  const saveCart = () => {
    localStorage.setItem('psv2-local-cart', JSON.stringify(cart));
    syncInCartFlagsWithCart();
    updateCartIndicators();
    updateDockBadges();
  };

  /* Toast & Native <dialog> */
  const toastEl = document.createElement('aside');
  toastEl.className = 'psv2-toast';
  toastEl.hidden = true;
  toastEl.setAttribute('aria-live', 'polite');
  document.body.append(toastEl);
  let toastTimer = null;
  function showToast(html) {
    toastEl.innerHTML = html;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4800);
  }

  const dlg = document.createElement('dialog');
  dlg.className = 'psv2-dialog';
  dlg.id = 'psv2-dialog';
  dlg.setAttribute('closedby', 'any');
  document.body.append(dlg);
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) {
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    }
  });
  dlg.addEventListener('close', () => {
    dlg.classList.remove('psv2-dialog--service', 'psv2-dialog--cart', 'psv2-dialog--notes', 'psv2-dialog--shipping');
    $$('.psv2-pdp-tab[aria-expanded="true"]').forEach((b) => {
      if (window.innerWidth < 1024) b.setAttribute('aria-expanded', 'false');
    });
  });

  function openModal(title, bodyHtml, opts = '') {
    const cfg = typeof opts === 'string' ? { extraClass: opts } : (opts || {});
    const extra = cfg.extraClass || '';
    dlg.classList.remove('psv2-dialog--service', 'psv2-dialog--cart', 'psv2-dialog--notes', 'psv2-dialog--shipping');
    if (extra) dlg.classList.add(`psv2-dialog--${extra}`);
    dlg.innerHTML =
      `<div class="psv2-dlg-head">
        <div class="psv2-dlg-head__txt">
          <div class="psv2-dlg-head__row">
            <h2>${esc(title)}</h2>
            ${cfg.badge ? `<span class="psv2-dlg-badge">${esc(cfg.badge)}</span>` : ''}
          </div>
          ${cfg.subtitle ? `<p class="psv2-dlg-sub">${esc(cfg.subtitle)}</p>` : ''}
        </div>
        <button type="button" class="psv2-dd-close" data-ps-act="close-dlg" aria-label="Zamknij">×</button>
      </div>` +
      `<div class="psv2-dlg-body">${bodyHtml}</div>` +
      (cfg.footerHtml ? `<div class="psv2-dlg-foot">${cfg.footerHtml}</div>` : '');
    if (!dlg.open) dlg.showModal();
    dlg.setAttribute('tabindex', '-1');
    dlg.focus({ preventScroll: true });
  }

  function openServiceDialog(mode) {
    dlg.classList.remove('psv2-dialog--cart', 'psv2-dialog--notes', 'psv2-dialog--shipping');
    dlg.classList.add('psv2-dialog--service');
    dlg.setAttribute('tabindex', '-1');
    dlg.innerHTML = `<div class="psv2-dlg-service-slot"></div>`;
    const slot = $('.psv2-dlg-service-slot', dlg);
    mountServiceForm(slot, mode, {
      showMoreBtn: true,
      showCloseBtn: true,
      showBlueprint: true,
      onClose: () => dlg.close()
    });
    if (!dlg.open) dlg.showModal();
    dlg.focus({ preventScroll: true });
  }

  function addCartItem(item, silent = false) {
    const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
    const isService = Boolean(item.isService || String(item.sku || '').startsWith('USL-'));
    const price = Number(item.price) || 0;
    const itemMeta = String(item.meta || '');
    const ex = cart.find((x) =>
      x.sku === item.sku &&
      x.name === item.name &&
      Number(x.price) === price &&
      String(x.meta || '') === itemMeta
    );
    if (ex) {
      ex.qty += qty;
      if (item.img && !ex.img) ex.img = item.img;
    } else {
      cart.push({
        sku: item.sku,
        name: item.name,
        price,
        unit: item.unit || 'szt.',
        qty,
        img: item.img || '',
        meta: itemMeta,
        isTest: !!item.isTest,
        isService
      });
    }
    saveCart();
    if (!silent) {
      showToast(`<strong>Dodano do koszyka:</strong> ${esc(item.name)} (${qty} ${esc(item.unit || 'szt.')} · ${pln(price * qty)})`);
    }
  }

  function addCartBatch(items, labelSummary) {
    const valid = (items || []).filter((it) => it && it.sku && Number(it.qty) > 0);
    if (!valid.length) return;
    valid.forEach((it) => addCartItem(it, true));
    const batchSum = valid.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 0), 0);
    showToast(`<strong>Dodano usługę do koszyka (${valid.length} ${valid.length === 1 ? 'pozycja' : 'pozycje'}):</strong> ${esc(labelSummary)} · ${pln(batchSum)}`);
  }

  function updateCartIndicators() {
    const totalCount = cart.reduce((s, x) => s + x.qty, 0);
    $$('.basket-preview__count, .sticky-menu .badge, .indicator[data-value]').forEach((el) => {
      if (el.hasAttribute('data-value')) el.setAttribute('data-value', String(totalCount));
      else el.textContent = String(totalCount);
    });
    if (productCtx) {
      const matching = cart.filter((x) => x.sku === productCtx.sku && x.name === productCtx.name);
      const inBQty = matching.reduce((s, x) => s + x.qty, 0);
      const inBUnit = matching[0]?.unit || productCtx.unit || 'szt.';
      $$('product-in-basket').forEach((el) => {
        el.hidden = inBQty <= 0;
        el.innerHTML = inBQty > 0
          ? `<div class="flash-message flash-message__success">${ICONS.checkCircle}<p>W koszyku jest już: <strong>${inBQty} ${esc(inBUnit)}</strong></p></div>`
          : '';
      });
    }
  }

  function evaluateCartShipping(productRows, serviceRows, sum) {
    const freeThreshold = 299;
    const missingFree = Math.max(0, freeThreshold - sum);
    const shipPct = Math.min(100, Math.round((sum / freeThreshold) * 100));
    const has3mProfile = productRows.some(({ item }) =>
      item.sku === 'A18059N_3' || (/profil/i.test(String(item.name || '')) && /\b3\s*m\b/i.test(String(item.name || '')))
    );
    const hasCutService = serviceRows.some(({ item }) => String(item.sku || '').startsWith('USL-CIE-'));

    let profile3mCutShort = false;
    if (has3mProfile && hasCutService) {
      const cutCfg = savedConfigs['A18059N_3:ciecie'];
      const mountCfg = savedConfigs['A18059N_3:montaz'];
      const savedCuts = [
        ...(Array.isArray(cutCfg?.savedItems) ? cutCfg.savedItems : []),
        ...(Array.isArray(mountCfg?.savedItems) ? mountCfg.savedItems.filter((x) => x.bundleCut) : [])
      ];
      if (savedCuts.length > 0) {
        profile3mCutShort = savedCuts.every((r) => {
          const len = Number(r.length) || 0;
          if (len <= 0 || len > 200) return false;
          if (r.waste === 'tak' && (300 - len) > 200) return false;
          return true;
        });
      }
    }

    if (has3mProfile && !profile3mCutShort) {
      return {
        mode: 'oversize',
        shipPct: 100,
        html: `<div class="psv2-cart-ship is-warn">
          <div class="psv2-cart-ship__txt">
            <span><strong>Przesyłka dłużycowa 3 m (Raben od 160,00\u00a0zł)</strong> — próg darmowej dostawy 299\u00a0zł nie obejmuje profili 3\u00a0m w całości. Docięcie ≤ 200\u00a0cm (bez długiego odpadu) obniża wysyłkę do DPD (24,60\u00a0zł).</span>
          </div>
        </div>`
      };
    }

    if (productRows.length === 0 && serviceRows.length > 0) {
      return {
        mode: 'service-only',
        shipPct: 0,
        html: `<div class="psv2-cart-ship is-info">
          <div class="psv2-cart-ship__txt">
            <span><strong>Darmowa dostawa od 299\u00a0zł</strong> dotyczy zamówień z produktami (InPost / DPD, bez profili 3\u00a0m w całości).</span>
          </div>
        </div>`
      };
    }

    const cutSuffix = has3mProfile && profile3mCutShort ? ' · profil docięty ≤ 200 cm (paczka DPD)' : '';
    return {
      mode: missingFree === 0 ? 'free' : 'progress',
      shipPct,
      html: `<div class="psv2-cart-ship${missingFree === 0 ? ' is-free' : ''}" style="--ps-ship-pct:${shipPct}%;">
        <div class="psv2-cart-ship__txt">
          ${missingFree === 0
            ? `<span><strong>✓ Darmowa dostawa</strong> — przekroczono próg 299\u00a0zł${cutSuffix}</span>`
            : `<span>Do darmowej dostawy (od 299\u00a0zł) brakuje <strong>${pln(missingFree)}</strong>${cutSuffix}</span>`}
        </div>
        <div class="psv2-cart-ship__bar" aria-hidden="true"><span></span></div>
      </div>`
    };
  }

  function openCartModal() {
    const sum = cart.reduce((s, x) => s + x.price * x.qty, 0);
    const indexed = cart.map((item, idx) => ({ item, idx }));
    const productRows = indexed.filter(({ item }) => !item.isService && !String(item.sku || '').startsWith('USL-'));
    const serviceRows = indexed.filter(({ item }) => item.isService || String(item.sku || '').startsWith('USL-'));
    const hasServices = serviceRows.length > 0;
    const prodSum = productRows.reduce((s, { item }) => s + item.price * item.qty, 0);
    const svcSum = serviceRows.reduce((s, { item }) => s + item.price * item.qty, 0);
    const totalLines = cart.length;
    const shippingEval = evaluateCartShipping(productRows, serviceRows, sum);

    const renderRow = ({ item: x, idx }) => {
      const isSvc = x.isService || String(x.sku || '').startsWith('USL-');
      const mediaHtml = isSvc
        ? `<div class="psv2-cart-item__ico is-svc" aria-hidden="true">${serviceIconForSku(x.sku)}</div>`
        : (x.img
            ? `<div class="psv2-cart-item__thumb"><img src="${esc(x.img)}" alt="" width="44" height="44" loading="lazy"/></div>`
            : `<div class="psv2-cart-item__ico" aria-hidden="true">${ICONS.box}</div>`);
      return `
        <article class="psv2-cart-item${isSvc ? ' is-service' : ''}">
          ${mediaHtml}
          <div class="psv2-cart-item__info">
            <div class="psv2-cart-item__title">
              ${esc(x.name)}${x.isTest ? ' <span class="psv2-test-tag">TEST</span>' : ''}
            </div>
            ${x.meta ? `<div class="psv2-cart-item__variant">${esc(x.meta)}</div>` : ''}
            <div class="psv2-cart-item__meta">
              ${isSvc ? '<span class="psv2-sku-tag">USŁUGA MAG</span>' : ''}
              <code>${esc(x.sku)}</code>
              <span>${pln(x.price)} brutto (${netPln(x.price)} netto) / ${esc(x.unit)}</span>
            </div>
          </div>
          <div class="psv2-cart-item__ctrl">
            <div class="psv2-stepper psv2-stepper--sm">
              <button type="button" data-ps-act="cart-dec" data-idx="${idx}" aria-label="Zmniejsz ilość">−</button>
              <span>${x.qty} ${esc(x.unit)}</span>
              <button type="button" data-ps-act="cart-inc" data-idx="${idx}" aria-label="Zwiększ ilość">+</button>
            </div>
            <div class="psv2-cart-item__sum">
              <strong>${pln(x.price * x.qty)}</strong>
              <small>${netPln(x.price * x.qty)} netto</small>
            </div>
            <button type="button" class="psv2-cart-rm" data-ps-act="cart-del" data-idx="${idx}" aria-label="Usuń pozycję z koszyka" title="Usuń pozycję">${ICONS.trash}</button>
          </div>
        </article>`;
    };

    const prodSectionHtml = productRows.length
      ? `<section class="psv2-cart-group" aria-label="Produkty w koszyku">
           <div class="psv2-cart-group__head">
             <span class="psv2-cart-group__lbl">Produkty</span>
             <span class="psv2-cart-group__meta">${productRows.length} ${productRows.length === 1 ? 'poz.' : 'poz.'} · <strong>${pln(prodSum)}</strong></span>
           </div>
           <div class="psv2-cart-list">${productRows.map(renderRow).join('')}</div>
         </section>`
      : '';

    const svcSectionHtml = serviceRows.length
      ? `<section class="psv2-cart-group" aria-label="Usługi pracowni LED">
           <div class="psv2-cart-group__head">
             <span class="psv2-cart-group__lbl">Usługi pracowni <span class="psv2-cart-group__pill">WAPRO MAG</span></span>
             <span class="psv2-cart-group__meta">${serviceRows.length} poz. · <strong>${pln(svcSum)}</strong></span>
           </div>
           <div class="psv2-cart-list">${serviceRows.map(renderRow).join('')}</div>
         </section>`
      : '';

    const serviceOnlyWarnHtml = (hasServices && productRows.length === 0)
      ? `<div class="psv2-cart-warn" role="status">
           <div class="psv2-cart-warn__txt">
             <strong>W koszyku jest sama usługa pracowni</strong>
             <span>Jeśli usługę mamy wykonać na nowej taśmie LED lub profilu, dodaj też produkt do koszyka — kolejność dodawania nie ma znaczenia.</span>
           </div>
           ${productCtx ? `<button type="button" class="psv2-btn-outline psv2-cart-warn__btn" data-ps-act="quick-add-current">${ICONS.cart}<span>+ Dodaj aktualny produkt</span></button>` : ''}
         </div>`
      : '';

    const specsPreviewHtml = notes.length
      ? `<details class="psv2-cart-specs"${!cart.length ? ' open' : ''}>
           <summary class="psv2-cart-specs__sum">
             <span class="psv2-cart-specs__left">
               ${ICONS.note}
               <span>Specyfikacja usług i uwagi do zamówienia</span>
               <span class="psv2-cart-specs__cnt">${notes.length}</span>
             </span>
             <span class="psv2-cart-specs__tag">Trafi do Shoper</span>
           </summary>
           <div class="psv2-cart-specs__body">
             ${notes.map((n) => {
               const previewLines = String(n.text || '').split('\n').filter(Boolean).slice(0, 3).join('\n');
               return `
                 <div class="psv2-cart-spec-card">
                   <div class="psv2-cart-spec-card__top">
                     <strong>${esc(n.title)}</strong>
                     <span class="psv2-price-pill">${esc(n.estimateLabel)}</span>
                   </div>
                   <pre><code>${esc(previewLines)}</code></pre>
                 </div>`;
             }).join('')}
             <div class="psv2-cart-specs__actions">
               <button type="button" class="psv2-cart-link-btn" data-ps-act="open-notes">Zarządzaj uwagami i kopiuj szablon →</button>
             </div>
           </div>
         </details>`
      : '';

    const totalsHtml = cart.length
      ? `<div class="psv2-cart-totals">
           ${productRows.length ? `<div class="psv2-cart-totals__row"><span>Produkty (${productRows.length} poz.)</span><strong>${pln(prodSum)}</strong></div>` : ''}
           ${serviceRows.length ? `<div class="psv2-cart-totals__row"><span>Usługi pracowni (${serviceRows.length} poz.)</span><strong>${pln(svcSum)}</strong></div>` : ''}
           ${shippingEval.html}
           <div class="psv2-cart-totals__row is-grand">
             <div class="psv2-cart-totals__lbl">
               <span>Razem do zapłaty</span>
               <small>brutto z VAT 23%</small>
             </div>
             <div class="psv2-cart-totals__val">
               <strong>${pln(sum)}</strong>
               <small>${netPln(sum)} netto B2B</small>
             </div>
           </div>
         </div>`
      : '';

    const guardHtml = (hasServices || notes.length > 0)
      ? `<div class="psv2-cart-guard">
           <div class="psv2-cart-guard__head">${ICONS.guard}<strong>Zasady realizacji usług (Shoper / WAPRO MAG)</strong></div>
           <ul>
             <li><strong>Wyłącznie przedpłata</strong> — płatność za pobraniem jest automatycznie zablokowana.</li>
             <li><strong>Brak prawa zwrotu (art. 38 pkt 3)</strong> — realizacja według specyfikacji klienta.</li>
             <li><strong>Czas realizacji:</strong> +1–2 dni robocze (cięcie/lutowanie) lub +2–4 dni (gotowe oprawy KLUŚ).</li>
           </ul>
         </div>`
      : '';

    const emptyHtml = (!cart.length)
      ? `<div class="psv2-cart-empty${notes.length ? ' is-compact' : ''}">
           <div class="psv2-cart-empty__ico" aria-hidden="true">${ICONS.cart}</div>
           <strong>Koszyk podglądu jest pusty</strong>
           <p>${notes.length
             ? 'Pozycje koszyka są puste, ale zapisana specyfikacja usług czeka poniżej. Dodaj produkt albo usługę ponownie.'
             : 'Dodaj taśmę LED, profil lub usługę pracowni (indeks <code>USL-*</code>), aby sprawdzić jak pozycje i specyfikacja wpadają do Shoper i WAPRO MAG.'}</p>
           <div class="psv2-cart-empty__actions">
             ${productCtx ? `<button type="button" class="psv2-btn-primary" data-ps-act="quick-add-current">${ICONS.cart}<span>Dodaj aktualny produkt</span></button>` : ''}
             <a class="psv2-btn-outline" href="${DATA.hubUrl}">Cennik usług LED</a>
           </div>
         </div>`
      : '';

    const footerHtml = `
      <div class="psv2-dlg-foot__actions">
        ${cart.length
          ? `<button type="button" class="psv2-btn-outline psv2-btn-danger-ghost" data-ps-act="clear-cart">${ICONS.trash}<span class="psv2-lbl-full">Wyczyść koszyk</span><span class="psv2-lbl-short">Wyczyść</span></button>`
          : `<button type="button" class="psv2-btn-outline" data-ps-act="close-dlg"><span>Zamknij</span></button>`}
        <button type="button" class="psv2-btn-primary psv2-kinetic" data-ps-act="open-notes">${ICONS.note}${flipText(`Uwagi / szablon (${notes.length})`, 'Sprawdź specyfikację')}</button>
      </div>`;

    openModal('Podgląd koszyka', emptyHtml + prodSectionHtml + svcSectionHtml + serviceOnlyWarnHtml + specsPreviewHtml + totalsHtml + guardHtml, {
      extraClass: 'cart',
      badge: totalLines > 0 ? `${totalLines} poz.` : (notes.length ? `${notes.length} uwag` : ''),
      subtitle: 'Produkty i usługi pracowni · podgląd Shoper / WAPRO MAG',
      footerHtml
    });
  }

  function openNotesModal() {
    const body = notes.length
      ? notes.map((n, idx) => `
          <article class="psv2-note-item">
            <div class="psv2-note-item__top">
              <strong>${esc(n.title)}</strong>
              <span class="psv2-price-pill">${esc(n.estimateLabel)}</span>
            </div>
            <pre role="region" aria-label="Specyfikacja usługi ${esc(n.title)}" tabindex="0"><code>${esc(n.text)}</code></pre>
            <div class="psv2-note-item__foot">
              <button type="button" class="psv2-dd-btn-note" data-ps-act="del-note" data-idx="${idx}">${ICONS.trash}<span>Usuń wpis</span></button>
            </div>
          </article>`).join('')
      : `<div class="psv2-cart-empty is-compact">
           <div class="psv2-cart-empty__ico" aria-hidden="true">${ICONS.note}</div>
           <strong>Brak zapisanych uwag do zamówienia</strong>
           <p>Skonfiguruj usługę (np. lutowanie, montaż lub lakierowanie IP54), a 3-linijkowa specyfikacja dopisze się tutaj automatycznie.</p>
         </div>`;

    const infoHint = `<p class="psv2-dlg-hint">Podgląd lokalny — zapisane w przeglądarce. W Shoper ten blok trafi bezpośrednio do pola „Uwagi do zamówienia” i zsynchronizuje się z WAPRO MAG.</p>`;

    const footerHtml = `
      <div class="psv2-dlg-foot__actions">
        <button type="button" class="psv2-btn-outline" data-ps-act="open-cart">${ICONS.cart}<span>Koszyk (${cart.reduce((s, x) => s + x.qty, 0)})</span></button>
        ${notes.length ? `<button type="button" class="psv2-btn-outline" data-ps-act="copy-all-notes">${ICONS.copy}<span>Kopiuj uwagi</span></button>` : ''}
        <button type="button" class="psv2-btn-primary" data-ps-act="close-dlg"><span>Wróć do strony</span></button>
      </div>`;

    openModal('Uwagi do zamówienia', body + infoHint, {
      extraClass: 'notes',
      badge: notes.length ? `${notes.length} ${notes.length === 1 ? 'wpis' : 'wpisy'}` : '',
      subtitle: '3-linijkowy szablon dla pracowni LED (Shoper → WAPRO MAG)',
      footerHtml
    });
  }

  function openShippingModal() {
    const rows = isProfileProduct
      ? [
          { cls: 'is-raben', name: 'Kurier Raben', sub: 'Przesyłka dłużycowa 3 m', price: '160,00\u00a0zł', free: false },
          { cls: 'is-dpd', name: 'Transport DPD (po docięciu ≤ 200 cm)', sub: 'Jeśli dotniesz profil 3 m do ≤ 200 cm i wybierzesz utylizację długiego odpadu', price: '24,60\u00a0zł', free: false },
          { cls: 'is-pickup', name: 'Odbiór osobisty', sub: 'PRESCOT Giżycko (ul. Wileńska 1)', price: 'Darmowa', free: true }
        ]
      : [
          { cls: 'is-inpost', name: 'InPost Paczkomaty 24/7', sub: 'Darmowa od 299 zł brutto', price: '13,90\u00a0zł', free: false },
          { cls: 'is-dpd', name: 'Transport DPD', sub: 'Darmowa od 299 zł brutto', price: '24,60\u00a0zł', free: false },
          { cls: 'is-pickup', name: 'Odbiór osobisty', sub: 'PRESCOT Giżycko (ul. Wileńska 1)', price: 'Darmowa', free: true }
        ];
    const html = rows.map((r) => `
      <div class="psv2-ship-row">
        <span class="psv2-carrier-badge ${r.cls}"></span>
        <div class="psv2-ship-row__txt"><strong>${esc(r.name)}</strong>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</div>
        <span class="${r.free ? 'psv2-price-pill' : 'psv2-ship-row__price'}">${esc(r.price)}</span>
      </div>`).join('') +
      `<div class="psv2-cart-guard" style="margin-top:10px;">
         <div class="psv2-cart-guard__head">${ICONS.guard}<strong>Czas realizacji przy usługach pracowni</strong></div>
         <ul>
           <li>Wyłącznie przedpłata: +1–2 dni robocze (cięcie / lutowanie) lub +2–4 dni (gotowe oprawy KLUŚ).</li>
         </ul>
       </div>`;
    openModal('Koszty dostawy i czas realizacji', html, {
      extraClass: 'shipping',
      subtitle: 'Wysyłka z magazynu PRESCOT w Giżycku',
      footerHtml: `<div class="psv2-dlg-foot__actions is-end"><button type="button" class="psv2-btn-primary" data-ps-act="close-dlg"><span>Zamknij</span></button></div>`
    });
  }

  /* --------------------------------------------------------------------------
     1. HEADER REORGANIZATION + CLEAN "Usługi ▾" DROPDOWN (ALL 4 SERVICE PILLARS)
     -------------------------------------------------------------------------- */
  const dropdown = document.createElement('div');
  dropdown.className = 'psv2-dropdown';
  dropdown.id = 'psv2-services-dropdown';
  dropdown.hidden = true;
  dropdown.setAttribute('role', 'region');
  dropdown.setAttribute('aria-label', 'Nasze usługi LED');
  dropdown.innerHTML =
    `<div class="psv2-dd-head">
      <div class="psv2-dd-head__txt">
        <strong>Usługi LED PRESCOT</strong>
        <span>Przygotowanie taśm, profili i sterowania w Giżycku</span>
      </div>
      <button type="button" class="psv2-dd-close" data-ps-act="close-dd" aria-label="Zamknij menu usług">×</button>
    </div>
    <div class="psv2-dd-cards">
      ${DATA.services.map((s) => `
        <a class="psv2-dd-card psv2-dd-card--link" href="${s.url}">
          <div class="psv2-dd-card__ico">${ICONS[s.icon] || ICONS.wrench}</div>
          <div class="psv2-dd-card__body">
            <div class="psv2-dd-card__top">
              <span class="psv2-dd-card__title">${esc(s.menuTitle)}</span>
              <span class="psv2-price-pill">${esc(s.priceBadge)}</span>
            </div>
            <p class="psv2-dd-card__desc">${esc(s.menuDesc)}</p>
          </div>
        </a>`).join('')}
    </div>
    <div class="psv2-dd-foot">
      <span class="psv2-dd-foot__meta">Przedpłata · realizacja +1–4 dni rob.</span>
      <a class="psv2-dd-all" href="${DATA.hubUrl}"><span>Wszystkie usługi i cennik</span>${ICONS.arrow}</a>
    </div>`;
  document.body.append(dropdown);

  let activeTrigger = null;

  function positionDropdown(trigger) {
    if (!trigger) return;
    const r = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const isNarrow = vw < 680;
    const ddW = isNarrow ? Math.min(440, vw - 20) : Math.min(680, vw - 24);
    const top = Math.min(window.innerHeight - 160, Math.max(52, r.bottom + 8));
    const left = isNarrow
      ? Math.round((vw - ddW) / 2)
      : Math.min(vw - ddW - 12, Math.max(12, r.right - ddW));
    dropdown.style.top = `${Math.round(top)}px`;
    dropdown.style.left = `${Math.round(left)}px`;
    dropdown.style.width = `${Math.round(ddW)}px`;
  }

  function openDropdown(trigger) {
    activeTrigger = trigger;
    positionDropdown(trigger);
    dropdown.hidden = false;
    $$('.psv2-nav-trigger, .psv2-mob-trigger').forEach((b) => b.setAttribute('aria-expanded', String(b === trigger)));
  }

  function closeDropdown() {
    dropdown.hidden = true;
    $$('.psv2-nav-trigger, .psv2-mob-trigger').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    activeTrigger = null;
  }

  function setupHeader() {
    const header = $('#main-header');
    if (!header) return;

    document.documentElement.classList.add('pv908-ready', 'pv908-done');
    $$('.pv85-tw-overlay, #pv908-page-curtain, .pv908-curtain, #main-header .pv905-top-lead, #main-header .pv82-brand-tagline--mob').forEach((el) => el.remove());

    $$('#main-header [data-module-name="basket_preview"] .indicator svg').forEach((svg) => {
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.9');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.classList.add('psv2-hdr-cart-svg');
      svg.innerHTML = '<path d="M3 4.5h2.4l2.1 10.2a1.8 1.8 0 0 0 1.8 1.4h8.4a1.8 1.8 0 0 0 1.74-1.36L21 8H6.4" fill="currentColor" fill-opacity="0.09"/><circle cx="9.8" cy="19.6" r="1.45" fill="currentColor" stroke="none"/><circle cx="17.4" cy="19.6" r="1.45" fill="currentColor" stroke="none"/>';
    });

    const utilRight = $('#prescot-v66-topbar .pv66-util-right');
    const serviceLine = $('.prescot-service-line', header);
    const userMenuCols = $$('#main-header [data-module-name="user_menu"]').map((m) => m.closest('.grid__col')).filter(Boolean);

    if (utilRight) {
      const oldKontakt = $('.pv66-nav-link', utilRight);
      const oldB2B = $('.pv66-nav-b2b', utilRight);

      if (serviceLine && oldKontakt && !$('.psv2-top-kontakt', serviceLine)) {
        const kLink = document.createElement('a');
        kLink.className = 'psv2-top-kontakt psv2-kinetic';
        kLink.href = DATA.hubUrl + '#kontakt-uslugi';
        kLink.innerHTML = flipText('Kontakt', 'Zadzwoń');
        serviceLine.prepend(kLink);
      }
      if (oldB2B) {
        userMenuCols.forEach((col) => {
          if (!$('.psv2-hdr-b2b-wrap', col)) {
            const wrap = document.createElement('div');
            wrap.className = 'psv2-hdr-b2b-wrap';
            wrap.innerHTML = `<a class="psv2-hdr-b2b psv2-kinetic" href="https://www.prescot.pl/b2b" target="_blank" rel="noopener">${flipText('B2B', 'Hurt')}<span class="psv2-hdr-b2b-arr" aria-hidden="true">↗</span></a>`;
            col.append(wrap);
          }
        });
      }

      utilRight.innerHTML = `
        <button type="button" class="psv2-nav-trigger" aria-expanded="false" aria-controls="psv2-services-dropdown">
          ${ICONS.wrench}<span>Usługi</span>${ICONS.chev}
        </button>`;
    }

    if (!$('.psv2-mob-trigger', header)) {
      const mobBtn = document.createElement('button');
      mobBtn.type = 'button';
      mobBtn.className = 'psv2-mob-trigger';
      mobBtn.setAttribute('aria-expanded', 'false');
      mobBtn.setAttribute('aria-controls', 'psv2-services-dropdown');
      mobBtn.innerHTML = `${ICONS.wrench}<span>Usługi</span>${ICONS.chev}`;
      header.append(mobBtn);
    }

    const pcTrigger = $('.psv2-nav-trigger', header);
    const mobTrigger = $('.psv2-mob-trigger', header);
    const bindTrigger = (btn) => {
      if (!btn) return;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!dropdown.hidden && activeTrigger === btn) closeDropdown();
        else openDropdown(btn);
      });
    };
    bindTrigger(pcTrigger);
    bindTrigger(mobTrigger);

    window.addEventListener('resize', () => { if (!dropdown.hidden && activeTrigger) positionDropdown(activeTrigger); });
    window.addEventListener('scroll', () => { if (!dropdown.hidden && activeTrigger) positionDropdown(activeTrigger); }, { passive: true });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dropdown.hidden) closeDropdown(); });
    document.addEventListener('click', (e) => {
      if (!dropdown.hidden && !dropdown.contains(e.target) && !e.target.closest('.psv2-nav-trigger, .psv2-mob-trigger')) {
        closeDropdown();
      }
    });
  }

  /* --------------------------------------------------------------------------
     2. BUY BOX AVAILABILITY CAPTION + LOGISTICS HAIRLINE DIVIDER
     -------------------------------------------------------------------------- */
  function setupBuyBoxAvailability() {
    if (!isProduct) return;
    $$('product-availability [slot="product-availability-description"]').forEach((span) => {
      const clean = (span.textContent || '').replace(/:\s*$/, '').trim();
      if (clean) span.textContent = clean;
    });
  }

  function setupBuyBoxLogistics() {
    if (!isProduct) return;
    const freeNoteHtml = isProfileProduct
      ? `<span class="psv2-free-note is-excl" title="Przesyłki dłużycowe 3 m (Raben) nie podlegają darmowej dostawie">Gabaryt 3 m · bez darmowej</span>`
      : `<span class="psv2-free-note" data-psv2-free-note>Darmowa od 299\u00a0zł</span>`;

    const shipInner = isProfileProduct
      ? `<span class="psv2-log-left">${ICONS.clock}<span>Wysyłka: <strong>14 dni</strong></span></span><span class="psv2-log-sep" aria-hidden="true"></span><span class="psv2-deliv-items"><span class="psv2-deliv-opt"><strong class="psv2-deliv-price">160,00\u00a0zł</strong><span class="psv2-carrier-badge is-raben" title="Kurier Raben — dłużyca 3 m"></span></span></span><span class="psv2-log-sep psv2-free-sep" aria-hidden="true"></span>${freeNoteHtml}`
      : `<span class="psv2-log-left">${ICONS.clock}<span>Wysyłka: <strong>24h</strong></span><span class="psv2-ship-pill">jutro</span></span><span class="psv2-log-sep" aria-hidden="true"></span><span class="psv2-deliv-items"><span class="psv2-deliv-opt"><strong class="psv2-deliv-price">13,90\u00a0zł</strong><span class="psv2-carrier-badge is-inpost" title="InPost Paczkomaty 24/7"></span></span><span class="psv2-deliv-sep" aria-hidden="true"></span><span class="psv2-deliv-opt"><strong class="psv2-deliv-price">24,60\u00a0zł</strong><span class="psv2-carrier-badge is-dpd" title="Kurier DPD"></span></span></span><span class="psv2-log-sep psv2-free-sep" aria-hidden="true"></span>${freeNoteHtml}`;

    $$('[data-module-name="product_shipping_time"] .product-shipping-time').forEach((el) => {
      el.classList.add('psv2-logistics-unified');
      el.innerHTML = shipInner;
      el.dataset.psAct = 'open-shipping';
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.title = 'Kliknij, aby zobaczyć szczegóły dostawy';
    });
    // Hide the redundant second shipping row so all logistics sit cleanly in ONE row on PC & unified compact card on mobile
    $$('[data-module-name="product_shipping_prices"]').forEach((mod) => {
      mod.classList.add('psv2-ship-merged-hidden');
    });
    $$('.psv2-mob-delivery').forEach((el) => el.remove());
  }

  /* --------------------------------------------------------------------------
     3. ELECTROTECHNICAL DETECTOR + FACTORY GAUGE ADVISOR + EXACT V3 PRICING ENGINE
     -------------------------------------------------------------------------- */
  function detectStripElectrical() {
    const h1 = ($('h1')?.textContent || productCtx?.name || '');
    const specs = ($('.prescot-pdp-keyspecs')?.textContent || '');
    const src = `${h1} ${specs}`;
    const vMatch = src.match(/\b(12|24|48)\s*V\b/i);
    const wMatch = src.match(/(\d+(?:[.,]\d+)?)\s*W\s*\/\s*m/i);
    const lenMatch = src.match(/\b(5|10|15|20|50)\s*m\b/i);
    const voltageV = vMatch ? Number(vMatch[1]) : 24;
    const wattsPerM = wMatch ? Number(wMatch[1].replace(',', '.')) : 9.6;
    const rollM = lenMatch ? Number(lenMatch[1]) : 5;
    const lower = src.toLowerCase();
    const stripType = /\brgbw\b/.test(lower) ? 'rgbw'
      : /\brgb\b/.test(lower) ? 'rgb'
      : /\bcct\b/.test(lower) ? 'cct'
      : (productCtx?.stripType || 'mono');
    const stripTech = /\b(cob|wcob)\b/.test(lower) ? 'cob' : (productCtx?.stripTech || 'smd');
    const isIP = /\bip\s*(54|65|66|67|68)\b/.test(lower) || !!productCtx?.isIP;
    const profileClass = productCtx?.profileClass || (/\b(ram-tek|kozel|lipod|lokom|50\b)/i.test(lower) ? 'arch' : 'std');
    return { voltageV, wattsPerM, rollM, stripType, stripTech, isIP, profileClass };
  }

  function factoryCrossSection(elec, leadCm) {
    const watts = (elec?.wattsPerM || 9.6) * Math.min(5, elec?.rollM || 5);
    const currentA = watts / (elec?.voltageV || 24);
    const lenM = Math.max(0.15, (Number(leadCm) || 15) / 100);
    if (currentA > 4.5 || (currentA > 2.5 && lenM >= 2.0)) return '1,0 mm²';
    if (currentA > 2.2 || lenM >= 1.5) return '0,75 mm²';
    return '0,5 mm²';
  }

  function pickSmartWire(stripType, wirePerEndCm, colorPref, elec) {
    const group = DATA.wiresByType[stripType] || DATA.wiresByType.mono;
    const wires = group.wires || [];
    const gauges = [...new Set(wires.map((w) => Number(w.gauge) || 0.35))].sort((a, b) => a - b);
    const thinGauge = gauges[0] || 0.35;
    const heavyGauge = gauges[gauges.length - 1] || thinGauge;

    const feedM = Math.min(Math.max(1, elec?.rollM || 5), 5);
    const voltageV = elec?.voltageV || 24;
    const wattsPerM = elec?.wattsPerM || 9.6;
    const currentA = (wattsPerM * feedM) / voltageV;
    const leadM = Math.max(0.15, (Number(wirePerEndCm) || 100) / 100);
    const dropThinPct = ((2 * leadM * currentA * 0.0178) / (thinGauge * voltageV)) * 100;
    const needsHeavy = heavyGauge > thinGauge && (currentA > 3.0 || dropThinPct > 3.0);
    const activeGauge = needsHeavy ? heavyGauge : thinGauge;

    const matchingGaugeWires = wires.filter((w) => (Number(w.gauge) || thinGauge) === activeGauge);
    const colorOptions = matchingGaugeWires.filter((w) => w.color);
    const chosen = matchingGaugeWires.find((w) => w.color === colorPref) || matchingGaugeWires[0] || wires[0];
    return { wire: chosen, colorOptions, needsHeavy, activeGauge, currentA, dropThinPct };
  }

  /* V34: Pure per-row saved spec helpers (locks model + cut/mount/solder + length + offcut) */
  function isValidNumberRange(val, minVal, maxVal) {
    if (val === '' || val === null || val === undefined) return false;
    const n = Number(String(val).replace(',', '.'));
    return Number.isFinite(n) && n >= minVal && n <= maxVal;
  }

  function formatCiecieRowText(r) {
    return `${r.length} cm / cięcie ${r.angle}° / ${r.waste === 'tak' ? 'odeślij' : 'zostaw'}`;
  }

  function formatLutRowText(r) {
    const patShort = { single: '1 koniec', double: 'oba końce', bridge: 'mostek', direct: 'na styk' }[r.connPattern || 'single'] || '1 koniec';
    const wireTxt = r.connPattern === 'direct' ? '' : ` / przewód ${r.wireTierCm || 15} cm`;
    const typeTxt = !isStripProduct ? ` / ${(r.stripType || 'mono').toUpperCase()}` : '';
    return `${r.length} cm / ${patShort}${wireTxt}${typeTxt}`;
  }

  function formatMontazRowText(r) {
    const exitShort = { lewa: 'lewa', prawa: 'prawa', spod: 'od spodu', dwustronne: 'oba końce' }[r.wireExit || 'lewa'] || 'lewa';
    const rowsLbl = r.stripRows === 3
      ? `3 taśmy (${r.stripWidth3 || '8 mm'}, ${r.stripType3 || 'MONO'})`
      : (r.stripRows === 2 ? '2 taśmy' : '1 taśma');
    const extras = [
      r.bundleCut ? '+cięcie 90°' : '',
      r.bundleSolder ? '+lutowanie' : '',
      r.waste === 'tak' ? 'odeślij' : 'zostaw'
    ].filter(Boolean).join(' / ');
    return `${r.length} cm / ${rowsLbl} / wyjście: ${exitShort} / ${extras}`;
  }

  function formatSavedRowText(mode, r) {
    if (mode === 'ciecie') return formatCiecieRowText(r);
    if (mode === 'lutowanie') return formatLutRowText(r);
    if (mode === 'montaz') return formatMontazRowText(r);
    return '';
  }

  function buildDraftRow(mode, state) {
    const snap = getCurrentModelSnap(mode, state);
    if (mode === 'ciecie') {
      if (!isValidNumberRange(state.draftLength, 5, 300)) return null;
      return {
        id: 'draft',
        isDraft: true,
        modelSku: snap.sku,
        modelLabel: snap.short,
        profileClass: state.profileClass || 'std',
        length: Math.round(Number(state.draftLength)),
        pieces: Math.max(1, Math.min(99, Math.floor(Number(state.draftPieces) || 1))),
        angle: state.angle === '45' ? '45' : '90',
        waste: state.wasteOption === 'tak' ? 'tak' : 'nie',
        inCart: false
      };
    }
    if (mode === 'lutowanie') {
      if (!isValidNumberRange(state.draftLength, 5, 1000)) return null;
      return {
        id: 'draft',
        isDraft: true,
        modelSku: snap.sku,
        modelLabel: snap.short,
        stripType: state.stripType || 'mono',
        stripTech: state.stripTech || 'smd',
        isIP: !!state.isIP,
        connPattern: state.connPattern || 'single',
        wireTierCm: Number(state.wireTierCm) || 15,
        length: Math.round(Number(state.draftLength)),
        pieces: Math.max(1, Math.min(99, Math.floor(Number(state.draftPieces) || 1))),
        waste: state.wasteOption === 'tak' ? 'tak' : 'nie',
        inCart: false
      };
    }
    if (mode === 'montaz') {
      if (!isValidNumberRange(state.draftLength, 10, 300)) return null;
      const rows = [1, 2, 3].includes(Number(state.stripRows)) ? Number(state.stripRows) : 1;
      return {
        id: 'draft',
        isDraft: true,
        modelSku: snap.sku,
        modelLabel: snap.short,
        profileClass: state.profileClass || 'std',
        stripType: state.stripType || 'mono',
        stripRows: rows,
        stripWidth3: state.stripWidth3 || '8 mm',
        stripType3: state.stripType3 || 'MONO',
        stripModel3: String(state.stripModel3 || '').trim(),
        length: Math.round(Number(state.draftLength)),
        pieces: Math.max(1, Math.min(99, Math.floor(Number(state.draftPieces) || 1))),
        wireExit: state.wireExit || 'lewa',
        wireTierCm: Number(state.wireTierCm) || 15,
        bundleCut: !!state.bundleCut,
        bundleSolder: !!state.bundleSolder,
        waste: state.wasteOption === 'tak' ? 'tak' : 'nie',
        inCart: false
      };
    }
    return null;
  }

  function getEffectiveRows(mode, state, opts = {}) {
    const saved = Array.isArray(state.savedItems) ? state.savedItems : [];
    const draft = buildDraftRow(mode, state);
    if (opts.onlyPending) {
      return [...saved.filter((x) => !x.inCart), ...(draft ? [draft] : [])];
    }
    return [...saved, ...(draft ? [draft] : [])];
  }

  function priceSingleRow(mode, r) {
    const pieces = Math.max(1, Math.floor(Number(r.pieces) || 1));
    if (mode === 'ciecie') {
      const cls = DATA.profileClasses[r.profileClass] || DATA.profileClasses.std;
      const unit = r.angle === '45' ? cls.price45 : cls.price90;
      return { cost: unit * pieces, isQuote: false, skus: [r.angle === '45' ? cls.sku45 : cls.sku90] };
    }
    if (mode === 'lutowanie') {
      const rate = DATA.solderRates[r.stripType] || DATA.solderRates.mono;
      const ptsPerUnit = (r.connPattern === 'double' || r.connPattern === 'bridge') ? 2 : 1;
      const totalPts = ptsPerUnit * pieces;
      let cost = rate.price * totalPts;
      const skus = [rate.sku];
      if (r.isIP) {
        cost += DATA.ipSealAddon.price * totalPts;
        skus.push(DATA.ipSealAddon.sku);
      }
      if (r.connPattern !== 'direct') {
        const tier = DATA.wireTiers.find((t) => t.cm === Number(r.wireTierCm)) || DATA.wireTiers[0];
        if (tier && tier.cm > 15) {
          const isMulti = r.stripType === 'rgb' || r.stripType === 'rgbw';
          const leadCount = r.connPattern === 'double' ? (2 * pieces) : pieces;
          cost += (isMulti ? tier.rgbPrice : tier.basePrice) * leadCount;
          skus.push(isMulti ? tier.skuRgb : tier.skuBase);
        }
      }
      return { cost, isQuote: false, skus };
    }
    if (mode === 'montaz') {
      if (Number(r.stripRows) === 3) {
        return { cost: 0, isQuote: true, skus: [] };
      }
      const rows = Number(r.stripRows) === 2 ? 2 : 1;
      const stripM = ((Number(r.length) || 0) * pieces / 100) * rows;
      const billedMb = Math.max(1, Math.ceil(stripM));
      let cost = billedMb * 25.00;
      const skus = ['USL-MON-MB'];
      if (r.bundleCut) {
        const cls = r.profileClass === 'arch' || rows === 2 ? DATA.profileClasses.arch : DATA.profileClasses.std;
        cost += cls.price90 * pieces;
        skus.push(cls.sku90);
      }
      if (r.bundleSolder) {
        const rate = DATA.solderRates[r.stripType] || DATA.solderRates.mono;
        const pts = pieces * (r.wireExit === 'dwustronne' ? 2 : 1) * rows;
        cost += rate.price * pts;
        skus.push(rate.sku);
      }
      return { cost, isQuote: false, skus };
    }
    return { cost: 0, isQuote: false, skus: [] };
  }

  /* Returns deterministic gross/net estimate AND concrete WAPRO MAG / Shoper USL-* line items */
  function calcEstimate(mode, state, opts = {}) {
    const items = [];
    const snap = getCurrentModelSnap(mode, state);

    if (mode === 'lutowanie' || mode === 'przewody') {
      const rows = getEffectiveRows('lutowanie', state, opts);
      if (!rows.length) {
        return {
          cost: 0,
          label: '0,00\u00a0zł',
          netLabel: '0,00\u00a0zł',
          breakdown: 'Wpisz długość odcinka (5–1000 cm)',
          cartLineItems: [],
          totalPts: 0,
          leadTime: '+1–2 dni robocze'
        };
      }

      const grouped = new Map();
      const pushLine = (key, payload, rowMeta) => {
        const cur = grouped.get(key);
        if (cur) {
          cur.qty += payload.qty;
          if (rowMeta && !cur._metas.includes(rowMeta)) cur._metas.push(rowMeta);
        } else {
          grouped.set(key, { ...payload, _metas: rowMeta ? [rowMeta] : [] });
        }
      };

      let totalPtsAll = 0;
      rows.forEach((r) => {
        const rate = DATA.solderRates[r.stripType] || DATA.solderRates.mono;
        const pattern = r.connPattern || 'single';
        const ptsPerUnit = (pattern === 'double' || pattern === 'bridge') ? 2 : 1;
        const units = Math.max(1, Math.min(99, Math.floor(Number(r.pieces) || 1)));
        const totalPts = ptsPerUnit * units;
        totalPtsAll += totalPts;
        const rowMeta = `${r.modelLabel ? r.modelLabel + ' · ' : ''}${formatLutRowText(r)}${units > 1 ? ` × ${units}` : ''}`;

        pushLine(rate.sku, {
          sku: rate.sku,
          name: `Lutowanie taśmy LED ${rate.label} IP20 (przewód 15 cm w cenie)`,
          price: rate.price,
          qty: totalPts,
          unit: 'pkt',
          isService: true
        }, rowMeta);

        if (r.isIP) {
          pushLine(DATA.ipSealAddon.sku, {
            sku: DATA.ipSealAddon.sku,
            name: DATA.ipSealAddon.name,
            price: DATA.ipSealAddon.price,
            qty: totalPts,
            unit: 'pkt',
            isService: true
          }, rowMeta);
        }

        if (pattern !== 'direct') {
          const tier = DATA.wireTiers.find((t) => t.cm === Number(r.wireTierCm)) || DATA.wireTiers[0];
          if (tier && tier.cm > 15) {
            const isMulti = r.stripType === 'rgb' || r.stripType === 'rgbw';
            const leadCount = pattern === 'double' ? (2 * units) : units;
            const unitPrice = isMulti ? tier.rgbPrice : tier.basePrice;
            const sku = isMulti ? tier.skuRgb : tier.skuBase;
            pushLine(sku, {
              sku,
              name: `Dopłata za dłuższy przewód ${tier.cm} cm (${isMulti ? 'RGB/RGBW ×1,5' : 'MONO/CCT'})`,
              price: unitPrice,
              qty: leadCount,
              unit: 'odc.',
              isService: true
            }, rowMeta);
          }
        }
      });

      grouped.forEach((val) => {
        const { _metas, ...line } = val;
        line.meta = _metas.join('; ');
        items.push(line);
      });

      const cost = items.reduce((s, it) => s + it.price * it.qty, 0);
      const parts = items.map((it) => `${it.qty} × ${pln(it.price)} (${it.sku})`);
      return {
        cost,
        label: pln(cost),
        netLabel: netPln(cost),
        breakdown: parts.join(' + '),
        cartLineItems: items,
        totalPts: totalPtsAll,
        leadTime: '+1–2 dni robocze'
      };
    }

    if (mode === 'ciecie') {
      const rows = getEffectiveRows('ciecie', state, opts);
      if (!rows.length) {
        return {
          cost: 0,
          label: '0,00\u00a0zł',
          netLabel: '0,00\u00a0zł',
          breakdown: 'Wpisz długość odcinka (5–300 cm)',
          cartLineItems: [],
          cuts: 0,
          leadTime: state.profileClass === 'arch' ? '+2–4 dni robocze' : '+1–2 dni robocze'
        };
      }

      const grouped = new Map();
      let totalCuts = 0;
      let hasArch = false;
      rows.forEach((r) => {
        const cls = DATA.profileClasses[r.profileClass] || DATA.profileClasses.std;
        if (cls.id === 'arch') hasArch = true;
        const is45 = r.angle === '45';
        const unitPrice = is45 ? cls.price45 : cls.price90;
        const sku = is45 ? cls.sku45 : cls.sku90;
        const qty = Math.max(1, Math.floor(Number(r.pieces) || 1));
        totalCuts += qty;
        const rowMeta = `${r.modelLabel ? r.modelLabel + ' · ' : ''}${formatCiecieRowText(r)}${qty > 1 ? ` × ${qty}` : ''}`;
        const cur = grouped.get(sku);
        if (cur) {
          cur.qty += qty;
          cur._metas.push(rowMeta);
        } else {
          grouped.set(sku, {
            sku,
            name: `Cięcie profilu LED + klosza ${is45 ? '45° narożnik' : '90°'} (${cls.shortName})`,
            price: unitPrice,
            qty,
            unit: 'cięcie',
            isService: true,
            _metas: [rowMeta]
          });
        }
      });

      grouped.forEach((val) => {
        const { _metas, ...line } = val;
        line.meta = _metas.join('; ');
        items.push(line);
      });

      const cost = items.reduce((s, it) => s + it.price * it.qty, 0);
      const parts = items.map((it) => `${it.qty} × ${pln(it.price)} (${it.sku})`);
      return {
        cost,
        label: pln(cost),
        netLabel: netPln(cost),
        breakdown: parts.join(' + '),
        cartLineItems: items,
        cuts: totalCuts,
        leadTime: hasArch ? '+2–4 dni robocze' : '+1–2 dni robocze'
      };
    }

    if (mode === 'montaz') {
      const rows = getEffectiveRows('montaz', state, opts);
      const stdRows = rows.filter((r) => Number(r.stripRows) !== 3);
      const quoteRows = rows.filter((r) => Number(r.stripRows) === 3);

      if (!rows.length) {
        if (Number(state.stripRows) === 3) {
          return {
            cost: 0,
            isQuoteOnly: true,
            hasQuoteRows: true,
            label: 'Wycena',
            netLabel: '3 taśmy LED · wycena indyw.',
            breakdown: 'Wklejenie 3 taśm LED — wycena indywidualna',
            cartLineItems: [],
            fixtureM: 0,
            billedMb: 0,
            leadTime: '+2–4 dni robocze'
          };
        }
        return {
          cost: 0,
          label: '0,00\u00a0zł',
          netLabel: '0,00\u00a0zł',
          breakdown: 'Wpisz długość oprawy (10–300 cm)',
          cartLineItems: [],
          fixtureM: 0,
          billedMb: 0,
          leadTime: '+2–4 dni robocze'
        };
      }

      if (!stdRows.length && quoteRows.length > 0) {
        const totalFixtureM = quoteRows.reduce((s, r) => s + ((Number(r.length) || 0) * Math.max(1, Number(r.pieces) || 1)) / 100, 0);
        return {
          cost: 0,
          isQuoteOnly: true,
          hasQuoteRows: true,
          label: 'Wycena',
          netLabel: `3 taśmy LED · ${totalFixtureM.toFixed(2).replace('.', ',')} m`,
          breakdown: `Montaż 3 taśm LED (${quoteRows.length} poz.) — wycena indywidualna`,
          cartLineItems: [],
          fixtureM: totalFixtureM,
          billedMb: 0,
          leadTime: '+2–4 dni robocze'
        };
      }

      let totalFixtureM = 0;
      let totalStripM = 0;
      const monMetas = [];
      const cutGroups = new Map();
      const solderGroups = new Map();

      stdRows.forEach((r) => {
        const qty = Math.max(1, Math.floor(Number(r.pieces) || 1));
        const rowsN = Number(r.stripRows) === 2 ? 2 : 1;
        const fM = ((Number(r.length) || 0) * qty) / 100;
        totalFixtureM += fM;
        totalStripM += fM * rowsN;
        const rowMeta = `${r.modelLabel ? r.modelLabel + ' · ' : ''}${formatMontazRowText(r)}${qty > 1 ? ` × ${qty}` : ''}`;
        monMetas.push(rowMeta);

        if (r.bundleCut) {
          const cls = r.profileClass === 'arch' || rowsN === 2 ? DATA.profileClasses.arch : DATA.profileClasses.std;
          const cur = cutGroups.get(cls.sku90);
          if (cur) { cur.qty += qty; cur._metas.push(rowMeta); }
          else {
            cutGroups.set(cls.sku90, {
              sku: cls.sku90,
              name: `Cięcie profilu LED + klosza 90° (${cls.shortName})`,
              price: cls.price90,
              qty,
              unit: 'cięcie',
              isService: true,
              _metas: [rowMeta]
            });
          }
        }
        if (r.bundleSolder) {
          const rate = DATA.solderRates[r.stripType] || DATA.solderRates.mono;
          const pts = qty * (r.wireExit === 'dwustronne' ? 2 : 1) * rowsN;
          const cur = solderGroups.get(rate.sku);
          if (cur) { cur.qty += pts; cur._metas.push(rowMeta); }
          else {
            solderGroups.set(rate.sku, {
              sku: rate.sku,
              name: `Lutowanie taśmy LED ${rate.label} IP20 (przewód 15 cm w cenie)`,
              price: rate.price,
              qty: pts,
              unit: 'pkt',
              isService: true,
              _metas: [rowMeta]
            });
          }
        }
      });

      const billedMb = Math.max(1, Math.ceil(totalStripM));
      items.push({
        sku: 'USL-MON-MB',
        name: 'Wklejenie taśmy w profil + złożenie oprawy „Plug & Play”',
        price: 25.00,
        qty: billedMb,
        unit: 'mb',
        meta: monMetas.join('; '),
        isService: true
      });
      cutGroups.forEach((v) => { const { _metas, ...line } = v; line.meta = _metas.join('; '); items.push(line); });
      solderGroups.forEach((v) => { const { _metas, ...line } = v; line.meta = _metas.join('; '); items.push(line); });

      const cost = items.reduce((s, it) => s + it.price * it.qty, 0);
      const parts = items.map((it) => `${it.qty} ${it.unit} × ${pln(it.price)} (${it.sku})`);
      if (quoteRows.length > 0) parts.push(`+ ${quoteRows.length} poz. (3 taśmy — wycena)`);
      return {
        cost,
        hasQuoteRows: quoteRows.length > 0,
        label: pln(cost),
        netLabel: quoteRows.length > 0 ? `${netPln(cost)} + wycena 3×LED` : netPln(cost),
        breakdown: parts.join(' + '),
        cartLineItems: items,
        fixtureM: totalFixtureM,
        billedMb,
        leadTime: '+2–4 dni robocze'
      };
    }

    if (mode === 'lakierowanie') {
      const m = Math.max(0.5, Number(state.lakierLenM) || 5);
      const qty = Math.max(1, Math.min(99, Math.floor(Number(state.lakierQty) || 1)));
      const totalM = +(m * qty).toFixed(2);
      return {
        cost: 0,
        isQuoteOnly: true,
        label: 'Wycena',
        netLabel: `${String(totalM).replace('.', ',')} m · IP54`,
        breakdown: `Lakierowanie IP54 · ${String(totalM).replace('.', ',')} m (USL-LAK-IP54)`,
        cartLineItems: [],
        leadTime: '+2–4 dni robocze'
      };
    }

    if (mode === 'koszulka') {
      const m = Math.max(0.5, Number(state.koszLenM) || 5);
      const qty = Math.max(1, Math.min(99, Math.floor(Number(state.koszQty) || 1)));
      const totalM = +(m * qty).toFixed(2);
      const sealed = state.koszMode !== 'sleeveOnly';
      if (sealed) {
        items.push({
          sku: DATA.ipSealAddon.sku,
          name: `Koszulka silikonowa IP67 z zaślepkami (${String(m).replace('.', ',')} m × ${qty} szt.)`,
          price: DATA.ipSealAddon.price,
          qty,
          unit: 'odc.',
          meta: `${snap.short} · ${String(m).replace('.', ',')} m × ${qty} szt. / gotowy IP67`,
          isService: true
        });
      }
      const cost = items.reduce((s, it) => s + it.price * it.qty, 0);
      return {
        cost,
        isQuoteOnly: !sealed,
        label: sealed ? pln(cost) : 'Wycena',
        netLabel: sealed ? netPln(cost) : `${String(totalM).replace('.', ',')} m · IP67`,
        breakdown: sealed
          ? `${qty} odc. × ${pln(DATA.ipSealAddon.price)} (${DATA.ipSealAddon.sku})`
          : `Sama koszulka IP67 · ${String(totalM).replace('.', ',')} m`,
        cartLineItems: items,
        leadTime: '+1–2 dni robocze'
      };
    }

    // mode === 'akcesoria' (single active sub-service via state.accMode: 'dc' | 'pair' | 'custom')
    const accMode = state.accMode || 'dc';
    const dcQty = accMode === 'dc' ? Math.max(1, Math.min(99, Math.floor(Number(state.dcQty) || 1))) : 0;
    const pairQty = accMode === 'pair' ? Math.max(1, Math.min(99, Math.floor(Number(state.pairQty) || 1))) : 0;
    const customPln = accMode === 'custom' ? Math.max(1, Math.min(9999, Math.floor(Number(state.customPln) || 50))) : 0;
    const dcWireCm = Number(state.dcWireCm) || 15;
    const dcKindLbl = state.dcKind === 'gniazdo' ? 'gniazda DC' : 'wtyku DC';
    const pairTypeLbl = (state.pairType || 'mono').toUpperCase();
    const modelPrefix = productCtx ? `${snap.short} · ` : '';

    if (dcQty > 0) {
      items.push({
        sku: DATA.accessoryRates.dcPlug.sku,
        name: `Przylutowanie ${dcKindLbl} 5.5/2.1 (przewód ${dcWireCm} cm)`,
        price: DATA.accessoryRates.dcPlug.price,
        qty: dcQty,
        unit: 'szt.',
        meta: `${modelPrefix}${dcKindLbl} / przewód ${dcWireCm} cm`,
        isService: true
      });
      if (dcWireCm >= 50) {
        items.push({
          sku: 'USL-PRZ-50',
          name: `Dopłata za dłuższy przewód ${dcWireCm} cm przy wtyku DC`,
          price: 4.00,
          qty: dcQty,
          unit: 'szt.',
          meta: `${modelPrefix}przewód ${dcWireCm} cm do ${dcKindLbl}`,
          isService: true
        });
      }
    }
    if (pairQty > 0) {
      const pairName = state.pairType === 'digital'
        ? `Parowanie + programowanie sterownika SPI DIGITAL (MiBoxer SPIR3 + ${state.digitalRemote === 'b6' ? 'Panel B6' : 'Pilot C6'}, ${state.digitalLenM || 5} m)`
        : `Parowanie sterownika ${pairTypeLbl} + podpięcie zasilacza (przewód ${dcWireCm} cm)`;
      items.push({
        sku: DATA.accessoryRates.pairing.sku,
        name: pairName,
        price: DATA.accessoryRates.pairing.price,
        qty: pairQty,
        unit: 'kpl.',
        meta: `${modelPrefix}${state.pairType === 'digital' ? `DIGITAL SPI · ${state.digitalLenM || 5} m` : `${pairTypeLbl} · przewód ${dcWireCm} cm`}`,
        isService: true
      });
    }
    if (customPln > 0) {
      items.push({
        sku: DATA.accessoryRates.customUnit.sku,
        name: DATA.accessoryRates.customUnit.name,
        price: DATA.accessoryRates.customUnit.price,
        qty: customPln,
        unit: 'szt.',
        meta: `${modelPrefix}${state.notes.trim() || 'Wycena indywidualna'}`,
        isService: true
      });
    }

    const cost = items.reduce((s, it) => s + it.price * it.qty, 0);
    const breakdown = items.length
      ? items.map((it) => `${it.qty} × ${pln(it.price)} (${it.sku})`).join(' + ')
      : 'Wybierz wtyk DC, parowanie lub kwotę usługi indywidualnej';

    return {
      cost,
      label: cost > 0 ? pln(cost) : '0,00\u00a0zł',
      netLabel: netPln(cost),
      breakdown,
      cartLineItems: items,
      leadTime: customPln > 0 ? '+2–4 dni robocze' : '+1–2 dni robocze'
    };
  }

  /* --------------------------------------------------------------------------
     4. REAL PRESCOT STUDIO PHOTO PREVIEW CARDS (ZERO COMPETITOR CARTOON SVGS)
  /* --------------------------------------------------------------------------
     4. PRESCOT TECHNICAL TOP-VIEW STRIP RENDERER ("RZUT Z GÓRY")
        Exact visual language of Karta techniczna – DELUX CCT 160.pdf:
        warm PCB #e9e9e5, copper pads #bc8264/#8b654e, ceramic LEDs #f5f3eb,
        warm/cool phosphors #f3a755/#eec35e, SMD resistors #454849.
        MONO (2 pads), CCT (3 pads), RGB (4 pads), RGBW (5 pads) — NO Digital/IC.
     -------------------------------------------------------------------------- */
  function renderPrescotStripTopView(stripType, pattern, opts = {}) {
    const type = ['mono', 'cct', 'rgb', 'rgbw'].includes(stripType) ? stripType : 'mono';
    const allowed = ['strip', 'single', 'double', 'bridge', 'direct', 'clip-straight', 'clip-bridge', 'clip-corner', 'clip-feed'];
    const mode = allowed.includes(pattern) ? pattern : 'single';
    const wireCm = Number(opts.wireCm) || 15;
    const isIP = !!opts.isIP;

    const spec = {
      mono: {
        h: 44, widthLbl: '8 mm',
        pads: ['+', '−'],
        wireColors: ['#dc2626', '#1e293b'],
        wireStrokes: ['#991b1b', '#0f172a']
      },
      cct: {
        h: 46, widthLbl: '8 mm',
        pads: ['+24V', 'CW', 'WW'],
        wireColors: ['#1e293b', '#f8fafc', '#eab308'],
        wireStrokes: ['#0f172a', '#64748b', '#a16207']
      },
      rgb: {
        h: 54, widthLbl: '10 mm',
        pads: ['+', 'R', 'G', 'B'],
        wireColors: ['#1e293b', '#dc2626', '#16a34a', '#2563eb'],
        wireStrokes: ['#0f172a', '#991b1b', '#166534', '#1d4ed8']
      },
      rgbw: {
        h: 62, widthLbl: '12 mm',
        pads: ['+', 'R', 'G', 'B', 'W'],
        wireColors: ['#1e293b', '#dc2626', '#16a34a', '#2563eb', '#f8fafc'],
        wireStrokes: ['#0f172a', '#991b1b', '#166534', '#1d4ed8', '#64748b']
      }
    }[type];

    const W = 440;
    const H = 104;
    const sh = spec.h;
    const sy = Math.round((H - sh) / 2) + (mode === 'single' || mode === 'double' || mode === 'bridge' ? 4 : 0);
    const nPads = spec.pads.length;

    // Pad vertical centers inside strip [sy .. sy+sh]
    const padYs = [];
    const marginY = nPads === 2 ? 12 : (nPads === 3 ? 9.5 : (nPads === 4 ? 8.5 : 7.5));
    const padH = nPads === 2 ? 9.5 : (nPads === 3 ? 8.2 : (nPads === 4 ? 7.2 : 6.4));
    for (let i = 0; i < nPads; i++) {
      const t = nPads === 1 ? 0.5 : i / (nPads - 1);
      padYs.push(sy + marginY + t * (sh - 2 * marginY));
    }

    function drawCopperPads(xEdge, side) {
      const pw = 11.5;
      return padYs.map((py) => {
        const y0 = py - padH / 2;
        if (side === 'left') {
          return `<path d="M ${xEdge} ${y0.toFixed(1)} H ${(xEdge + pw - padH / 2).toFixed(1)} A ${(padH / 2).toFixed(1)} ${(padH / 2).toFixed(1)} 0 0 1 ${(xEdge + pw - padH / 2).toFixed(1)} ${(y0 + padH).toFixed(1)} H ${xEdge} Z" fill="#bc8264" stroke="#8b654e" stroke-width="0.9"/>`;
        }
        return `<path d="M ${xEdge} ${y0.toFixed(1)} H ${(xEdge - pw + padH / 2).toFixed(1)} A ${(padH / 2).toFixed(1)} ${(padH / 2).toFixed(1)} 0 0 0 ${(xEdge - pw + padH / 2).toFixed(1)} ${(y0 + padH).toFixed(1)} H ${xEdge} Z" fill="#bc8264" stroke="#8b654e" stroke-width="0.9"/>`;
      }).join('');
    }

    function drawResistor(cx, cy) {
      return `
        <g>
          <rect x="${(cx - 3.6).toFixed(1)}" y="${(cy - 7).toFixed(1)}" width="7.2" height="14" rx="1" fill="#a7abab" stroke="#7d8487" stroke-width="0.6"/>
          <rect x="${(cx - 3.4).toFixed(1)}" y="${(cy - 4.4).toFixed(1)}" width="6.8" height="8.8" rx="0.5" fill="#454849"/>
        </g>`;
    }

    function drawLed(cx, cy) {
      if (type === 'mono') {
        return `
          <g>
            <rect x="${(cx - 7.5).toFixed(1)}" y="${(cy - 9.5).toFixed(1)}" width="15" height="19" rx="1.8" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.9"/>
            <rect x="${(cx - 5.2).toFixed(1)}" y="${(cy - 7.2).toFixed(1)}" width="10.4" height="14.4" rx="1.2" fill="#f3a755"/>
          </g>`;
      }
      if (type === 'cct') {
        // 1:1 PRESCOT DELUX CCT 160 dual-phosphor SMD 2835 package
        return `
          <g>
            <rect x="${(cx - 8).toFixed(1)}" y="${(cy - 10).toFixed(1)}" width="16" height="20" rx="1.8" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.9"/>
            <rect x="${(cx - 5.8).toFixed(1)}" y="${(cy - 7.5).toFixed(1)}" width="5.2" height="15" rx="0.9" fill="#eec35e"/>
            <rect x="${(cx + 0.6).toFixed(1)}" y="${(cy - 7.5).toFixed(1)}" width="5.2" height="15" rx="0.9" fill="#f3a755"/>
          </g>`;
      }
      if (type === 'rgb') {
        return `
          <g>
            <rect x="${(cx - 9.5).toFixed(1)}" y="${(cy - 9.5).toFixed(1)}" width="19" height="19" rx="2" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.9"/>
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.8" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.7"/>
            <circle cx="${(cx - 2.6).toFixed(1)}" cy="${(cy - 2.2).toFixed(1)}" r="2" fill="#dc2626"/>
            <circle cx="${(cx + 2.8).toFixed(1)}" cy="${(cy - 2.2).toFixed(1)}" r="2" fill="#16a34a"/>
            <circle cx="${cx.toFixed(1)}" cy="${(cy + 2.8).toFixed(1)}" r="2" fill="#2563eb"/>
          </g>`;
      }
      // rgbw (5050 RGB + W phosphor half)
      return `
        <g>
          <rect x="${(cx - 10).toFixed(1)}" y="${(cy - 10).toFixed(1)}" width="20" height="20" rx="2" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.9"/>
          <rect x="${(cx + 0.8).toFixed(1)}" y="${(cy - 7.4).toFixed(1)}" width="6.8" height="14.8" rx="1" fill="#f3a755"/>
          <circle cx="${(cx - 4.2).toFixed(1)}" cy="${(cy - 4.4).toFixed(1)}" r="1.9" fill="#dc2626"/>
          <circle cx="${(cx - 4.2).toFixed(1)}" cy="${cy.toFixed(1)}" r="1.9" fill="#16a34a"/>
          <circle cx="${(cx - 4.2).toFixed(1)}" cy="${(cy + 4.4).toFixed(1)}" r="1.9" fill="#2563eb"/>
        </g>`;
    }

    function drawStripSegment(x0, width, ledCount) {
      const cy = sy + sh / 2;
      const innerStart = x0 + 24;
      const innerEnd = x0 + width - 24;
      const step = ledCount > 1 ? (innerEnd - innerStart) / (ledCount - 1) : 0;
      let parts = `<rect x="${x0}" y="${sy}" width="${width}" height="${sh}" rx="1.5" fill="#e9e9e5" stroke="#a6a7a1" stroke-width="1.1"/>`;
      if (isIP) {
        parts += `<rect x="${x0 - 2}" y="${sy - 3}" width="${width + 4}" height="${sh + 6}" rx="4" fill="rgba(56,189,248,0.08)" stroke="#7dd3fc" stroke-width="1.1"/>`;
      }
      parts += drawCopperPads(x0, 'left');
      parts += drawCopperPads(x0 + width, 'right');

      const ledXs = [];
      for (let i = 0; i < ledCount; i++) {
        const lx = innerStart + i * step;
        ledXs.push(lx);
        parts += drawLed(lx, cy);
      }
      // Subtle SMD resistors placed between diodes (matching DELUX CCT 160 rhythm)
      if (ledCount >= 6) {
        parts += drawResistor((ledXs[1] + ledXs[2]) / 2, cy);
        parts += drawResistor((ledXs[ledCount - 3] + ledXs[ledCount - 2]) / 2, cy);
      } else if (ledCount >= 3) {
        parts += drawResistor((ledXs[0] + ledXs[1]) / 2, cy);
      }
      return parts;
    }

    function drawSolderBlob(cx, cy, rx = 4.2, ry = 3.0) {
      return `
        <g>
          <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" fill="url(#psTinGrad)" stroke="#64748b" stroke-width="0.7"/>
          <ellipse cx="${(cx - rx * 0.25).toFixed(1)}" cy="${(cy - ry * 0.28).toFixed(1)}" rx="${(rx * 0.42).toFixed(1)}" ry="${(ry * 0.32).toFixed(1)}" fill="#ffffff" fill-opacity="0.88"/>
        </g>`;
    }

    function drawSolderLead(xEdge, side, wireLen) {
      const dir = side === 'left' ? -1 : 1;
      const insulStop = side === 'left' ? xEdge - 2.5 : xEdge + 2.5;
      const padCenter = side === 'left' ? xEdge + 5.8 : xEdge - 5.8;
      const wireEnd = xEdge + dir * wireLen;
      const spreadCenter = sy + sh / 2;

      let out = '';
      // Individual color-coded insulated conductors stripped neatly and soldered directly onto copper pads (ZERO black tape!)
      padYs.forEach((py, idx) => {
        const col = spec.wireColors[idx % spec.wireColors.length];
        const str = spec.wireStrokes[idx % spec.wireStrokes.length];
        const targetY = spreadCenter + (idx - (nPads - 1) / 2) * (nPads >= 4 ? 5.6 : 6.4);
        const midX = xEdge + dir * 24;
        const pathD = `M ${insulStop.toFixed(1)} ${py.toFixed(1)} C ${midX.toFixed(1)} ${py.toFixed(1)}, ${midX.toFixed(1)} ${targetY.toFixed(1)}, ${wireEnd.toFixed(1)} ${targetY.toFixed(1)}`;
        out += `<path d="${pathD}" fill="none" stroke="${str}" stroke-width="4.4" stroke-linecap="round"/>`;
        out += `<path d="${pathD}" fill="none" stroke="${col}" stroke-width="2.9" stroke-linecap="round"/>`;
        // Tinned copper conductor exiting insulation directly into shiny tin solder bead on copper pad
        out += `<line x1="${insulStop.toFixed(1)}" y1="${py.toFixed(1)}" x2="${padCenter.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#94a3b8" stroke-width="2.1" stroke-linecap="round"/>`;
        // Free stripped tinned tip at far wire end
        const tipX = wireEnd + dir * 5;
        out += `<line x1="${wireEnd.toFixed(1)}" y1="${targetY.toFixed(1)}" x2="${tipX.toFixed(1)}" y2="${targetY.toFixed(1)}" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>`;
        // Realistic convex metallic tin solder joint on the copper pad
        out += drawSolderBlob(padCenter, py, nPads >= 4 ? 3.5 : 4.2, nPads >= 4 ? 2.4 : 3.0);
      });
      return out;
    }

    function drawDimLine(x1, x2, y, label) {
      return `
        <g stroke="#536273" stroke-width="0.8">
          <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>
          <line x1="${x1}" y1="${y - 4}" x2="${x1}" y2="${y + 8}"/>
          <line x1="${x2}" y1="${y - 4}" x2="${x2}" y2="${y + 8}"/>
          <line x1="${x1 - 3}" y1="${y + 3}" x2="${x1 + 3}" y2="${y - 3}"/>
          <line x1="${x2 - 3}" y1="${y + 3}" x2="${x2 + 3}" y2="${y - 3}"/>
        </g>
        <text x="${((x1 + x2) / 2).toFixed(1)}" y="${y - 5}" text-anchor="middle" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="10.5" font-weight="600">${esc(label)}</text>`;
    }

    let body = '';
    if (mode === 'strip') {
      // Exact DELUX CCT 160 "Rzut z góry" with width dimension on left & clean pad labels on right
      const sx = 64;
      const sw = 304;
      body += drawStripSegment(sx, sw, type === 'mono' || type === 'cct' ? 7 : 6);
      // Left vertical width dimension (8 mm / 10 mm / 12 mm)
      const dx = sx - 18;
      body += `
        <g stroke="#536273" stroke-width="0.8">
          <line x1="${dx}" y1="${sy}" x2="${dx}" y2="${sy + sh}"/>
          <line x1="${dx - 4}" y1="${sy}" x2="${sx - 3}" y2="${sy}"/>
          <line x1="${dx - 4}" y1="${sy + sh}" x2="${sx - 3}" y2="${sy + sh}"/>
          <line x1="${dx - 3}" y1="${sy + 3}" x2="${dx + 3}" y2="${sy - 3}"/>
          <line x1="${dx - 3}" y1="${sy + sh + 3}" x2="${dx + 3}" y2="${sy + sh - 3}"/>
        </g>
        <text x="${dx - 9}" y="${(sy + sh / 2 + 3.5).toFixed(1)}" text-anchor="end" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="10.5" font-weight="600">${spec.widthLbl}</text>`;
      // Clean pad polarity callouts beside right copper pads
      padYs.forEach((py, idx) => {
        body += `<text x="${sx + sw + 9}" y="${(py + 3.3).toFixed(1)}" text-anchor="start" fill="#536273" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="9.5" font-weight="700">${esc(spec.pads[idx])}</text>`;
      });
    } else if (mode === 'single') {
      const sx = 122;
      const sw = 286;
      body += drawStripSegment(sx, sw, 6);
      body += drawSolderLead(sx, 'left', 92);
      body += drawDimLine(28, sx, sy - 14, `${wireCm} cm`);
    } else if (mode === 'double') {
      const sx = 104;
      const sw = 232;
      body += drawStripSegment(sx, sw, 5);
      body += drawSolderLead(sx, 'left', 76);
      body += drawSolderLead(sx + sw, 'right', 76);
      body += drawDimLine(26, sx, sy - 14, `${wireCm} cm`);
      body += drawDimLine(sx + sw, 414, sy - 14, `${wireCm} cm`);
    } else if (mode === 'bridge') {
      const s1x = 24, sw = 152, gap = 88, s2x = s1x + sw + gap;
      body += drawStripSegment(s1x, sw, 3);
      body += drawStripSegment(s2x, sw, 3);
      // Clean parallel color-coded bridge wires soldered directly onto copper pads (no black tape!)
      padYs.forEach((py, idx) => {
        const col = spec.wireColors[idx % spec.wireColors.length];
        const str = spec.wireStrokes[idx % spec.wireStrokes.length];
        const x1 = s1x + sw + 2;
        const x2 = s2x - 2;
        body += `<line x1="${x1}" y1="${py.toFixed(1)}" x2="${x2}" y2="${py.toFixed(1)}" stroke="${str}" stroke-width="4.4"/>`;
        body += `<line x1="${x1}" y1="${py.toFixed(1)}" x2="${x2}" y2="${py.toFixed(1)}" stroke="${col}" stroke-width="2.9"/>`;
        body += `<line x1="${(s1x + sw - 5.8).toFixed(1)}" y1="${py.toFixed(1)}" x2="${x1}" y2="${py.toFixed(1)}" stroke="#94a3b8" stroke-width="2.1"/>`;
        body += `<line x1="${x2}" y1="${py.toFixed(1)}" x2="${(s2x + 5.8).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#94a3b8" stroke-width="2.1"/>`;
        body += drawSolderBlob(s1x + sw - 5.8, py, nPads >= 4 ? 3.5 : 4.2, nPads >= 4 ? 2.4 : 3.0);
        body += drawSolderBlob(s2x + 5.8, py, nPads >= 4 ? 3.5 : 4.2, nPads >= 4 ? 2.4 : 3.0);
      });
      body += drawDimLine(s1x + sw, s2x, sy - 14, `Mostek ${wireCm} cm`);
    } else if (mode === 'direct') {
      // direct (Na styk — clean shiny tin solder bridges directly across touching pads)
      const s1x = 34, sw = 184, s2x = s1x + sw + 4;
      body += drawStripSegment(s1x, sw, 4);
      body += drawStripSegment(s2x, sw, 4);
      const joinX = s1x + sw + 2;
      padYs.forEach((py) => {
        body += drawSolderBlob(joinX, py, 6.2, nPads >= 4 ? 2.8 : 3.4);
      });
      body += `<text x="${joinX}" y="${sy - 10}" text-anchor="middle" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="10.5" font-weight="600">Na styk (1 lut)</text>`;
    } else if (mode === 'clip-straight') {
      // Solderless straight coupler clip joining two strips
      const s1x = 24, sw = 186, s2x = s1x + sw + 20;
      body += drawStripSegment(s1x, sw, 4);
      body += drawStripSegment(s2x, sw, 4);
      const cx = s1x + sw - 12, cw = 44;
      body += `<rect x="${cx}" y="${sy - 5}" width="${cw}" height="${sh + 10}" rx="4" fill="#ffffff" fill-opacity="0.86" stroke="#64748b" stroke-width="1.2"/>`;
      body += `<line x1="${cx + cw / 2}" y1="${sy - 4}" x2="${cx + cw / 2}" y2="${sy + sh + 4}" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2 2"/>`;
      padYs.forEach((py) => {
        body += `<rect x="${cx + 7}" y="${(py - 2).toFixed(1)}" width="${cw - 14}" height="4" rx="1" fill="#94a3b8" stroke="#475569" stroke-width="0.6"/>`;
      });
    } else if (mode === 'clip-bridge') {
      // Two solderless clips linked by flexible wire bridge
      const s1x = 20, sw = 148, gap = 104, s2x = s1x + sw + gap;
      body += drawStripSegment(s1x, sw, 3);
      body += drawStripSegment(s2x, sw, 3);
      padYs.forEach((py, idx) => {
        const col = spec.wireColors[idx % spec.wireColors.length];
        const str = spec.wireStrokes[idx % spec.wireStrokes.length];
        body += `<line x1="${s1x + sw + 10}" y1="${py.toFixed(1)}" x2="${s2x - 10}" y2="${py.toFixed(1)}" stroke="${str}" stroke-width="4.2"/>`;
        body += `<line x1="${s1x + sw + 10}" y1="${py.toFixed(1)}" x2="${s2x - 10}" y2="${py.toFixed(1)}" stroke="${col}" stroke-width="2.7"/>`;
      });
      // Left & right translucent clip housings
      [s1x + sw - 11, s2x - 15].forEach((bx) => {
        body += `<rect x="${bx}" y="${sy - 4}" width="26" height="${sh + 8}" rx="3.5" fill="#ffffff" fill-opacity="0.88" stroke="#64748b" stroke-width="1.2"/>`;
        padYs.forEach((py) => {
          body += `<rect x="${bx + 6}" y="${(py - 1.8).toFixed(1)}" width="14" height="3.6" rx="0.8" fill="#94a3b8"/>`;
        });
      });
    } else if (mode === 'clip-corner') {
      // 90-degree L-corner PCB/clip connector centered cleanly inside 440x104
      const ch = Math.min(sh, 34);
      const sx = 96, syTop = 14, sw = 158;
      // Horizontal strip arm
      body += `<rect x="${sx}" y="${syTop}" width="${sw}" height="${ch}" rx="1.5" fill="#e9e9e5" stroke="#a6a7a1" stroke-width="1.1"/>`;
      for (let i = 0; i < 4; i++) body += drawLed(sx + 24 + i * 36, syTop + ch / 2);
      // L-corner white PCB / clip housing centered right
      const lx = sx + sw - 6, ly = syTop - 3;
      body += `<path d="M ${lx} ${ly} H ${lx + ch + 14} V ${ly + ch + 34} H ${lx + 8} V ${ly + ch + 6} H ${lx} Z" fill="#ffffff" stroke="#64748b" stroke-width="1.2"/>`;
      for (let i = 0; i < nPads; i++) {
        const t = nPads === 1 ? 0.5 : i / (nPads - 1);
        const py = syTop + 6 + t * (ch - 12);
        const vx = lx + 14 + t * (ch - 8);
        body += `<circle cx="${(lx + 7).toFixed(1)}" cy="${py.toFixed(1)}" r="2.1" fill="#bc8264" stroke="#8b654e" stroke-width="0.6"/>`;
        body += `<circle cx="${vx.toFixed(1)}" cy="${(ly + ch + 26).toFixed(1)}" r="2.1" fill="#bc8264" stroke="#8b654e" stroke-width="0.6"/>`;
      }
      // Vertical strip arm continuing neatly downwards
      const vy = ly + ch + 32;
      body += `<rect x="${lx + 10}" y="${vy}" width="${ch}" height="${H - vy - 6}" rx="1.5" fill="#e9e9e5" stroke="#a6a7a1" stroke-width="1.1"/>`;
      body += `<rect x="${lx + 10 + Math.round((ch - 14) / 2)}" y="${vy + 7}" width="14" height="10" rx="1.4" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.8"/>`;
      body += `<rect x="${lx + 10 + Math.round((ch - 10) / 2)}" y="${vy + 9}" width="10" height="6" rx="0.9" fill="#f3a755"/>`;
      body += `<text x="${lx + ch + 24}" y="${ly + ch / 2 + 4}" fill="#e14e26" font-family="Montserrat, -apple-system, sans-serif" font-size="11" font-weight="800">90°</text>`;
    } else {
      // clip-feed (Złączka zasilająca z przewodem)
      const sx = 132, sw = 276;
      body += drawStripSegment(sx, sw, 6);
      const bx = sx - 16;
      // Wires exiting clip housing to the left
      const spreadCenter = sy + sh / 2;
      padYs.forEach((py, idx) => {
        const col = spec.wireColors[idx % spec.wireColors.length];
        const str = spec.wireStrokes[idx % spec.wireStrokes.length];
        const targetY = spreadCenter + (idx - (nPads - 1) / 2) * (nPads >= 4 ? 5.6 : 6.4);
        const d = `M ${bx + 4} ${py.toFixed(1)} C ${bx - 24} ${py.toFixed(1)}, ${bx - 24} ${targetY.toFixed(1)}, 34 ${targetY.toFixed(1)}`;
        body += `<path d="${d}" fill="none" stroke="${str}" stroke-width="4.2" stroke-linecap="round"/>`;
        body += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.7" stroke-linecap="round"/>`;
        body += `<line x1="34" y1="${targetY.toFixed(1)}" x2="28" y2="${targetY.toFixed(1)}" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>`;
      });
      body += `<rect x="${bx}" y="${sy - 4}" width="28" height="${sh + 8}" rx="3.5" fill="#ffffff" fill-opacity="0.88" stroke="#64748b" stroke-width="1.2"/>`;
      padYs.forEach((py) => {
        body += `<rect x="${bx + 7}" y="${(py - 1.8).toFixed(1)}" width="14" height="3.6" rx="0.8" fill="#94a3b8"/>`;
      });
    }

    const tinDefs = `<defs><radialGradient id="psTinGrad" cx="35%" cy="30%" r="72%"><stop offset="0%" stop-color="#ffffff"/><stop offset="44%" stop-color="#e2e8f0"/><stop offset="82%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#64748b"/></radialGradient></defs>`;
    return `<svg class="psv2-strip-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rzut z góry taśmy LED PRESCOT ${type.toUpperCase()}" xmlns="http://www.w3.org/2000/svg">${tinDefs}${body}</svg>`;
  }

  function renderLakierServiceDiagram(_tier, lengthM) {
    const W = 460, H = 122;
    const x0 = 42, x1 = 418, sw = x1 - x0;
    const coatX = 120; // cutaway transition: left = bare PCB (IP20), right = conformal lacquer coating (IP54)
    const ledXs = [86, 160, 232, 304, 376];
    const resXs = [196, 340];

    let body = `<defs>
      <linearGradient id="psCoatFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
        <stop offset="48%" stop-color="#bae6fd" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.24"/>
      </linearGradient>
      <linearGradient id="psDropFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e0f2fe"/>
        <stop offset="100%" stop-color="#7dd3fc"/>
      </linearGradient>
    </defs>`;

    // 1. 3M adhesive base + flexible PCB substrate (authentic PRESCOT side-elevation proportions)
    body += `<rect x="${x0}" y="86" width="${sw}" height="3.8" rx="1" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.7"/>`;
    body += `<rect x="${x0}" y="78" width="${sw}" height="8" rx="1.1" fill="#e9e9e5" stroke="#8b9196" stroke-width="1"/>`;
    // Copper solder pads on left/right ends + thin conductor trace along top of PCB
    body += `<rect x="${x0 + 4}" y="76.5" width="18" height="2" rx="0.6" fill="#bc8264" stroke="#8b654e" stroke-width="0.55"/>`;
    body += `<rect x="${x1 - 22}" y="76.5" width="18" height="2" rx="0.6" fill="#bc8264" stroke="#8b654e" stroke-width="0.55"/>`;
    body += `<line x1="${x0 + 24}" y1="78" x2="${x1 - 24}" y2="78" stroke="#c69377" stroke-width="1.1"/>`;

    // 2. SMD 2835 LEDs (side profile: white ceramic body + amber phosphor emitter + tin solder fillets)
    ledXs.forEach((cx) => {
      body += `<path d="M ${cx - 14.5} 78 L ${cx - 11.5} 74.2 L ${cx - 11.5} 78 Z" fill="#94a3b8"/>`;
      body += `<path d="M ${cx + 14.5} 78 L ${cx + 11.5} 74.2 L ${cx + 11.5} 78 Z" fill="#94a3b8"/>`;
      body += `<rect x="${cx - 11.5}" y="69" width="23" height="9" rx="1.4" fill="#f5f3eb" stroke="#94a3b8" stroke-width="0.85"/>`;
      body += `<rect x="${cx - 8}" y="67.2" width="16" height="3.2" rx="0.9" fill="#f3a755" stroke="#d97706" stroke-width="0.5"/>`;
    });

    // 3. SMD resistors between coated LEDs (side profile)
    resXs.forEach((cx) => {
      body += `<rect x="${cx - 5.5}" y="73.2" width="11" height="4.8" rx="0.9" fill="#334155" stroke="#1e293b" stroke-width="0.6"/>`;
      body += `<rect x="${cx - 5.5}" y="73.2" width="2.4" height="4.8" rx="0.5" fill="#94a3b8"/>`;
      body += `<rect x="${cx + 3.1}" y="73.2" width="2.4" height="4.8" rx="0.5" fill="#94a3b8"/>`;
    });

    // 4. CONFORMAL LACQUER COATING LAYER ("Powłoka lakiernicza IP54") hugging exact PCB + LED + resistor contour!
    const coatTop = [
      `M ${coatX} 78`,
      `C ${coatX + 2} 74.2, ${coatX + 4.5} 73.2, ${coatX + 9} 73.2`,
      // Up & over LED 160
      `L 142.5 73.2 C 145.5 73.2, 146.5 63.6, 150.5 63.6 L 169.5 63.6 C 173.5 63.6, 174.5 73.2, 177.5 73.2`,
      // Up & over Resistor 196
      `L 187.5 73.2 C 189.5 73.2, 190 69.2, 192.5 69.2 L 199.5 69.2 C 202 69.2, 202.5 73.2, 204.5 73.2`,
      // Up & over LED 232
      `L 214.5 73.2 C 217.5 73.2, 218.5 63.6, 222.5 63.6 L 241.5 63.6 C 245.5 63.6, 246.5 73.2, 249.5 73.2`,
      // Up & over LED 304
      `L 286.5 73.2 C 289.5 73.2, 290.5 63.6, 294.5 63.6 L 313.5 63.6 C 317.5 63.6, 318.5 73.2, 321.5 73.2`,
      // Up & over Resistor 340
      `L 331.5 73.2 C 333.5 73.2, 334 69.2, 336.5 69.2 L 343.5 69.2 C 346 69.2, 346.5 73.2, 348.5 73.2`,
      // Up & over LED 376
      `L 358.5 73.2 C 361.5 73.2, 362.5 63.6, 366.5 63.6 L 385.5 63.6 C 389.5 63.6, 390.5 73.2, 393.5 73.2`,
      // Seal cleanly to right edge of PCB (zero widening!)
      `L ${x1 - 2} 73.2 C ${x1 + 0.5} 73.2, ${x1 + 1.5} 74.5, ${x1 + 1.5} 78`
    ].join(' ');
    body += `<path d="${coatTop} L ${x1 + 1.5} 78.6 L ${coatX} 78.6 Z" fill="url(#psCoatFill)"/>`;
    body += `<path d="${coatTop}" fill="none" stroke="#0284c7" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;

    // Glossy specular highlights along coated LED crests (cured conformal lacquer sheen)
    [160, 232, 304, 376].forEach((cx) => {
      body += `<line x1="${cx - 8.5}" y1="65.4" x2="${cx + 8.5}" y2="65.4" stroke="#ffffff" stroke-width="1.2" stroke-opacity="0.9" stroke-linecap="round"/>`;
    });

    // Subtle vertical cutaway separator between bare IP20 and coated IP54
    body += `<line x1="${coatX}" y1="45" x2="${coatX}" y2="93" stroke="#94a3b8" stroke-width="0.85" stroke-dasharray="2.5 2.5"/>`;

    // 5. Left callout: bare PCB (IP20) for immediate visual comparison
    body += `<text x="80" y="42" text-anchor="middle" fill="#64748b" font-family="Montserrat, -apple-system, sans-serif" font-size="8.6" font-weight="700">Gołe PCB</text>`;
    body += `<line x1="86" y1="46" x2="86" y2="63" stroke="#94a3b8" stroke-width="0.85"/>`;
    body += `<circle cx="86" cy="64" r="1.9" fill="#94a3b8"/>`;

    // 6. Single crisp water droplet above coated middle LED -> IP54 splash protection
    body += `<path d="M 232 16 C 237.8 24.4, 237.8 31.6, 232 31.6 C 226.2 31.6, 226.2 24.4, 232 16 Z" fill="url(#psDropFill)" stroke="#0284c7" stroke-width="1.25"/>`;
    body += `<path d="M 230.2 23.6 C 229.4 25.8, 229.5 27.8, 230.8 28.8" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/>`;
    // Subtle hydrophobic beading arc above coating surface
    body += `<path d="M 222 57.5 Q 232 52.5 242 57.5" fill="none" stroke="#38bdf8" stroke-width="1" stroke-dasharray="2 2" stroke-linecap="round"/>`;

    // 7. Precision CAD leader pointing directly to the conformal coating film (clear of top-right ?/x tools)
    body += `<circle cx="312" cy="63.6" r="2.3" fill="#0284c7"/>`;
    body += `<polyline points="312,63.6 326,44 398,44" fill="none" stroke="#0284c7" stroke-width="1"/>`;
    body += `<text x="328" y="39.5" text-anchor="start" fill="#0369a1" font-family="Montserrat, -apple-system, sans-serif" font-size="9" font-weight="800">Powłoka IP54</text>`;

    // 8. Clean architectural caption
    body += `<text x="230" y="111" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.6" font-weight="700">Lakierowanie IP54 · ${esc(String(lengthM).replace('.', ','))} m · cienka powłoka bez poszerzania taśmy</text>`;
    return `<svg class="psv2-strip-svg is-stage" viewBox="0 0 ${W} ${H}" role="img" aria-label="Przekrój boczny lakierowania ochronnego taśmy LED IP54 — cienka powłoka lakiernicza na PCB i diodach" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  function renderKoszulkaServiceDiagram(koszMode, widthMm, lengthM) {
    const W = 440, H = 104;
    const sealed = koszMode !== 'sleeveOnly';
    const sx = 98, sw = 264, sy = 34, sh = 36;
    let body = `<defs>
      <linearGradient id="psTubeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.72"/>
        <stop offset="35%" stop-color="#ffffff" stop-opacity="0.28"/>
        <stop offset="70%" stop-color="#bae6fd" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0.62"/>
      </linearGradient>
    </defs>`;
    if (sealed) {
      body += `<line x1="34" y1="${sy + 12}" x2="${sx - 8}" y2="${sy + 12}" stroke="#991b1b" stroke-width="4" stroke-linecap="round"/>`;
      body += `<line x1="34" y1="${sy + 12}" x2="${sx - 8}" y2="${sy + 12}" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>`;
      body += `<line x1="34" y1="${sy + 24}" x2="${sx - 8}" y2="${sy + 24}" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>`;
      body += `<line x1="34" y1="${sy + 24}" x2="${sx - 8}" y2="${sy + 24}" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    body += `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="1.5" fill="#e9e9e5" stroke="#a6a7a1" stroke-width="0.95"/>`;
    for (let i = 0; i < 5; i++) {
      const lx = sx + 30 + i * 50;
      body += `<rect x="${lx - 6.5}" y="${sy + 9.5}" width="13" height="17" rx="1.5" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.8"/>`;
      body += `<rect x="${lx - 4.5}" y="${sy + 12}" width="9" height="12" rx="1" fill="#f3a755"/>`;
    }
    body += `<rect x="${sx - 6}" y="${sy - 7}" width="${sw + 12}" height="${sh + 14}" rx="8" fill="url(#psTubeGrad)" stroke="#38bdf8" stroke-width="1.4"/>`;
    body += `<line x1="${sx + 4}" y1="${sy - 3}" x2="${sx + sw - 4}" y2="${sy - 3}" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85" stroke-linecap="round"/>`;
    if (sealed) {
      body += `<rect x="${sx - 18}" y="${sy - 8}" width="16" height="${sh + 16}" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2"/>`;
      body += `<rect x="${sx + sw + 2}" y="${sy - 8}" width="16" height="${sh + 16}" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2"/>`;
    }
    // Two water droplets above sleeve -> full IP67 waterproof protection
    body += `<path d="M 212 9 C 217 16, 217 22, 212 22 C 207 22, 207 16, 212 9 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.1"/>`;
    body += `<path d="M 227 12 C 231 17.8, 231 22.5, 227 22.5 C 223 22.5, 223 17.8, 227 12 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.1"/>`;
    body += `<text x="220" y="94" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="10" font-weight="700">Koszulka silikonowa IP67 · ${esc(String(lengthM).replace('.', ','))} m${sealed ? ' · z zaślepkami' : ' · samo wciągnięcie'}</text>`;
    return `<svg class="psv2-strip-svg is-stage" viewBox="0 0 ${W} ${H}" role="img" aria-label="Koszulka silikonowa PRO IP67" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  function renderCutServiceDiagram(isArch, is45, lengthCm, pieces) {
    const W = 440, H = 108;
    const h = isArch ? 44 : 26;
    const y = Math.round((H - h) / 2) + 8;
    const widthLbl = isArch ? '> 30 mm' : '≤ 30 mm';
    const dimLbl = `${esc(lengthCm || '142')} cm${Number(pieces) > 1 ? ` × ${Number(pieces)} szt.` : ''}`;

    let body = '';
    if (!is45) {
      // 90° straight precision saw cut on aluminum profile + opal diffuser
      const sx = 68, mainW = 228, cutX = sx + mainW, offW = 68;
      // Main cut piece (aluminum body + opal diffuser center channel)
      body += `<rect x="${sx}" y="${y}" width="${mainW}" height="${h}" rx="1.5" fill="#d8dde4" stroke="#64748b" stroke-width="1.1"/>`;
      body += `<rect x="${sx}" y="${y + Math.round(h * 0.22)}" width="${mainW}" height="${Math.round(h * 0.56)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.7"/>`;
      // Offcut piece slightly separated to the right
      const ox = cutX + 18;
      body += `<rect x="${ox}" y="${y}" width="${offW}" height="${h}" rx="1.5" fill="#eef2f6" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>`;
      body += `<rect x="${ox}" y="${y + Math.round(h * 0.22)}" width="${offW}" height="${Math.round(h * 0.56)}" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.6"/>`;
      // Crisp 90° orange cut line + right-angle square indicator
      const lineX = cutX + 9;
      body += `<line x1="${lineX}" y1="${y - 16}" x2="${lineX}" y2="${y + h + 12}" stroke="#e14e26" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      body += `<path d="M ${cutX - 10} ${y} V ${y + 10} H ${cutX}" fill="none" stroke="#e14e26" stroke-width="1.1"/>`;
      body += `<text x="${lineX}" y="${y - 20}" text-anchor="middle" fill="#e14e26" font-family="Montserrat, -apple-system, sans-serif" font-size="10.5" font-weight="800">90°</text>`;
      // Top length dimension
      const dy = y - 14;
      body += `<g stroke="#536273" stroke-width="0.8">
        <line x1="${sx}" y1="${dy}" x2="${cutX}" y2="${dy}"/>
        <line x1="${sx}" y1="${dy - 4}" x2="${sx}" y2="${y - 2}"/>
        <line x1="${cutX}" y1="${dy - 4}" x2="${cutX}" y2="${y - 2}"/>
        <line x1="${sx - 3}" y1="${dy + 3}" x2="${sx + 3}" y2="${dy - 3}"/>
        <line x1="${cutX - 3}" y1="${dy + 3}" x2="${cutX + 3}" y2="${dy - 3}"/>
      </g>`;
      body += `<text x="${(sx + cutX) / 2}" y="${dy - 5}" text-anchor="middle" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="10.5" font-weight="700">${dimLbl}</text>`;
      // Left width dimension
      const dx = sx - 16;
      body += `<g stroke="#536273" stroke-width="0.8">
        <line x1="${dx}" y1="${y}" x2="${dx}" y2="${y + h}"/>
        <line x1="${dx - 4}" y1="${y}" x2="${sx - 3}" y2="${y}"/>
        <line x1="${dx - 4}" y1="${y + h}" x2="${sx - 3}" y2="${y + h}"/>
      </g>`;
      body += `<text x="${dx - 6}" y="${y + h / 2 + 3.5}" text-anchor="end" fill="#536273" font-family="Montserrat, -apple-system, sans-serif" font-size="9.5" font-weight="700">${widthLbl}</text>`;
    } else {
      // 45° miter corner cut (two arms meeting at exact 45° diagonal)
      const ch = isArch ? 32 : 22;
      const sx = 86, sy = 20, armW = 200;
      const rx = sx + armW;
      // Horizontal arm mitered at 45° on the right
      body += `<polygon points="${sx},${sy} ${rx},${sy} ${rx - ch},${sy + ch} ${sx},${sy + ch}" fill="#d8dde4" stroke="#64748b" stroke-width="1.1"/>`;
      body += `<polygon points="${sx + 1},${sy + Math.round(ch * 0.24)} ${rx - Math.round(ch * 0.24)},${sy + Math.round(ch * 0.24)} ${rx - Math.round(ch * 0.76)},${sy + Math.round(ch * 0.76)} ${sx + 1},${sy + Math.round(ch * 0.76)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.7"/>`;
      // Vertical arm mitered at 45° on top (slightly offset by 4px to highlight the 45° cut!)
      const vx = rx + 4, vy = sy + 4, vLen = 74;
      body += `<polygon points="${vx},${vy} ${vx},${vy + vLen} ${vx - ch},${vy + vLen} ${vx - ch},${vy + ch}" fill="#d8dde4" stroke="#64748b" stroke-width="1.1"/>`;
      body += `<polygon points="${vx - Math.round(ch * 0.24)},${vy + Math.round(ch * 0.24)} ${vx - Math.round(ch * 0.24)},${vy + vLen - 1} ${vx - Math.round(ch * 0.76)},${vy + vLen - 1} ${vx - Math.round(ch * 0.76)},${vy + Math.round(ch * 0.76)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.7"/>`;
      // Crisp 45° orange cut line
      body += `<line x1="${rx + 12}" y1="${sy - 8}" x2="${rx - ch - 10}" y2="${sy + ch + 14}" stroke="#e14e26" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      body += `<text x="${rx + 26}" y="${sy + 14}" fill="#e14e26" font-family="Montserrat, -apple-system, sans-serif" font-size="11" font-weight="800">45°</text>`;
      body += `<text x="${sx + armW / 2 - 12}" y="${sy - 6}" text-anchor="middle" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="10.5" font-weight="700">${dimLbl} · ${widthLbl}</text>`;
    }

    return `<svg class="psv2-strip-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rysunek cięcia profilu ${is45 ? '45 stopni' : '90 stopni'}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  function renderMountServiceDiagram(rows, wireExit, totalM) {
    const W = 440, H = 104;
    const nRows = rows === 3 ? 3 : (rows === 2 ? 2 : 1);
    const h = nRows === 3 ? 60 : (nRows === 2 ? 48 : 34);
    const y = Math.round((H - h) / 2) + 4;
    const sx = 86, sw = 268;
    let body = '';

    // Aluminum profile outer housing + endcaps
    body += `<rect x="${sx}" y="${y}" width="${sw}" height="${h}" rx="2" fill="#d8dde4" stroke="#64748b" stroke-width="1.1"/>`;
    body += `<rect x="${sx - 6}" y="${y}" width="6" height="${h}" rx="1.5" fill="#94a3b8" stroke="#475569" stroke-width="0.9"/>`;
    body += `<rect x="${sx + sw}" y="${y}" width="6" height="${h}" rx="1.5" fill="#94a3b8" stroke="#475569" stroke-width="0.9"/>`;

    // Inner channel
    body += `<rect x="${sx + 2}" y="${y + 4}" width="${sw - 4}" height="${h - 8}" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="0.7"/>`;

    // 1, 2 or 3 LED strips mounted cleanly inside channel
    const rowYs = nRows === 3
      ? [y + h * 0.25, y + h * 0.50, y + h * 0.75]
      : (nRows === 2 ? [y + h * 0.34, y + h * 0.66] : [y + h / 2]);
    const stripH = nRows === 3 ? 8 : 10;
    const ledH = nRows === 3 ? 4.8 : 6.4;
    rowYs.forEach((ry) => {
      body += `<rect x="${sx + 10}" y="${(ry - stripH / 2).toFixed(1)}" width="${sw - 20}" height="${stripH}" rx="1" fill="#e9e9e5" stroke="#a6a7a1" stroke-width="0.7"/>`;
      for (let i = 0; i < 8; i++) {
        const lx = sx + 24 + i * 31;
        body += `<rect x="${lx}" y="${(ry - ledH / 2).toFixed(1)}" width="7.5" height="${ledH}" rx="1" fill="#f3a755"/>`;
      }
    });

    // Semi-transparent opal diffuser sliding over the right half so customer sees BOTH strip inside + diffuser!
    body += `<rect x="${sx + Math.round(sw * 0.56)}" y="${y + 3}" width="${Math.round(sw * 0.44) - 2}" height="${h - 6}" rx="1.5" fill="#ffffff" fill-opacity="0.74" stroke="#94a3b8" stroke-width="0.9"/>`;
    body += `<text x="${sx + Math.round(sw * 0.78)}" y="${y - 6}" text-anchor="middle" fill="#536273" font-family="Montserrat, -apple-system, sans-serif" font-size="9.5" font-weight="700">Klosz + zaślepki</text>`;
    const stripCap = nRows === 3 ? '3 taśmy LED (wycena)' : (nRows === 2 ? '2 taśmy LED' : 'Taśma LED');
    body += `<text x="${sx + Math.round(sw * 0.28)}" y="${y - 6}" text-anchor="middle" fill="${nRows === 3 ? '#e14e26' : '#212a35'}" font-family="Montserrat, -apple-system, sans-serif" font-size="9.5" font-weight="700">${stripCap} · ${esc(totalM)} m</text>`;

    // Live wire exit visualization (lewa / prawa / spod / dwustronne)
    const drawExitLeft = () => {
      body += `<line x1="${sx - 6}" y1="${y + h / 2 - 3}" x2="${sx - 54}" y2="${y + h / 2 - 3}" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>`;
      body += `<line x1="${sx - 6}" y1="${y + h / 2 + 3}" x2="${sx - 54}" y2="${y + h / 2 + 3}" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>`;
    };
    const drawExitRight = () => {
      body += `<line x1="${sx + sw + 6}" y1="${y + h / 2 - 3}" x2="${sx + sw + 54}" y2="${y + h / 2 - 3}" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>`;
      body += `<line x1="${sx + sw + 6}" y1="${y + h / 2 + 3}" x2="${sx + sw + 54}" y2="${y + h / 2 + 3}" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>`;
    };
    if (wireExit === 'prawa') drawExitRight();
    else if (wireExit === 'dwustronne') { drawExitLeft(); drawExitRight(); }
    else if (wireExit === 'spod') {
      const mx = sx + 38;
      body += `<circle cx="${mx}" cy="${y + h / 2}" r="4.5" fill="#1e293b" fill-opacity="0.18" stroke="#e14e26" stroke-width="1.2"/>`;
      body += `<path d="M ${mx - 2} ${y + h / 2} V ${Math.min(H - 2, y + h + 14)}" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>`;
      body += `<path d="M ${mx + 2} ${y + h / 2} V ${Math.min(H - 2, y + h + 14)}" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>`;
    } else drawExitLeft();

    return `<svg class="psv2-strip-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rysunek montażu ${nRows === 3 ? '3 taśm LED' : (nRows === 2 ? '2 taśm LED' : 'taśmy LED')} w profilu" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  function renderAccessoryServiceDiagram(state) {
    const accMode = state.accMode || 'dc';
    const dcOn = accMode === 'dc';
    const pairOn = accMode === 'pair';
    const custOn = accMode === 'custom';

    const dcKind = state.dcKind === 'gniazdo' ? 'gniazdo' : 'wtyk';
    const dcWireCm = Number(state.dcWireCm) || 15;
    const pairType = state.pairType || 'mono';
    const digitalRemote = state.digitalRemote === 'b6' ? 'b6' : 'c6';

    const W = 460, H = 122;
    let body = `
      <defs>
        <linearGradient id="psDcSteel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#94a3b8"/>
          <stop offset="32%" stop-color="#f8fafc"/>
          <stop offset="68%" stop-color="#cbd5e1"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
        <linearGradient id="psDcBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="38%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <radialGradient id="psAccTin" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#e2e8f0"/>
          <stop offset="85%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#64748b"/>
        </radialGradient>
        <linearGradient id="psCctSlide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="50%" stop-color="#f8fafc"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <linearGradient id="psRgbSlide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="35%" stop-color="#eab308"/>
          <stop offset="68%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
      </defs>`;

    // Precision CAD male DC barrel plug pointing LEFT (barrel tip at xTip, cable exits RIGHT at xTip + 75*scale)
    function drawDcPlugLeft(xTip, cy, scale = 1) {
      return `
        <g transform="translate(${xTip}, ${cy}) scale(${scale})">
          <rect x="0" y="-4.5" width="24" height="9" rx="1.2" fill="url(#psDcSteel)" stroke="#475569" stroke-width="0.7"/>
          <rect x="0" y="-4.5" width="2.8" height="9" rx="0.8" fill="#1e293b"/>
          <rect x="5" y="-4.5" width="2.2" height="9" fill="#334155"/>
          <rect x="24" y="-7.5" width="5" height="15" rx="1" fill="#1e293b"/>
          <rect x="29" y="-9.5" width="32" height="19" rx="2.5" fill="url(#psDcBody)" stroke="#0f172a" stroke-width="0.8"/>
          <g stroke="#475569" stroke-width="1" stroke-linecap="round">
            <line x1="35" y1="-6.5" x2="35" y2="6.5"/>
            <line x1="40" y1="-6.5" x2="40" y2="6.5"/>
            <line x1="45" y1="-6.5" x2="45" y2="6.5"/>
            <line x1="50" y1="-6.5" x2="50" y2="6.5"/>
          </g>
          <rect x="61" y="-6" width="14" height="12" rx="1.8" fill="#1e293b"/>
          <line x1="65" y1="-6" x2="65" y2="6" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="70" y1="-6" x2="70" y2="6" stroke="#0f172a" stroke-width="1.2"/>
        </g>`;
    }

    // Precision CAD male DC barrel plug pointing RIGHT (cable enters LEFT at xTail, barrel tip plugs into controller INPUT at xTail + 75*scale)
    function drawDcPlugRight(xTail, cy, scale = 1) {
      return `
        <g transform="translate(${(xTail + 75 * scale).toFixed(1)}, ${cy}) scale(${-scale}, ${scale})">
          <rect x="0" y="-4.5" width="24" height="9" rx="1.2" fill="url(#psDcSteel)" stroke="#475569" stroke-width="0.7"/>
          <rect x="0" y="-4.5" width="2.8" height="9" rx="0.8" fill="#1e293b"/>
          <rect x="5" y="-4.5" width="2.2" height="9" fill="#334155"/>
          <rect x="24" y="-7.5" width="5" height="15" rx="1" fill="#1e293b"/>
          <rect x="29" y="-9.5" width="32" height="19" rx="2.5" fill="url(#psDcBody)" stroke="#0f172a" stroke-width="0.8"/>
          <g stroke="#475569" stroke-width="1" stroke-linecap="round">
            <line x1="35" y1="-6.5" x2="35" y2="6.5"/>
            <line x1="40" y1="-6.5" x2="40" y2="6.5"/>
            <line x1="45" y1="-6.5" x2="45" y2="6.5"/>
            <line x1="50" y1="-6.5" x2="50" y2="6.5"/>
          </g>
          <rect x="61" y="-6" width="14" height="12" rx="1.8" fill="#1e293b"/>
          <line x1="65" y1="-6" x2="65" y2="6" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="70" y1="-6" x2="70" y2="6" stroke="#0f172a" stroke-width="1.2"/>
        </g>`;
    }

    // Precision CAD female DC socket facing LEFT (receptacle at xFace, cable exits RIGHT at xFace + 66*scale)
    function drawDcSocketLeft(xFace, cy, scale = 1) {
      return `
        <g transform="translate(${xFace}, ${cy}) scale(${scale})">
          <rect x="0" y="-10" width="9" height="20" rx="2" fill="#334155" stroke="#0f172a" stroke-width="0.8"/>
          <rect x="1.5" y="-6.2" width="5" height="12.4" rx="1.2" fill="#0f172a"/>
          <rect x="1.5" y="-1.6" width="4" height="3.2" rx="0.8" fill="#d97706"/>
          <rect x="9" y="-9.5" width="41" height="19" rx="2.2" fill="url(#psDcBody)" stroke="#0f172a" stroke-width="0.8"/>
          <g stroke="#475569" stroke-width="1" stroke-linecap="round">
            <line x1="16" y1="-6.5" x2="16" y2="6.5"/>
            <line x1="22" y1="-6.5" x2="22" y2="6.5"/>
            <line x1="28" y1="-6.5" x2="28" y2="6.5"/>
            <line x1="34" y1="-6.5" x2="34" y2="6.5"/>
          </g>
          <rect x="50" y="-6" width="16" height="12" rx="1.8" fill="#1e293b"/>
          <line x1="55" y1="-6" x2="55" y2="6" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="60" y1="-6" x2="60" y2="6" stroke="#0f172a" stroke-width="1.2"/>
        </g>`;
    }

    // Clean subtle architectural dimension bar (exact Lutowanie style — zero orange text clutter!)
    function drawCableDim(x1, x2, y, label) {
      return `
        <g stroke="#536273" stroke-width="0.8">
          <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>
          <line x1="${x1}" y1="${y - 3.5}" x2="${x1}" y2="${y + 8}"/>
          <line x1="${x2}" y1="${y - 3.5}" x2="${x2}" y2="${y + 8}"/>
          <line x1="${x1 - 2.5}" y1="${y + 2.5}" x2="${x1 + 2.5}" y2="${y - 2.5}"/>
          <line x1="${x2 - 2.5}" y1="${y + 2.5}" x2="${x2 + 2.5}" y2="${y - 2.5}"/>
        </g>
        <text x="${((x1 + x2) / 2).toFixed(1)}" y="${y - 4.5}" text-anchor="middle" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="9.8" font-weight="700">${esc(label)}</text>`;
    }

    // Channel-authentic LED strip top-view (MONO / CCT / RGB / RGBW / DIGITAL IC!)
    function drawChannelStrip(sx, cy, sw, kind, leds = 2) {
      const cfgMap = {
        mono:    { pads: 2, sh: 36 },
        cct:     { pads: 3, sh: 40 },
        rgb:     { pads: 4, sh: 44 },
        rgbw:    { pads: 5, sh: 48 },
        digital: { pads: 3, sh: 42 }
      };
      const cfg = cfgMap[kind] || cfgMap.mono;
      const sh = cfg.sh;
      const sy = cy - sh / 2;
      let s = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="1.6" fill="#e9e9e5" stroke="#a6a7a1" stroke-width="1.05"/>`;
      // Copper solder pads on left edge
      const padH = cfg.pads >= 5 ? 4.8 : cfg.pads === 4 ? 5.6 : 6.8;
      const padSpan = sh - 12;
      const padYs = [];
      for (let i = 0; i < cfg.pads; i++) {
        const py = sy + 6 + (cfg.pads === 1 ? padSpan / 2 : (i / (cfg.pads - 1)) * padSpan);
        padYs.push(py);
        s += `<path d="M ${sx} ${(py - padH / 2).toFixed(1)} H ${sx + 9} A ${(padH / 2).toFixed(1)} ${(padH / 2).toFixed(1)} 0 0 1 ${sx + 9} ${(py + padH / 2).toFixed(1)} H ${sx} Z" fill="#bc8264" stroke="#8b654e" stroke-width="0.75"/>`;
      }

      // Authentic diodes per channel type
      const innerStart = sx + 23;
      const innerEnd = sx + sw - 14;
      const step = leds > 1 ? (innerEnd - innerStart) / (leds - 1) : 0;
      for (let i = 0; i < leds; i++) {
        const lx = leds === 1 ? (innerStart + innerEnd) / 2 : innerStart + i * step;
        if (kind === 'mono') {
          s += `<rect x="${(lx - 6.5).toFixed(1)}" y="${(cy - 8.5).toFixed(1)}" width="13" height="17" rx="1.6" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.85"/>`;
          s += `<rect x="${(lx - 4.4).toFixed(1)}" y="${(cy - 6.2).toFixed(1)}" width="8.8" height="12.4" rx="1.1" fill="#f3a755"/>`;
        } else if (kind === 'cct') {
          s += `<rect x="${(lx - 7.2).toFixed(1)}" y="${(cy - 9).toFixed(1)}" width="14.4" height="18" rx="1.6" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.85"/>`;
          s += `<rect x="${(lx - 5.2).toFixed(1)}" y="${(cy - 6.8).toFixed(1)}" width="4.6" height="13.6" rx="0.8" fill="#eec35e"/>`;
          s += `<rect x="${(lx + 0.6).toFixed(1)}" y="${(cy - 6.8).toFixed(1)}" width="4.6" height="13.6" rx="0.8" fill="#f3a755"/>`;
        } else if (kind === 'rgb') {
          s += `<rect x="${(lx - 8.2).toFixed(1)}" y="${(cy - 8.2).toFixed(1)}" width="16.4" height="16.4" rx="1.8" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.85"/>`;
          s += `<circle cx="${lx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.8" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.65"/>`;
          s += `<circle cx="${(lx - 2.1).toFixed(1)}" cy="${(cy - 1.9).toFixed(1)}" r="1.75" fill="#dc2626"/>`;
          s += `<circle cx="${(lx + 2.3).toFixed(1)}" cy="${(cy - 1.9).toFixed(1)}" r="1.75" fill="#16a34a"/>`;
          s += `<circle cx="${lx.toFixed(1)}" cy="${(cy + 2.3).toFixed(1)}" r="1.75" fill="#2563eb"/>`;
        } else if (kind === 'rgbw') {
          s += `<rect x="${(lx - 8.8).toFixed(1)}" y="${(cy - 8.8).toFixed(1)}" width="17.6" height="17.6" rx="1.8" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.85"/>`;
          s += `<rect x="${(lx + 0.7).toFixed(1)}" y="${(cy - 6.5).toFixed(1)}" width="5.8" height="13" rx="0.9" fill="#f3a755"/>`;
          s += `<circle cx="${(lx - 3.6).toFixed(1)}" cy="${(cy - 3.8).toFixed(1)}" r="1.65" fill="#dc2626"/>`;
          s += `<circle cx="${(lx - 3.6).toFixed(1)}" cy="${cy.toFixed(1)}" r="1.65" fill="#16a34a"/>`;
          s += `<circle cx="${(lx - 3.6).toFixed(1)}" cy="${(cy + 3.8).toFixed(1)}" r="1.65" fill="#2563eb"/>`;
        } else {
          // digital (addressable pixel RGB diode)
          s += `<rect x="${(lx - 8).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="16" height="16" rx="1.8" fill="#f5f3eb" stroke="#a7adae" stroke-width="0.85"/>`;
          s += `<circle cx="${lx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.6" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.65"/>`;
          s += `<circle cx="${(lx - 2).toFixed(1)}" cy="${(cy - 1.8).toFixed(1)}" r="1.7" fill="#ef4444"/>`;
          s += `<circle cx="${(lx + 2.2).toFixed(1)}" cy="${(cy - 1.8).toFixed(1)}" r="1.7" fill="#22c55e"/>`;
          s += `<circle cx="${lx.toFixed(1)}" cy="${(cy + 2.2).toFixed(1)}" r="1.7" fill="#3b82f6"/>`;
        }
      }
      // Digital SPI IC chip centered between diodes (authentic WS2811 / SM16703 look!)
      if (kind === 'digital' && leds >= 2) {
        const icX = innerStart + step * 0.5;
        s += `<rect x="${(icX - 5.5).toFixed(1)}" y="${(cy - 5.5).toFixed(1)}" width="11" height="11" rx="1.2" fill="#1e293b" stroke="#0f172a" stroke-width="0.7"/>`;
        for (const dy of [-3.5, -1.2, 1.2, 3.5]) {
          s += `<line x1="${(icX - 8).toFixed(1)}" y1="${(cy + dy).toFixed(1)}" x2="${(icX - 5.5).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="#94a3b8" stroke-width="1"/>`;
          s += `<line x1="${(icX + 5.5).toFixed(1)}" y1="${(cy + dy).toFixed(1)}" x2="${(icX + 8).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="#94a3b8" stroke-width="1"/>`;
        }
        s += `<circle cx="${(icX - 2.6).toFixed(1)}" cy="${(cy - 2.6).toFixed(1)}" r="0.9" fill="#94a3b8"/>`;
      }

      // Clean shiny tin solder beads directly on copper pads (zero black tape!)
      padYs.forEach((py) => {
        const rx = cfg.pads >= 4 ? 3.2 : 3.8;
        const ry = cfg.pads >= 4 ? 2.1 : 2.6;
        s += `<ellipse cx="${(sx + 5.2).toFixed(1)}" cy="${py.toFixed(1)}" rx="${rx}" ry="${ry}" fill="url(#psAccTin)" stroke="#64748b" stroke-width="0.65"/>`;
        s += `<ellipse cx="${(sx + 4.4).toFixed(1)}" cy="${(py - ry * 0.28).toFixed(1)}" rx="${(rx * 0.4).toFixed(1)}" ry="${(ry * 0.32).toFixed(1)}" fill="#ffffff" fill-opacity="0.88"/>`;
      });
      return { svg: s, padYs };
    }

    if (dcOn && !pairOn) {
      // STATE A: Wtyk lub gniazdo DC + real piece of cable (8 / 15 / 30 / 50 cm) -> LED strip
      const cy = 62;
      const wireSpanMap = { 8: 66, 15: 94, 30: 120, 50: 142 };
      const cableW = wireSpanMap[dcWireCm] || 94;
      const plugW = dcKind === 'gniazdo' ? 78 : 90;
      const plugX = dcWireCm >= 50 ? 14 : dcWireCm >= 30 ? 20 : 28;
      const wireStart = plugX + plugW - 2;
      const stripX = wireStart + cableW;
      const stripW = Math.max(166, 444 - stripX);
      const leds = stripW >= 225 ? 5 : stripW >= 190 ? 4 : 3;

      const stripRes = drawChannelStrip(stripX, cy, stripW, 'mono', leds);
      const [pTop, pBot] = stripRes.padYs;
      body += `<path d="M ${wireStart} ${cy - 3.5} C ${wireStart + cableW * 0.45} ${cy - 3.5}, ${stripX - cableW * 0.35} ${pTop.toFixed(1)}, ${stripX + 2} ${pTop.toFixed(1)}" fill="none" stroke="#991b1b" stroke-width="4.2"/>`;
      body += `<path d="M ${wireStart} ${cy - 3.5} C ${wireStart + cableW * 0.45} ${cy - 3.5}, ${stripX - cableW * 0.35} ${pTop.toFixed(1)}, ${stripX + 2} ${pTop.toFixed(1)}" fill="none" stroke="#dc2626" stroke-width="2.7"/>`;
      body += `<path d="M ${wireStart} ${cy + 3.5} C ${wireStart + cableW * 0.45} ${cy + 3.5}, ${stripX - cableW * 0.35} ${pBot.toFixed(1)}, ${stripX + 2} ${pBot.toFixed(1)}" fill="none" stroke="#0f172a" stroke-width="4.2"/>`;
      body += `<path d="M ${wireStart} ${cy + 3.5} C ${wireStart + cableW * 0.45} ${cy + 3.5}, ${stripX - cableW * 0.35} ${pBot.toFixed(1)}, ${stripX + 2} ${pBot.toFixed(1)}" fill="none" stroke="#1e293b" stroke-width="2.7"/>`;
      body += dcKind === 'gniazdo' ? drawDcSocketLeft(plugX, cy, 1.18) : drawDcPlugLeft(plugX, cy, 1.2);
      body += stripRes.svg;

      body += drawCableDim(wireStart + 2, stripX - 4, 28, `${dcWireCm} cm`);
      body += `<text x="${plugX + plugW / 2}" y="110" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.5" font-weight="700">${dcKind === 'gniazdo' ? 'Gniazdo DC' : 'Wtyk DC'}</text>`;
      body += `<text x="${stripX + stripW / 2}" y="110" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.5" font-weight="700">Taśma LED</text>`;
    } else if (pairOn) {
      // STATE B: 100% pure PRESCOT CAD vector schematic — razor-straight parallel wires, exact terminal alignment, zero raster cutouts!
      const cy = 62;
      const psuX = 12, psuW = 70, psuH = 46;
      const recX = 152, recW = 98, recH = 54;
      const stripX = 288, stripW = 96;
      const inY1 = cy - 9, inY2 = cy + 9; // Exact horizontal axis for +24V and -GND power wires!

      // Helper: precision metallic screw terminal head
      function drawScrew(cx, sy, r = 3.1) {
        return `
          <circle cx="${cx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${r}" fill="#e2e8f0" stroke="#64748b" stroke-width="0.8"/>
          <line x1="${(cx - r * 0.58).toFixed(1)}" y1="${(sy - r * 0.58).toFixed(1)}" x2="${(cx + r * 0.58).toFixed(1)}" y2="${(sy + r * 0.58).toFixed(1)}" stroke="#475569" stroke-width="0.8" stroke-linecap="round"/>`;
      }

      // Compute LED strip first so controller output terminals match strip copper pads 1:1 (100% horizontal parallel wires!)
      const stripRes = drawChannelStrip(stripX, cy, stripW, pairType, 2);

      // 1. STRAIGHT HORIZONTAL POWER WIRES: Zasilacz -> Sterownik (y1 === y2, zero diagonal bend!)
      body += `<line x1="${psuX + psuW - 6}" y1="${inY1}" x2="${recX + 8}" y2="${inY1}" stroke="#991b1b" stroke-width="3.4"/>`;
      body += `<line x1="${psuX + psuW - 6}" y1="${inY1}" x2="${recX + 8}" y2="${inY1}" stroke="#dc2626" stroke-width="2.1"/>`;
      body += `<line x1="${psuX + psuW - 6}" y1="${inY2}" x2="${recX + 8}" y2="${inY2}" stroke="#0f172a" stroke-width="3.4"/>`;
      body += `<line x1="${psuX + psuW - 6}" y1="${inY2}" x2="${recX + 8}" y2="${inY2}" stroke="#1e293b" stroke-width="2.1"/>`;
      body += drawCableDim(psuX + psuW, recX, 27, `${dcWireCm} cm`);

      // 2. STRAIGHT HORIZONTAL CHANNEL WIRES: Sterownik OUT -> Taśma LED pads (100% parallel!)
      const wirePaletteMap = {
        mono:    [['#dc2626', '#991b1b'], ['#1e293b', '#0f172a']],
        cct:     [['#1e293b', '#0f172a'], ['#f8fafc', '#64748b'], ['#eab308', '#a16207']],
        rgb:     [['#1e293b', '#0f172a'], ['#dc2626', '#991b1b'], ['#16a34a', '#166534'], ['#2563eb', '#1e40af']],
        rgbw:    [['#1e293b', '#0f172a'], ['#dc2626', '#991b1b'], ['#16a34a', '#166534'], ['#2563eb', '#1e40af'], ['#f8fafc', '#64748b']],
        digital: [['#dc2626', '#991b1b'], ['#16a34a', '#166534'], ['#1e293b', '#0f172a']]
      };
      const outLabelsMap = {
        mono:    ['+', '−'],
        cct:     ['+', 'C', 'W'],
        rgb:     ['+', 'R', 'G', 'B'],
        rgbw:    ['+', 'R', 'G', 'B', 'W'],
        digital: ['+', 'D', '−']
      };
      const wires = wirePaletteMap[pairType] || wirePaletteMap.mono;
      const outLabels = outLabelsMap[pairType] || outLabelsMap.mono;
      const w2Start = recX + recW - 6;
      stripRes.padYs.forEach((py, idx) => {
        const [col, str] = wires[idx % wires.length];
        body += `<line x1="${w2Start}" y1="${py.toFixed(1)}" x2="${stripX + 3}" y2="${py.toFixed(1)}" stroke="${str}" stroke-width="3.2"/>`;
        body += `<line x1="${w2Start}" y1="${py.toFixed(1)}" x2="${stripX + 3}" y2="${py.toFixed(1)}" stroke="${col}" stroke-width="2"/>`;
      });

      // 3. BLOCK 1: ZASILACZ LED (CAD top view, PRESCOT slim aluminum profile)
      const psuY = cy - psuH / 2;
      body += `<rect x="${psuX}" y="${psuY}" width="${psuW}" height="${psuH}" rx="3" fill="#f1f5f9" stroke="#64748b" stroke-width="1.15"/>`;
      // Left ventilation ribs
      for (let i = 0; i < 5; i++) {
        const vy = psuY + 9 + i * 7;
        body += `<line x1="${psuX + 5}" y1="${vy}" x2="${psuX + 14}" y2="${vy}" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/>`;
      }
      // Subtle nameplate text
      body += `<text x="${psuX + 36}" y="${cy - 1}" text-anchor="middle" fill="#0f172a" font-family="Montserrat, -apple-system, sans-serif" font-size="9" font-weight="800">24V</text>`;
      body += `<text x="${psuX + 36}" y="${cy + 9}" text-anchor="middle" fill="#64748b" font-family="Montserrat, -apple-system, sans-serif" font-size="7" font-weight="700">DC</text>`;
      // Output screw terminal block (aligned cleanly with horizontal wires)
      body += `<rect x="${psuX + psuW - 15}" y="${psuY + 4}" width="15" height="${psuH - 8}" rx="1.5" fill="#e2e8f0" stroke="#64748b" stroke-width="0.85"/>`;
      body += drawScrew(psuX + psuW - 7.5, inY1, 3);
      body += drawScrew(psuX + psuW - 7.5, inY2, 3);
      body += `<text x="${psuX + psuW - 18}" y="${inY1 + 2.5}" text-anchor="end" fill="#dc2626" font-family="Montserrat, -apple-system, sans-serif" font-size="7.5" font-weight="800">+</text>`;
      body += `<text x="${psuX + psuW - 18}" y="${inY2 + 2.5}" text-anchor="end" fill="#334155" font-family="Montserrat, -apple-system, sans-serif" font-size="7.5" font-weight="800">−</text>`;

      // 4. BLOCK 2: STEROWNIK PRESCOT TOUCH / SPI (clean white modular CAD receiver)
      const recY = cy - recH / 2;
      body += `<rect x="${recX}" y="${recY}" width="${recW}" height="${recH}" rx="3.5" fill="#ffffff" stroke="#64748b" stroke-width="1.15"/>`;
      // Left INPUT terminal block
      body += `<rect x="${recX}" y="${recY + 6}" width="15" height="${recH - 12}" rx="1.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.8"/>`;
      body += drawScrew(recX + 7.5, inY1, 3);
      body += drawScrew(recX + 7.5, inY2, 3);
      body += `<text x="${recX + 18}" y="${inY1 + 2.4}" text-anchor="start" fill="#dc2626" font-family="Montserrat, -apple-system, sans-serif" font-size="6.6" font-weight="800">+</text>`;
      body += `<text x="${recX + 18}" y="${inY2 + 2.4}" text-anchor="start" fill="#334155" font-family="Montserrat, -apple-system, sans-serif" font-size="6.6" font-weight="800">−</text>`;
      // Right OUTPUT terminal block (N screws collinear with strip pads!)
      body += `<rect x="${recX + recW - 15}" y="${recY + 3}" width="15" height="${recH - 6}" rx="1.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.8"/>`;
      const screwR = stripRes.padYs.length >= 5 ? 2.15 : stripRes.padYs.length === 4 ? 2.45 : 2.85;
      stripRes.padYs.forEach((py, idx) => {
        body += drawScrew(recX + recW - 7.5, py, screwR);
        body += `<text x="${recX + recW - 17.5}" y="${(py + 2.1).toFixed(1)}" text-anchor="end" fill="#64748b" font-family="Montserrat, -apple-system, sans-serif" font-size="6.2" font-weight="800">${outLabels[idx] || ''}</text>`;
      });
      // Center technical nameplate + SET/status indicator
      const recCode = pairType === 'digital' ? 'SPI' : pairType.toUpperCase();
      body += `<text x="${recX + recW / 2 - 1}" y="${cy - 3}" text-anchor="middle" fill="#0f172a" font-family="Montserrat, -apple-system, sans-serif" font-size="9.2" font-weight="800">${recCode}</text>`;
      body += `<text x="${recX + recW / 2 - 1}" y="${cy + 7}" text-anchor="middle" fill="#64748b" font-family="Montserrat, -apple-system, sans-serif" font-size="6.6" font-weight="700">2.4 GHz</text>`;
      body += `<circle cx="${recX + recW / 2 - 9}" cy="${recY + recH - 8}" r="2" fill="#10b981"/>`;
      body += `<circle cx="${recX + recW / 2 + 5}" cy="${recY + recH - 8}" r="2.6" fill="#f1f5f9" stroke="#64748b" stroke-width="0.8"/>`;

      // 5. BLOCK 3: TAŚMA LED (exact CAD strip matching Lutowanie!)
      body += stripRes.svg;

      // 6. SUBTLE 2.4 GHz RF PAIRING INDICATOR + BLOCK 4: VECTOR PILOT / PANEL B6 (100% clear of top-right ?/x!)
      body += `<line x1="395" y1="36" x2="395" y2="88" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 2.5"/>`;
      // Crisp wireless arcs pointing left from pilot toward receiver
      body += `<g fill="none" stroke="#64748b" stroke-width="1.15" stroke-linecap="round">
        <path d="M 405 57 A 6 6 0 0 0 405 67"/>
        <path d="M 401.5 54 A 10 10 0 0 0 401.5 70"/>
      </g>`;

      if (pairType === 'digital' && digitalRemote === 'b6') {
        // Authentic square glass touch wall panel SPI B6 (y=41..83 — completely below top-right tools!)
        const px = 410, py = 41, pw = 40, ph = 42;
        body += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="4" fill="#1e293b" stroke="#0f172a" stroke-width="1.1"/>`;
        body += `<rect x="${px + 2.5}" y="${py + 2.5}" width="${pw - 5}" height="${ph - 5}" rx="2.5" fill="none" stroke="#334155" stroke-width="0.7"/>`;
        body += `<rect x="${px + 7}" y="${py + 8}" width="${pw - 14}" height="5" rx="2.5" fill="url(#psRgbSlide)"/>`;
        body += `<rect x="${px + 7}" y="${py + 17}" width="${pw - 14}" height="3" rx="1.5" fill="#94a3b8"/>`;
        // S1 S2 S3 touch buttons
        [px + 11, px + 20, px + 29].forEach((bx) => {
          body += `<circle cx="${bx}" cy="${py + 29}" r="2.6" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>`;
        });
      } else {
        // Authentic slim PRESCOT TOUCH handheld remote (y=34..90 — 100% clear of top-right ?/x tools!)
        const rx = 416, ry = 34, rw = 26, rh = 56;
        body += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="6.5" fill="#1e293b" stroke="#0f172a" stroke-width="1.1"/>`;
        body += `<rect x="${rx + 2}" y="${ry + 2}" width="${rw - 4}" height="${rh - 4}" rx="5" fill="none" stroke="#334155" stroke-width="0.65"/>`;
        // Tiny status LED at top
        body += `<circle cx="${rx + rw / 2}" cy="${ry + 7}" r="1.2" fill="#38bdf8"/>`;
        if (pairType === 'cct') {
          body += `<rect x="${rx + 10.5}" y="${ry + 12}" width="5" height="24" rx="2.5" fill="url(#psCctSlide)"/>`;
          body += `<circle cx="${rx + rw / 2}" cy="${ry + 44}" r="3.4" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
        } else if (pairType === 'rgb' || pairType === 'rgbw') {
          body += `<circle cx="${rx + rw / 2}" cy="${ry + 22}" r="7.5" fill="none" stroke="url(#psRgbSlide)" stroke-width="3"/>`;
          body += `<circle cx="${rx + rw / 2}" cy="${ry + 22}" r="2.6" fill="#334155"/>`;
          body += `<line x1="${rx + 7}" y1="${ry + 36}" x2="${rx + rw - 7}" y2="${ry + 36}" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>`;
          body += `<circle cx="${rx + rw / 2}" cy="${ry + 45}" r="3.2" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
        } else if (pairType === 'digital') {
          // Pilot SPI C6: color bar + mode rows
          body += `<rect x="${rx + 5}" y="${ry + 12}" width="${rw - 10}" height="4" rx="2" fill="url(#psRgbSlide)"/>`;
          body += `<line x1="${rx + 6}" y1="${ry + 21}" x2="${rx + rw - 6}" y2="${ry + 21}" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>`;
          body += `<line x1="${rx + 6}" y1="${ry + 27}" x2="${rx + rw - 6}" y2="${ry + 27}" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>`;
          for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 3; c++) {
              body += `<circle cx="${rx + 7.5 + c * 5.5}" cy="${ry + 36 + r * 7.5}" r="1.7" fill="#cbd5e1"/>`;
            }
          }
        } else {
          // MONO dimming touch slider + power ring
          body += `<rect x="${rx + 10.5}" y="${ry + 12}" width="5" height="24" rx="2.5" fill="#e2e8f0" fill-opacity="0.88"/>`;
          body += `<circle cx="${rx + rw / 2}" cy="${ry + 20}" r="2.3" fill="#0f172a"/>`;
          body += `<circle cx="${rx + rw / 2}" cy="${ry + 44}" r="3.4" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
        }
      }

      // 7. UNIFIED BASELINE LABELS (all on exact y = 110)
      const recLbl = pairType === 'digital' ? 'Sterownik SPI' : `Sterownik ${pairType.toUpperCase()}`;
      const stripLbl = pairType === 'digital' ? 'Taśma Digital' : 'Taśma LED';
      const remLbl = pairType === 'digital' ? (digitalRemote === 'b6' ? 'Panel B6' : 'Pilot C6') : 'Pilot';
      const remCx = (pairType === 'digital' && digitalRemote === 'b6') ? 430 : 429;
      body += `<text x="${psuX + psuW / 2}" y="110" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.3" font-weight="700">Zasilacz</text>`;
      body += `<text x="${recX + recW / 2}" y="110" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.3" font-weight="700">${recLbl}</text>`;
      body += `<text x="${stripX + stripW / 2}" y="110" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.3" font-weight="700">${stripLbl}</text>`;
      body += `<text x="${remCx}" y="110" text-anchor="middle" fill="#475569" font-family="Montserrat, -apple-system, sans-serif" font-size="9.3" font-weight="700">${remLbl}</text>`;
    } else {
      // STATE C: Custom project quote only
      const cy = 64;
      const stripRes = drawChannelStrip(94, cy, 272, 'mono', 6);
      body += stripRes.svg;
      body += `<text x="230" y="28" text-anchor="middle" fill="#212a35" font-family="Montserrat, -apple-system, sans-serif" font-size="11.2" font-weight="700">Wycena indywidualna · ${esc(state.customPln)} zł</text>`;
    }

    return `
      <div class="psv2-clean-stage" data-ps-bp>
        <svg class="psv2-strip-svg is-stage" viewBox="0 0 ${W} ${H}" role="img" aria-label="Podłączenie zasilacza, przewodu DC, sterownika i taśmy LED PRESCOT" xmlns="http://www.w3.org/2000/svg">${body}</svg>
      </div>`;
  }

  function getLiveStageSummary(mode, state, elec) {
    if (mode === 'lutowanie' || mode === 'przewody') {
      const stripType = state.stripType || 'mono';
      const pattern = state.connPattern || 'single';
      const tierCm = Number(state.wireTierCm) || 15;
      const rate = DATA.solderRates[stripType] || DATA.solderRates.mono;
      const gauge = factoryCrossSection(elec, tierCm);
      return `${rate.label}${pattern !== 'direct' ? ` · przewód ${tierCm} cm (${gauge})` : ' · połączenie na styk'} · test świecenia.`;
    }
    if (mode === 'lakierowanie') {
      return `Lakierowanie ochronne IP54 · ${String(state.lakierLenM || 5).replace('.', ',')} m × ${state.lakierQty || 1} szt. — bez poszerzania taśmy.`;
    }
    if (mode === 'koszulka') {
      const sealed = state.koszMode !== 'sleeveOnly';
      return `Koszulka silikonowa PRO IP67 · ${String(state.koszLenM || 5).replace('.', ',')} m × ${state.koszQty || 1} szt.${sealed ? ' (gotowy uszczelniony odcinek)' : ' (samo wciągnięcie)'}.`;
    }
    if (mode === 'ciecie') {
      const isArch = state.profileClass === 'arch';
      const is45 = state.angle === '45';
      const cls = DATA.profileClasses[isArch ? 'arch' : 'std'];
      const rateNow = is45 ? cls.price45 : cls.price90;
      return `Cięcie ${is45 ? 'narożne 45°' : 'proste 90°'} profilu z kloszem (${isArch ? '> 30 mm' : '≤ 30 mm'}) — ${pln(rateNow)}.`;
    }
    if (mode === 'montaz') {
      const exitMap = { lewa: 'lewa zaślepka', prawa: 'prawa zaślepka', spod: 'otwór od spodu', dwustronne: 'oba końce' };
      const rows = [1, 2, 3].includes(Number(state.stripRows)) ? Number(state.stripRows) : 1;
      if (rows === 3) {
        return `Wklejenie 3 taśm LED (${state.stripWidth3 || '8 mm'}, ${state.stripType3 || 'MONO'}) — wycena indywidualna · wyjście: ${exitMap[state.wireExit || 'lewa']}.`;
      }
      return `Wklejenie taśmy (${rows}×) + wyjście (${exitMap[state.wireExit || 'lewa']}) + klosz, zaślepki i test świecenia.`;
    }
    const accMode = state.accMode || 'dc';
    const dcKindLbl = state.dcKind === 'gniazdo' ? 'Gniazdo DC' : 'Wtyk DC';
    const dcWireCm = Number(state.dcWireCm) || 15;
    const pt = (state.pairType || 'mono').toUpperCase();
    if (accMode === 'pair') {
      if (state.pairType === 'digital') {
        const remName = state.digitalRemote === 'b6' ? 'Panel SPI B6' : 'Pilot SPI C6';
        return `DIGITAL SPI (MiBoxer SPIR3 + ${remName}, ${state.digitalLenM || 5} m) — parowanie, tryb wyjścia, kolejność kolorów i liczba pikseli.`;
      }
      return `Parowanie ${pt} + podpięcie zasilacza (przewód ${dcWireCm} cm, × ${state.pairQty || 1}).`;
    }
    if (accMode === 'dc') return `${dcKindLbl} 5.5/2.1 z przewodem ${dcWireCm} cm (× ${state.dcQty || 1}) — polutowane i sprawdzone.`;
    return `Wycena indywidualna (${state.customPln || 50} zł) — nietypowe łączenie, zalewanie IP67 lub projekt B2B.`;
  }

  function renderTechnicalDiagram(mode, state, elec) {
    if (mode === 'lutowanie' || mode === 'przewody') {
      const stripType = state.stripType || 'mono';
      const pattern = state.connPattern || 'single';
      const tierCm = Number(state.wireTierCm) || 15;
      return `
        <div class="psv2-clean-stage" data-ps-bp>
          ${renderPrescotStripTopView(stripType, pattern, { wireCm: tierCm, isIP: false }).replace('class="psv2-strip-svg"', 'class="psv2-strip-svg is-stage"')}
        </div>`;
    }
    if (mode === 'lakierowanie') {
      return `<div class="psv2-clean-stage" data-ps-bp>${renderLakierServiceDiagram(state.lakierTier || 'ip54', state.lakierLenM || '5')}</div>`;
    }
    if (mode === 'koszulka') {
      return `<div class="psv2-clean-stage" data-ps-bp>${renderKoszulkaServiceDiagram(state.koszMode || 'sleeveSealed', state.koszWidth || '8', state.koszLenM || '5')}</div>`;
    }

    if (mode === 'ciecie') {
      const isArch = state.profileClass === 'arch';
      const is45 = state.angle === '45';
      const lastSaved = (state.savedItems && state.savedItems.length) ? state.savedItems[state.savedItems.length - 1] : null;
      const diagLen = isValidNumberRange(state.draftLength, 5, 300)
        ? state.draftLength
        : (lastSaved ? String(lastSaved.length) : '142');
      const diagPcs = isValidNumberRange(state.draftLength, 5, 300)
        ? (state.draftPieces || '1')
        : (lastSaved ? String(lastSaved.pieces || 1) : '1');
      return `
        <div class="psv2-clean-stage" data-ps-bp>
          ${renderCutServiceDiagram(isArch, is45, diagLen, diagPcs).replace('class="psv2-strip-svg"', 'class="psv2-strip-svg is-stage"')}
        </div>`;
    }

    if (mode === 'montaz') {
      const rows = [1, 2, 3].includes(Number(state.stripRows)) ? Number(state.stripRows) : 1;
      const effRows = getEffectiveRows('montaz', state);
      const totalCm = effRows.reduce((s, r) => s + ((Number(r.length) || 0) * Math.max(1, Math.floor(Number(r.pieces) || 1))), 0);
      const fallbackCm = Number(state.draftLength) || 142;
      const totalM = ((totalCm > 0 ? totalCm : fallbackCm) / 100).toFixed(2).replace('.', ',');
      return `
        <div class="psv2-clean-stage" data-ps-bp>
          ${renderMountServiceDiagram(rows, state.wireExit || 'lewa', totalM).replace('class="psv2-strip-svg"', 'class="psv2-strip-svg is-stage"')}
        </div>`;
    }

    // mode === 'akcesoria' — authentic flat top-down PRESCOT / MiBoxer hardware wired live!
    return renderAccessoryServiceDiagram(state);
  }

  /* Single smart matched Shoper metered wire row (used in Smart Wire Lab & optional accordion) */
  function renderSmartWireHtml(pick, qty) {
    const w = pick.wire;
    if (!w) return '';
    const colorPills = pick.colorOptions.length > 1
      ? `<span class="psv2-color-pills" role="radiogroup" aria-label="Kolor przewodu">${pick.colorOptions.map((opt) => {
          const active = opt.sku === w.sku;
          const label = opt.color === 'czarny' ? 'Czarny' : 'Biały';
          return `<button type="button" class="psv2-color-pill${active ? ' is-active' : ''}" data-ps-wire-color="${esc(opt.color)}" role="radio" aria-checked="${active}"><span class="psv2-swatch is-${esc(opt.color)}"></span>${label}</button>`;
        }).join('')}</span>`
      : '';
    const gaugeHint = pick.needsHeavy
      ? `<span class="psv2-gauge-note" title="Dobór przekroju dla ograniczenia spadku napięcia">${String(pick.activeGauge).replace('.', ',')} mm²</span>`
      : '';
    return `
      <div class="psv2-smart-wire" data-wire-box data-wire-sku="${esc(w.sku)}">
        <div class="psv2-wire-row__thumb">
          <img src="${esc(w.img)}" alt="${esc(w.name)}" loading="lazy" width="40" height="40">
        </div>
        <div class="psv2-wire-row__info">
          <div class="psv2-wire-row__name">
            <strong>${esc(w.name)}</strong>${gaugeHint}
          </div>
          <div class="psv2-wire-row__meta">
            <span class="psv2-wire-row__price">${pln(w.price)} <small>/ m</small></span>
            ${colorPills}
          </div>
        </div>
        <div class="psv2-wire-row__ctrl">
          <div class="psv2-mini-step" aria-label="Metry przewodu">
            <button type="button" data-ps-wire-step="-1" aria-label="Mniej metrów">−</button>
            <span>${qty} m</span>
            <button type="button" data-ps-wire-step="1" aria-label="Więcej metrów">+</button>
          </div>
          <button type="button" class="psv2-wire-buy psv2-kinetic" data-ps-add-wire-sku="${esc(w.sku)}">
            ${ICONS.cart}${flipText('Do koszyka', 'Dodaj +')}
          </button>
        </div>
      </div>`;
  }

  /* --------------------------------------------------------------------------
     5. UNIFIED INTERACTIVE SERVICE CONFIGURATOR (HUB, SEO SUBPAGES, PDP OVERLAYS)
     -------------------------------------------------------------------------- */
  function buildStructuredNote(mode, state, est, elec) {
    const skuSummary = est.cartLineItems.map((it) => `${it.sku} × ${it.qty} (${pln(it.price * it.qty)})`).join(' + ');
    const wasteLbl = state.wasteOption === 'tak' ? 'TAK (odesłać z zamówieniem)' : 'NIE (utylizacja w pracowni — oszczędza gabaryt)';

    if (mode === 'lutowanie' || mode === 'przewody') {
      const rows = getEffectiveRows('lutowanie', state);
      const lines = rows.map((r, i) => {
        const rate = DATA.solderRates[r.stripType] || DATA.solderRates.mono;
        const modelTxt = r.modelLabel ? ` [${r.modelLabel}]` : '';
        const leadTxt = r.connPattern === 'direct'
          ? 'bez przewodu (na styk)'
          : `przewód ${r.wireTierCm || 15} cm (${factoryCrossSection(elec, r.wireTierCm)})`;
        return `   #${i + 1}: ${formatLutRowText(r)} × ${r.pieces} szt. · ${rate.label} · ${leadTxt}${modelTxt}`;
      });
      return [
        productCtx ? `Produkt: ${productCtx.sku} (${productCtx.name})` : null,
        `1) Zapisane odcinki lutowania (${rows.length}):`,
        ...(lines.length ? lines : [`   150 cm / 1 koniec / przewód 15 cm × 1 szt.`]),
        `2) Czy odsyłać odpady: ${wasteLbl}`,
        state.notes.trim() ? `Dodatkowe uwagi: ${state.notes.trim()}` : null,
        `Indeksy usługowe: ${skuSummary || 'brak'} → ${est.label} brutto (${est.netLabel} netto)`,
        `Warunki: wyłącznie przedpłata, brak zwrotu (art. 38 pkt 3), czas realizacji ${est.leadTime}.`
      ].filter(Boolean).join('\n');
    }

    if (mode === 'ciecie') {
      const rows = getEffectiveRows('ciecie', state);
      const lines = rows.map((r, i) => {
        const cls = DATA.profileClasses[r.profileClass] || DATA.profileClasses.std;
        const modelTxt = r.modelLabel ? ` [${r.modelLabel}]` : '';
        return `   #${i + 1}: ${formatCiecieRowText(r)} × ${r.pieces} szt. · ${cls.shortName}${modelTxt}`;
      });
      return [
        productCtx ? `Produkt: ${productCtx.sku} (${productCtx.name})` : null,
        `1) Specyfikacja cięcia profilu z kloszem (${rows.length}):`,
        ...(lines.length ? lines : [`   142 cm / cięcie 90° / zostaw × 1 szt.`]),
        state.notes.trim() ? `Dodatkowe uwagi: ${state.notes.trim()}` : null,
        `Indeksy usługowe: ${skuSummary || 'brak'} → ${est.label} brutto (${est.netLabel} netto)`,
        `Warunki: wyłącznie przedpłata, brak zwrotu (art. 38 pkt 3), czas realizacji ${est.leadTime}.`
      ].filter(Boolean).join('\n');
    }

    if (mode === 'montaz') {
      const rows = getEffectiveRows('montaz', state);
      const lines = rows.map((r, i) => {
        const modelTxt = r.modelLabel ? ` [${r.modelLabel}]` : '';
        const extra3 = Number(r.stripRows) === 3
          ? ` | WYCENA 3×LED: szerokość ${r.stripWidth3 || '8 mm'}, rodzaj ${r.stripType3 || 'MONO'}${r.stripModel3 ? `, taśmy/profil: ${r.stripModel3}` : ''}`
          : '';
        return `   #${i + 1}: ${formatMontazRowText(r)} × ${r.pieces} szt.${modelTxt}${extra3}`;
      });
      return [
        productCtx ? `Produkt: ${productCtx.sku} (${productCtx.name})` : null,
        `1) Specyfikacja opraw LED (${rows.length}):`,
        ...(lines.length ? lines : [`   142 cm / 1 taśma / wyjście: lewa / zostaw × 1 szt.`]),
        state.notes.trim() ? `Dodatkowe uwagi: ${state.notes.trim()}` : null,
        skuSummary
          ? `Indeksy usługowe: ${skuSummary} → ${est.label} brutto (${est.netLabel})${est.hasQuoteRows ? ' + pozycje 3×LED do wyceny' : ''}`
          : `Status: wycena indywidualna (3 taśmy LED w profilu — sprawdzenie szerokości komory i chłodzenia).`,
        `Warunki: wyłącznie przedpłata, brak zwrotu (art. 38 pkt 3), czas realizacji ${est.leadTime}.`
      ].filter(Boolean).join('\n');
    }

    if (mode === 'lakierowanie') {
      return [
        productCtx ? `Produkt: ${productCtx.sku} (${productCtx.name})` : null,
        `1) Lakierowanie ochronne IP54: ${String(state.lakierLenM || 5).replace('.', ',')} m × ${state.lakierQty || 1} szt.`,
        state.notes.trim() ? `2) Uwagi: ${state.notes.trim()}` : null,
        `Status: wycena indywidualna (realizacja ${est.leadTime}, przedpłata).`
      ].filter(Boolean).join('\n');
    }

    if (mode === 'koszulka') {
      const sealed = state.koszMode !== 'sleeveOnly';
      return [
        productCtx ? `Produkt: ${productCtx.sku} (${productCtx.name})` : null,
        `1) Koszulka silikonowa IP67: ${String(state.koszLenM || 5).replace('.', ',')} m × ${state.koszQty || 1} szt.${!isStripProduct ? ` (szer. ${state.koszWidth || 8} mm)` : ''}`,
        `2) Wykończenie: ${sealed ? 'Gotowy odcinek IP67 z zaślepkami' : 'Samo wciągnięcie w koszulkę (wycena)'}`,
        state.notes.trim() ? `3) Uwagi: ${state.notes.trim()}` : null,
        skuSummary ? `Indeksy usługowe: ${skuSummary} → ${est.label} brutto` : `Status: wycena indywidualna (${est.leadTime}).`
      ].filter(Boolean).join('\n');
    }

    // akcesoria
    const accMode = state.accMode || 'dc';
    const dcKindLbl = state.dcKind === 'gniazdo' ? 'Gniazdo DC' : 'Wtyk DC';
    const mainDesc = accMode === 'dc'
      ? `${dcKindLbl} 5.5/2.1 × ${state.dcQty || 1} (przewód ${state.dcWireCm || 15} cm)`
      : accMode === 'pair'
        ? (state.pairType === 'digital'
            ? `Parowanie + programowanie DIGITAL SPI (MiBoxer SPIR3 + ${state.digitalRemote === 'b6' ? 'Panel SPI B6' : 'Pilot SPI C6'}, odcinek ${state.digitalLenM || 5} m) × ${state.pairQty || 1}`
            : `Parowanie ${(state.pairType || 'mono').toUpperCase()} + podpięcie zasilacza (przewód ${state.dcWireCm || 15} cm) × ${state.pairQty || 1}`)
        : `Wycena indywidualna × ${state.customPln || 50} zł`;
    return [
      productCtx ? `Produkt: ${productCtx.sku} (${productCtx.name})` : null,
      `1) Usługa: ${mainDesc}`,
      `2) Uwagi / strefy: ${state.notes.trim() || (accMode === 'pair' && state.pairType === 'digital' ? 'Standardowe programowanie SPI (tryb, kolejność kolorów, długość pikseli)' : 'Standardowe wykonanie')}`,
      `Indeksy usługowe: ${skuSummary || 'brak'} → ${est.label} brutto (${est.netLabel} netto)`,
      `Warunki: wyłącznie przedpłata, brak zwrotu (art. 38 pkt 3), czas realizacji ${est.leadTime}.`
    ].filter(Boolean).join('\n');
  }

  function mountServiceForm(container, rawMode, opts = {}) {
    const mode = rawMode === 'przewody' ? 'lutowanie' : rawMode;
    const showMoreBtn = opts.showMoreBtn !== false;
    const showCloseBtn = opts.showCloseBtn === true;
    const showBlueprint = opts.showBlueprint !== false;
    const showHead = opts.showHead !== false;
    const onClose = opts.onClose || null;
    const svc = DATA.services.find((s) => s.id === mode) || DATA.services[0];
    const elec = detectStripElectrical();
    const isMultiRowMode = mode === 'ciecie' || mode === 'montaz' || mode === 'lutowanie';
    const storageKey = getConfigStorageKey(mode);
    const stored = savedConfigs[storageKey] || null;
    const restoredItems = Array.isArray(stored?.savedItems)
      ? stored.savedItems.map((it) => ({ ...it }))
      : [];

    const detectedWidth3 = isVariantStrip ? '4 mm' : (isStripProduct ? '8 mm' : '8 mm');
    const defaultDraftLen = restoredItems.length > 0
      ? ''
      : (mode === 'ciecie' ? '142' : (mode === 'montaz' ? (isProfileProduct ? '142' : '150') : '150'));

    const state = {
      stripType: opts.initialStripType || stored?.stripType || elec.stripType || 'mono',
      stripTech: elec.stripTech || 'smd',
      isIP: false,
      connPattern: opts.initialPattern || stored?.connPattern || 'single',
      wireTierCm: Number(stored?.wireTierCm) || 15,
      units: 1,
      lengthCm: '150',
      draftLength: defaultDraftLen,
      draftPieces: '1',
      draftError: '',
      savedItems: restoredItems,
      wireColor: 'bialy',
      wireMeters: 1,
      profileClass: isProfileProduct ? (elec.profileClass || 'arch') : (stored?.profileClass || elec.profileClass || 'std'),
      angle: stored?.angle === '45' ? '45' : '90',
      wasteOption: stored?.wasteOption === 'tak' ? 'tak' : 'nie',
      wireExit: stored?.wireExit || 'lewa',
      stripRows: [1, 2, 3].includes(Number(stored?.stripRows)) ? Number(stored.stripRows) : 1,
      stripWidth3: stored?.stripWidth3 || detectedWidth3,
      stripType3: stored?.stripType3 || (elec.stripType || 'mono').toUpperCase(),
      stripModel3: stored?.stripModel3 !== undefined ? stored.stripModel3 : (isStripProduct && productCtx ? productCtx.sku : ''),
      bundleCut: !!stored?.bundleCut,
      bundleSolder: !!stored?.bundleSolder,
      accMode: stored?.accMode || 'dc',
      dcQty: Number(stored?.dcQty) || 1,
      dcKind: stored?.dcKind || 'wtyk',
      dcWireCm: Number(stored?.dcWireCm) || 15,
      pairQty: Number(stored?.pairQty) || 1,
      pairType: opts.initialStripType || stored?.pairType || elec.stripType || 'mono',
      digitalRemote: stored?.digitalRemote || 'c6',
      digitalLenM: stored?.digitalLenM || '5',
      customPln: Number(stored?.customPln) || 50,
      lakierTier: 'ip54',
      lakierLenM: stored?.lakierLenM || '5',
      lakierQty: Number(stored?.lakierQty) || 1,
      koszMode: stored?.koszMode || 'sleeveSealed',
      koszWidth: stored?.koszWidth || '8',
      koszLenM: stored?.koszLenM || '5',
      koszQty: Number(stored?.koszQty) || 1,
      notes: stored?.notes || '',
      savedMsg: ''
    };

    const persistState = () => {
      savedConfigs[getConfigStorageKey(mode)] = {
        stripType: state.stripType,
        connPattern: state.connPattern,
        wireTierCm: state.wireTierCm,
        profileClass: state.profileClass,
        angle: state.angle,
        wasteOption: state.wasteOption,
        wireExit: state.wireExit,
        stripRows: state.stripRows,
        stripWidth3: state.stripWidth3,
        stripType3: state.stripType3,
        stripModel3: state.stripModel3,
        bundleCut: state.bundleCut,
        bundleSolder: state.bundleSolder,
        accMode: state.accMode,
        dcQty: state.dcQty,
        dcKind: state.dcKind,
        dcWireCm: state.dcWireCm,
        pairQty: state.pairQty,
        pairType: state.pairType,
        digitalRemote: state.digitalRemote,
        digitalLenM: state.digitalLenM,
        customPln: state.customPln,
        lakierLenM: state.lakierLenM,
        lakierQty: state.lakierQty,
        koszMode: state.koszMode,
        koszWidth: state.koszWidth,
        koszLenM: state.koszLenM,
        koszQty: state.koszQty,
        notes: state.notes,
        savedItems: state.savedItems.map((it) => ({ ...it }))
      };
      saveSavedConfigs();
    };

    const lenBounds = mode === 'ciecie' ? [5, 300] : (mode === 'montaz' ? [10, 300] : [5, 1000]);

    function commitDraftToSaved(requireDraft = false) {
      if (!isMultiRowMode) return true;
      const rawLen = String(state.draftLength ?? '').trim();
      if (!rawLen) {
        if (requireDraft) {
          state.draftError = `Wpisz długość od ${lenBounds[0]} do ${lenBounds[1]} cm.`;
          return false;
        }
        state.draftError = '';
        return true;
      }
      if (!isValidNumberRange(rawLen, lenBounds[0], lenBounds[1])) {
        state.draftError = `Podaj poprawną długość od ${lenBounds[0]} do ${lenBounds[1]} cm.`;
        return false;
      }
      const row = buildDraftRow(mode, state);
      if (!row) return false;
      row.id = `sv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      delete row.isDraft;
      state.savedItems.push(row);
      state.draftLength = '';
      state.draftPieces = '1';
      state.draftError = '';
      persistState();
      return true;
    }

    function renderSavedItemsHtml() {
      if (!isMultiRowMode || !state.savedItems.length) return '';
      const snap = getCurrentModelSnap(mode, state);
      const listLabel = mode === 'montaz' ? 'Zapisane oprawy' : 'Zapisane odcinki';
      return `
        <div class="psv2-saved-list" aria-label="${listLabel}">
          <div class="psv2-saved-list__head">
            <span class="psv2-saved-list__title">${listLabel} <b>(${state.savedItems.length})</b></span>
            <button type="button" class="psv2-saved-list__clear" data-saved-clear>Wyczyść listę</button>
          </div>
          <div class="psv2-saved-list__rows">
            ${state.savedItems.map((item, idx) => {
              const pInfo = priceSingleRow(mode, item);
              const specLine = formatSavedRowText(mode, item);
              const subModel = item.modelLabel || snap.short;
              const extraModel3 = mode === 'montaz' && Number(item.stripRows) === 3 && item.stripModel3
                ? ` · ${item.stripModel3}`
                : '';
              return `
                <div class="psv2-saved-chip${item.inCart ? ' is-in-cart' : ''}${pInfo.isQuote ? ' is-quote' : ''}" data-saved-idx="${idx}">
                  <div class="psv2-saved-chip__main">
                    <strong class="psv2-saved-chip__spec">${esc(specLine)}</strong>
                    <div class="psv2-saved-chip__meta">
                      ${subModel ? `<span class="psv2-saved-chip__model">${esc(subModel)}${esc(extraModel3)}</span>` : ''}
                      ${item.inCart ? '<span class="psv2-saved-chip__ok">✓ w koszyku</span>' : ''}
                      ${pInfo.isQuote ? '<span class="psv2-saved-chip__qtag">wycena indyw.</span>' : ''}
                    </div>
                  </div>
                  <div class="psv2-saved-chip__ctrl">
                    <div class="psv2-saved-step" aria-label="Liczba sztuk">
                      <button type="button" data-saved-step="${idx}" data-delta="-1" aria-label="Zmniejsz ilość">−</button>
                      <span>${item.pieces} szt.</span>
                      <button type="button" data-saved-step="${idx}" data-delta="1" aria-label="Zwiększ ilość">+</button>
                    </div>
                    <strong class="psv2-saved-chip__price">${pInfo.isQuote ? 'wycena' : pln(pInfo.cost)}</strong>
                    <button type="button" class="psv2-saved-chip__rm" data-saved-rm="${idx}" aria-label="Usuń zapisany wpis" title="Usuń">×</button>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>`;
    }

    const titleMap = {
      lutowanie: 'Lutowanie taśmy LED',
      lakierowanie: 'Lakierowanie IP54',
      koszulka: 'Koszulka silikonowa IP67',
      ciecie: 'Docinanie profilu z kloszem',
      montaz: 'Montaż gotowej oprawy',
      akcesoria: 'Wtyk DC i parowanie zestawu'
    };

    const helpMap = {
      lutowanie: [
        'Lutowanie taśmy LED',
        'Przewód 15 cm i test świecenia w cenie. Kliknij „+ Odcinek”, aby zapamiętać kilka różnych długości i sposobów łączenia.'
      ],
      lakierowanie: [
        'Lakierowanie IP54',
        'Cienka powłoka ochronna na PCB chroni przed wilgocią i kurzem bez poszerzania taśmy — mieści się w wąskich profilach i nie ogranicza chłodzenia.'
      ],
      koszulka: [
        'Koszulka silikonowa IP67',
        'Wciągnięcie taśmy w koszulkę silikonową PRO i hermetyczne zamknięcie obu końców zaślepkami z silikonem (20 zł za gotowy odcinek).'
      ],
      ciecie: [
        'Docinanie profilu z kloszem',
        'Profile ≤ 30 mm: 9 zł (90°) / 15 zł (45°). Profile > 30 mm: 19 zł (90°) / 29 zł (45°). Każdy dodany odcinek zapamiętuje model, długość, kąt i decyzję o odpadzie.'
      ],
      montaz: [
        'Montaż gotowej oprawy',
        '1 taśma: 25 zł/mb · 2 taśmy: 50 zł/mb (min. 25 zł, realizacja +2–4 dni rob.). Wklejenie 3 taśm LED wyceniamy indywidualnie po szerokości i rodzaju taśm.'
      ],
      akcesoria: [
        'Wtyk DC, parowanie i wycena',
        'Wybierz jedną usługę: przylutowanie wtyku/gniazda DC (9 zł), parowanie sterownika z pilotem i zasilaczem (29 zł) albo wycenę indywidualną (1 zł/szt.).'
      ]
    };

    function render() {
      const est = calcEstimate(mode, state);
      const pendingEst = isMultiRowMode ? calcEstimate(mode, state, { onlyPending: true }) : est;
      const rate = DATA.solderRates[state.stripType] || DATA.solderRates.mono;
      const isMulti = state.stripType === 'rgb' || state.stripType === 'rgbw';
      const [helpT, helpP] = mode === 'akcesoria' && state.accMode === 'pair' && state.pairType === 'digital'
        ? [
            'Parowanie DIGITAL (SPI)',
            'Na sterowniku MiBoxer SPIR3 ustawiamy tryb wyjścia (MONO/RGB/RGBW), parujemy pilota C6 lub panel B6, kalibrujemy kolejność kolorów, liczbę pikseli oraz efekt ON/OFF.'
          ]
        : (helpMap[mode] || helpMap.lutowanie);

      let bodyFields = '';

      if (mode === 'lutowanie') {
        const patterns = [
          { id: 'single', label: '1 koniec', sub: `${rate.price} zł` },
          { id: 'double', label: 'Oba końce', sub: `${rate.price * 2} zł` },
          { id: 'bridge', label: 'Mostek', sub: `${rate.price * 2} zł` },
          { id: 'direct', label: 'Na styk', sub: `${rate.price} zł` }
        ];
        bodyFields = `
          ${!isStripProduct ? `
          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Rodzaj taśmy</span>
            <div class="psv2-pill-grid is-4-tight">
              ${Object.values(DATA.solderRates).map((r) => `
                <button type="button" class="psv2-choice-pill${state.stripType === r.id ? ' is-active' : ''}" data-ps-set="stripType" data-ps-val="${r.id}">
                  <strong>${r.id.toUpperCase()}</strong><small>${r.price} zł</small>
                </button>`).join('')}
            </div>
          </div>` : ''}

          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Połączenie</span>
            <div class="psv2-pill-grid is-4">
              ${patterns.map((p) => `
                <button type="button" class="psv2-choice-pill${state.connPattern === p.id ? ' is-active' : ''}" data-ps-set="connPattern" data-ps-val="${p.id}">
                  <strong>${p.label}</strong><small>${p.sub}</small>
                </button>`).join('')}
            </div>
          </div>

          ${state.connPattern !== 'direct' ? `
          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Przewód</span>
            <div class="psv2-pill-grid is-5">
              ${DATA.wireTiers.map((t) => {
                const add = isMulti ? t.rgbPrice : t.basePrice;
                const sub = add === 0 ? 'w cenie' : `+${String(add).replace('.', ',')} zł`;
                return `
                  <button type="button" class="psv2-choice-pill${Number(state.wireTierCm) === t.cm ? ' is-active' : ''}" data-ps-set="wireTierCm" data-ps-val="${t.cm}">
                    <strong>${t.cm} cm</strong><small>${sub}</small>
                  </button>`;
              }).join('')}
            </div>
          </div>` : ''}

          <div class="psv2-form-grid">
            <div class="psv2-seg-row is-first">
              <div class="psv2-field">
                <label>Długość odcinka (cm)</label>
                <input type="number" min="5" max="1000" step="1" inputmode="numeric" data-ps-draft="length" value="${esc(state.draftLength)}" placeholder="${state.savedItems.length ? 'np. 220' : '150'}"${state.draftError ? ' aria-invalid="true"' : ''}>
              </div>
              <div class="psv2-field">
                <label>Szt.</label>
                <input type="number" min="1" max="99" step="1" inputmode="numeric" data-ps-draft="pieces" value="${esc(state.draftPieces)}">
              </div>
              <button type="button" class="psv2-add-seg-btn" data-seg-add>+ Odcinek</button>
            </div>
            ${state.draftError ? `<p class="psv2-field-err" role="status" aria-live="polite">${esc(state.draftError)}</p>` : ''}
          </div>
          ${renderSavedItemsHtml()}
          ${Number(state.draftLength) > 500 && state.connPattern === 'single' ? `
            <div class="psv2-inline-checks"><span class="psv2-smart-tip">Powyżej 5 m zalecane zasilanie z obu końców — <button type="button" data-ps-set="connPattern" data-ps-val="double">przełącz</button></span></div>` : ''}
          <div class="psv2-field" style="margin-top:6px;">
            <input type="text" data-ps-f="notes" value="${esc(state.notes)}" placeholder="Uwagi (opcjonalnie, np. przewód z lewej)">
          </div>
        `;
      } else if (mode === 'lakierowanie') {
        bodyFields = `
          <div class="psv2-compact-inputs">
            <div class="psv2-field">
              <label>Długość (m)</label>
              <input type="number" min="0.5" max="100" step="0.5" data-ps-f="lakierLenM" value="${esc(state.lakierLenM)}">
            </div>
            <div class="psv2-field">
              <label>Szt.</label>
              <input type="number" min="1" max="99" step="1" data-ps-f="lakierQty" value="${esc(state.lakierQty)}">
            </div>
            <div class="psv2-field">
              <label>Uwagi</label>
              <input type="text" data-ps-f="notes" value="${esc(state.notes)}" placeholder="np. pod szafki w kuchni, po lutowaniu">
            </div>
          </div>
        `;
      } else if (mode === 'koszulka') {
        bodyFields = `
          <div class="psv2-ctrl-block">
            <div class="psv2-pill-grid is-2">
              <button type="button" class="psv2-choice-pill${state.koszMode !== 'sleeveOnly' ? ' is-active' : ''}" data-ps-set="koszMode" data-ps-val="sleeveSealed">
                <strong>Gotowy odcinek IP67</strong><small>20 zł / szt. · z zaślepkami</small>
              </button>
              <button type="button" class="psv2-choice-pill${state.koszMode === 'sleeveOnly' ? ' is-active' : ''}" data-ps-set="koszMode" data-ps-val="sleeveOnly">
                <strong>Sama koszulka (wciągnięcie)</strong><small>wycena indywidualna</small>
              </button>
            </div>
          </div>

          ${!isStripProduct ? `
          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Szerokość taśmy</span>
            <div class="psv2-pill-grid is-3-tight">
              ${['8', '10', '12'].map((w) => `
                <button type="button" class="psv2-choice-pill${String(state.koszWidth) === w ? ' is-active' : ''}" data-ps-set="koszWidth" data-ps-val="${w}">
                  <strong>${w} mm</strong><small>${w === '8' ? 'MONO / CCT' : w === '10' ? 'RGB / COB' : 'RGBW'}</small>
                </button>`).join('')}
            </div>
          </div>` : ''}

          <div class="psv2-compact-inputs">
            <div class="psv2-field">
              <label>Długość (m)</label>
              <input type="number" min="0.5" max="50" step="0.5" data-ps-f="koszLenM" value="${esc(state.koszLenM)}">
            </div>
            <div class="psv2-field">
              <label>Szt.</label>
              <input type="number" min="1" max="99" step="1" data-ps-f="koszQty" value="${esc(state.koszQty)}">
            </div>
            <div class="psv2-field">
              <label>Uwagi</label>
              <input type="text" data-ps-f="notes" value="${esc(state.notes)}" placeholder="np. wyjście przewodu z lewej">
            </div>
          </div>
        `;
      } else if (mode === 'ciecie') {
        bodyFields = `
          ${!isProfileProduct ? `
          <div class="psv2-ctrl-row-2">
            <div class="psv2-ctrl-block">
              <span class="psv2-ctrl-lbl">Profil</span>
              <div class="psv2-pill-grid is-2">
                <button type="button" class="psv2-choice-pill${state.profileClass === 'std' ? ' is-active' : ''}" data-ps-set="profileClass" data-ps-val="std">
                  <strong>Standard ≤ 30 mm</strong><small>9 zł / 15 zł</small>
                </button>
                <button type="button" class="psv2-choice-pill${state.profileClass === 'arch' ? ' is-active' : ''}" data-ps-set="profileClass" data-ps-val="arch">
                  <strong>Szeroki &gt; 30 mm</strong><small>19 zł / 29 zł</small>
                </button>
              </div>
            </div>
            <div class="psv2-ctrl-block">
              <span class="psv2-ctrl-lbl">Kąt cięcia z kloszem</span>
              <div class="psv2-pill-grid is-2">
                <button type="button" class="psv2-choice-pill${state.angle === '90' ? ' is-active' : ''}" data-ps-set="angle" data-ps-val="90">
                  <strong>Proste 90°</strong><small>${state.profileClass === 'arch' ? '19 zł' : '9 zł'}</small>
                </button>
                <button type="button" class="psv2-choice-pill${state.angle === '45' ? ' is-active' : ''}" data-ps-set="angle" data-ps-val="45">
                  <strong>Narożnik 45°</strong><small>${state.profileClass === 'arch' ? '29 zł' : '15 zł'}</small>
                </button>
              </div>
            </div>
          </div>` : `
          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Kąt cięcia z kloszem</span>
            <div class="psv2-pill-grid is-2">
              <button type="button" class="psv2-choice-pill${state.angle === '90' ? ' is-active' : ''}" data-ps-set="angle" data-ps-val="90">
                <strong>Proste 90°</strong><small>19 zł</small>
              </button>
              <button type="button" class="psv2-choice-pill${state.angle === '45' ? ' is-active' : ''}" data-ps-set="angle" data-ps-val="45">
                <strong>Narożnik 45°</strong><small>29 zł</small>
              </button>
            </div>
          </div>`}

          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Odpady po cięciu</span>
            <div class="psv2-pill-grid is-2">
              <button type="button" class="psv2-choice-pill${state.wasteOption !== 'tak' ? ' is-active' : ''}" data-ps-set="wasteOption" data-ps-val="nie">
                <strong>Zostaw u nas</strong><small>tańsza wysyłka</small>
              </button>
              <button type="button" class="psv2-choice-pill${state.wasteOption === 'tak' ? ' is-active' : ''}" data-ps-set="wasteOption" data-ps-val="tak">
                <strong>Odeślij w paczce</strong><small>razem z zamówieniem</small>
              </button>
            </div>
          </div>

          <div class="psv2-form-grid">
            <div class="psv2-seg-row is-first">
              <div class="psv2-field">
                <label>Długość (cm)</label>
                <input type="number" min="5" max="300" step="1" inputmode="numeric" data-ps-draft="length" value="${esc(state.draftLength)}" placeholder="${state.savedItems.length ? 'np. 85' : '142'}"${state.draftError ? ' aria-invalid="true"' : ''}>
              </div>
              <div class="psv2-field">
                <label>Szt.</label>
                <input type="number" min="1" max="99" step="1" inputmode="numeric" data-ps-draft="pieces" value="${esc(state.draftPieces)}">
              </div>
              <button type="button" class="psv2-add-seg-btn" data-seg-add>+ Odcinek</button>
            </div>
            ${state.draftError ? `<p class="psv2-field-err" role="status" aria-live="polite">${esc(state.draftError)}</p>` : ''}
          </div>
          ${renderSavedItemsHtml()}

          <div class="psv2-field" style="margin-top:6px;">
            <input type="text" data-ps-f="notes" value="${esc(state.notes)}" placeholder="Uwagi (opcjonalnie)">
          </div>
        `;
      } else if (mode === 'montaz') {
        const exits = [
          { id: 'lewa', label: 'Lewa' },
          { id: 'prawa', label: 'Prawa' },
          { id: 'spod', label: 'Od spodu' },
          { id: 'dwustronne', label: 'Oba końce' }
        ];
        const rowsN = [1, 2, 3].includes(Number(state.stripRows)) ? Number(state.stripRows) : 1;
        const isThree = rowsN === 3;
        const cutPrice = state.profileClass === 'arch' || rowsN >= 2 ? 19 : 9;
        const solderUnit = rate.price * (rowsN === 2 ? 2 : 1);
        const widths3 = ['4 mm', '5 mm', '8 mm', '10 mm', '12 mm', 'Mieszane'];
        const types3 = ['MONO', 'CCT', 'RGB', 'RGBW', 'Mieszane'];

        bodyFields = `
          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Liczba taśm LED w profilu</span>
            <div class="psv2-pill-grid is-3-tight">
              <button type="button" class="psv2-choice-pill${rowsN === 1 ? ' is-active' : ''}" data-ps-set="stripRows" data-ps-val="1">
                <strong>1 taśma</strong><small>25 zł / mb</small>
              </button>
              <button type="button" class="psv2-choice-pill${rowsN === 2 ? ' is-active' : ''}" data-ps-set="stripRows" data-ps-val="2">
                <strong>2 taśmy</strong><small>50 zł / mb</small>
              </button>
              <button type="button" class="psv2-choice-pill${isThree ? ' is-active is-quote-pill' : ''}" data-ps-set="stripRows" data-ps-val="3">
                <strong>3 taśmy LED</strong><small>wycena indyw.</small>
              </button>
            </div>
          </div>

          ${isThree ? `
          <div class="psv2-mount-3quote">
            <div class="psv2-mount-3quote__head">
              <strong>Wklejenie 3 taśm LED — wycena indywidualna</strong>
              <span>Dobieramy profil pod szerokość taśm i odprowadzanie ciepła.</span>
            </div>
            <div class="psv2-ctrl-block">
              <span class="psv2-ctrl-lbl">Szerokość taśm</span>
              <div class="psv2-pill-grid is-6-compact">
                ${widths3.map((w) => `
                  <button type="button" class="psv2-choice-pill${state.stripWidth3 === w ? ' is-active' : ''}" data-ps-set="stripWidth3" data-ps-val="${esc(w)}">
                    <strong>${esc(w)}</strong>
                  </button>`).join('')}
              </div>
            </div>
            <div class="psv2-ctrl-block">
              <span class="psv2-ctrl-lbl">Rodzaj taśm</span>
              <div class="psv2-pill-grid is-5">
                ${types3.map((t) => `
                  <button type="button" class="psv2-choice-pill${state.stripType3 === t ? ' is-active' : ''}" data-ps-set="stripType3" data-ps-val="${esc(t)}">
                    <strong>${esc(t)}</strong>
                  </button>`).join('')}
              </div>
            </div>
            <div class="psv2-field">
              <label>Model taśmy / moc / profil</label>
              <input type="text" data-ps-f="stripModel3" value="${esc(state.stripModel3)}" placeholder="np. 3× DELUX 10W/m 24V, profil RAM-TEK-50">
            </div>
          </div>` : ''}

          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Wyjście przewodu</span>
            <div class="psv2-pill-grid is-4-tight">
              ${exits.map((ex) => `
                <button type="button" class="psv2-choice-pill${state.wireExit === ex.id ? ' is-active' : ''}" data-ps-set="wireExit" data-ps-val="${ex.id}">
                  <strong>${ex.label}</strong>
                </button>`).join('')}
            </div>
          </div>

          <div class="psv2-ctrl-block">
            <span class="psv2-ctrl-lbl">Opcje dodatkowe</span>
            <div class="psv2-pill-grid is-3-tight">
              <button type="button" class="psv2-choice-pill is-toggle${state.bundleCut ? ' is-active' : ''}" data-ps-toggle="bundleCut">
                <strong>+ Cięcie 90°</strong><small>${isThree ? 'do wyceny' : `+${cutPrice} zł`}</small>
              </button>
              <button type="button" class="psv2-choice-pill is-toggle${state.bundleSolder ? ' is-active' : ''}" data-ps-toggle="bundleSolder">
                <strong>+ Lutowanie</strong><small>${isThree ? 'do wyceny' : `+${solderUnit} zł`}</small>
              </button>
              <button type="button" class="psv2-choice-pill is-toggle${state.wasteOption === 'tak' ? ' is-active' : ''}" data-ps-set="wasteOption" data-ps-val="${state.wasteOption === 'tak' ? 'nie' : 'tak'}">
                <strong>Odpady</strong><small>${state.wasteOption === 'tak' ? 'odeślij' : 'zostaw'}</small>
              </button>
            </div>
          </div>

          <div class="psv2-form-grid">
            <div class="psv2-seg-row is-first">
              <div class="psv2-field">
                <label>Długość oprawy (cm)</label>
                <input type="number" min="10" max="300" step="1" inputmode="numeric" data-ps-draft="length" value="${esc(state.draftLength)}" placeholder="${state.savedItems.length ? 'np. 180' : '142'}"${state.draftError ? ' aria-invalid="true"' : ''}>
              </div>
              <div class="psv2-field">
                <label>Szt.</label>
                <input type="number" min="1" max="99" step="1" inputmode="numeric" data-ps-draft="pieces" value="${esc(state.draftPieces)}">
              </div>
              <button type="button" class="psv2-add-seg-btn" data-seg-add>+ Oprawa</button>
            </div>
            ${state.draftError ? `<p class="psv2-field-err" role="status" aria-live="polite">${esc(state.draftError)}</p>` : ''}
          </div>
          ${renderSavedItemsHtml()}

          <div class="psv2-field" style="margin-top:6px;">
            <input type="text" data-ps-f="notes" value="${esc(state.notes)}" placeholder="Uwagi (opcjonalnie)">
          </div>
        `;
      } else {
        // mode === 'akcesoria' — crisp pill-only single-task selector (no step numbers, no repeated headers)
        const accMode = state.accMode || 'dc';
        const isDigital = accMode === 'pair' && state.pairType === 'digital';
        const wireChoices = [
          { cm: 8,  sub: 'krótki' },
          { cm: 15, sub: 'standard' },
          { cm: 30, sub: 'dłuższy' },
          { cm: 50, sub: '+4 zł' }
        ];
        const pairTypes = [
          { id: 'mono',    label: 'MONO',    sub: '2 żyły' },
          { id: 'cct',     label: 'CCT',     sub: '3 żyły' },
          { id: 'rgb',     label: 'RGB',     sub: '4 żyły' },
          { id: 'rgbw',    label: 'RGBW',    sub: '5 żył' },
          { id: 'digital', label: 'DIGITAL', sub: 'SPI' }
        ];
        bodyFields = `
          <div class="psv2-ctrl-block">
            <div class="psv2-pill-grid is-3-tight">
              <button type="button" class="psv2-choice-pill${accMode === 'dc' ? ' is-active' : ''}" data-ps-set="accMode" data-ps-val="dc">
                <strong>Wtyk / gniazdo DC</strong><small>9 zł</small>
              </button>
              <button type="button" class="psv2-choice-pill${accMode === 'pair' ? ' is-active' : ''}" data-ps-set="accMode" data-ps-val="pair">
                <strong>Parowanie + zasilacz</strong><small>29 zł</small>
              </button>
              <button type="button" class="psv2-choice-pill${accMode === 'custom' ? ' is-active' : ''}" data-ps-set="accMode" data-ps-val="custom">
                <strong>Wycena indywidualna</strong><small>1 zł / szt.</small>
              </button>
            </div>
          </div>

          ${accMode === 'dc' ? `
          <div class="psv2-acc-wire-row">
            <div class="psv2-acc-wire-kind">
              <div class="psv2-pill-grid is-2">
                <button type="button" class="psv2-choice-pill${state.dcKind !== 'gniazdo' ? ' is-active' : ''}" data-ps-set="dcKind" data-ps-val="wtyk">
                  <strong>Wtyk</strong><small>męski</small>
                </button>
                <button type="button" class="psv2-choice-pill${state.dcKind === 'gniazdo' ? ' is-active' : ''}" data-ps-set="dcKind" data-ps-val="gniazdo">
                  <strong>Gniazdo</strong><small>żeńskie</small>
                </button>
              </div>
            </div>
            <div class="psv2-acc-wire-len">
              <div class="psv2-pill-grid is-4-tight">
                ${wireChoices.map((w) => `
                  <button type="button" class="psv2-choice-pill${Number(state.dcWireCm) === w.cm ? ' is-active' : ''}" data-ps-set="dcWireCm" data-ps-val="${w.cm}">
                    <strong>${w.cm} cm</strong><small>${w.sub}</small>
                  </button>`).join('')}
              </div>
            </div>
          </div>` : ''}

          ${accMode === 'pair' ? `
          <div class="psv2-ctrl-block">
            <div class="psv2-pill-grid is-5">
              ${pairTypes.map((pt) => `
                <button type="button" class="psv2-choice-pill${state.pairType === pt.id ? ' is-active' : ''}" data-ps-set="pairType" data-ps-val="${pt.id}">
                  <strong>${pt.label}</strong><small>${pt.sub}</small>
                </button>`).join('')}
            </div>
            ${isDigital ? `
            <div class="psv2-pill-grid is-2" style="margin-top:6px;">
              <button type="button" class="psv2-choice-pill${state.digitalRemote === 'c6' ? ' is-active' : ''}" data-ps-set="digitalRemote" data-ps-val="c6">
                <strong>Pilot SPI C6</strong><small>Ręczny · 20 trybów</small>
              </button>
              <button type="button" class="psv2-choice-pill${state.digitalRemote === 'b6' ? ' is-active' : ''}" data-ps-set="digitalRemote" data-ps-val="b6">
                <strong>Panel ścienny SPI B6</strong><small>Dotykowy · sceny S1–S3</small>
              </button>
            </div>` : ''}
            <div class="psv2-pill-grid is-4-tight" style="margin-top:6px;">
              ${wireChoices.map((w) => `
                <button type="button" class="psv2-choice-pill${Number(state.dcWireCm) === w.cm ? ' is-active' : ''}" data-ps-set="dcWireCm" data-ps-val="${w.cm}">
                  <strong>${w.cm} cm</strong><small>${w.cm === 50 ? 'długi' : w.sub}</small>
                </button>`).join('')}
            </div>
          </div>` : ''}

          <div class="psv2-acc-inputs">
            ${accMode === 'dc' ? `
            <div class="psv2-field psv2-field--qty">
              <label>Szt.</label>
              <input type="number" min="1" max="99" step="1" data-ps-f="dcQty" value="${esc(state.dcQty)}">
            </div>` : ''}
            ${accMode === 'pair' ? `
            <div class="psv2-field psv2-field--qty">
              <label>Kpl.</label>
              <input type="number" min="1" max="99" step="1" data-ps-f="pairQty" value="${esc(state.pairQty)}">
            </div>` : ''}
            ${isDigital ? `
            <div class="psv2-field psv2-field--qty">
              <label>Odcinek (m)</label>
              <input type="number" min="1" max="30" step="0.5" data-ps-f="digitalLenM" value="${esc(state.digitalLenM)}">
            </div>` : ''}
            ${accMode === 'custom' ? `
            <div class="psv2-field psv2-field--qty">
              <label>Kwota (zł)</label>
              <input type="number" min="1" max="9999" step="1" data-ps-f="customPln" value="${esc(state.customPln)}">
            </div>` : ''}
            <div class="psv2-field psv2-field--grow">
              <label>Uwagi</label>
              <input type="text" data-ps-f="notes" value="${esc(state.notes)}" placeholder="${isDigital ? 'np. tryb RGB/RGBW, płynne zapalanie 2 s' : 'np. strefa 1 blat, nr wyceny'}">
            </div>
          </div>
        `;
      }

      const showStageHere = showBlueprint;
      const liveSummary = getLiveStageSummary(mode, state, elec);
      const shortLead = (est.leadTime || '+1–2 dni robocze').replace(' robocze', ' dni rob.').replace(' dni dni rob.', ' dni rob.');
      const hasPartialNew = isMultiRowMode && state.savedItems.some((x) => x.inCart) && pendingEst.cartLineItems.length > 0 && pendingEst.cost < est.cost;
      const addBtnLabel = hasPartialNew ? `Dodaj nowe (+${pln(pendingEst.cost)})` : 'Dodaj do koszyka';

      container.innerHTML = `
        ${showHead ? `
        <div class="psv2-ip-head">
          <div class="psv2-ip-head__title">
            <h3>${titleMap[mode]}</h3>
            ${renderHelpPopover(helpT, helpP, liveSummary)}
          </div>
          ${showCloseBtn ? '<button type="button" class="psv2-dd-close" data-ps-close-panel aria-label="Zamknij">×</button>' : ''}
        </div>` : ''}
        <div class="psv2-ip-body${!showHead ? ' is-headless' : ''}">
          ${!showHead ? `
          <div class="psv2-stage-tools">
            ${renderHelpPopover(helpT, helpP, liveSummary)}
            ${showCloseBtn ? '<button type="button" class="psv2-dd-close" data-ps-close-panel aria-label="Zamknij">×</button>' : ''}
          </div>` : ''}
          ${showStageHere ? renderTechnicalDiagram(mode, state, elec) : ''}
          ${bodyFields}

          <div class="psv2-ip-foot">
            <div class="psv2-ip-cost">
              <div class="psv2-cost-line">
                <strong class="psv2-cost-bar__val">${esc(est.label)}</strong>
                <span class="psv2-cost-net">${esc(est.isQuoteOnly || est.hasQuoteRows ? est.netLabel : `${est.netLabel} netto`)}</span>
              </div>
              <div class="psv2-cost-bar__sub">
                <span class="psv2-cost-chip">${esc(shortLead)}</span>
                <span class="psv2-cost-sep" aria-hidden="true">·</span>
                <span>przedpłata</span>
              </div>
            </div>
            <div class="psv2-ip-actions">
              ${est.isQuoteOnly ? `
                <button type="button" class="psv2-btn-primary" data-ps-save-note>${ICONS.note}<span>Zapisz do wyceny</span></button>
              ` : `
                <button type="button" class="psv2-btn-outline" data-ps-save-note title="Zapisz samą specyfikację bez dodawania do koszyka">${ICONS.note}<span>Zapisz opis</span></button>
                <button type="button" class="psv2-btn-primary" data-ps-add-service${!est.cartLineItems.length ? ' disabled' : ''}>${ICONS.cart}<span>${esc(addBtnLabel)}</span></button>
              `}
            </div>
          </div>
          ${state.savedMsg ? `
            <div class="psv2-saved-inline">
              <span>✓ ${esc(state.savedMsg)}</span>
              <div style="display:flex;gap:6px;">
                <button type="button" data-ps-act="open-cart">Koszyk (${cart.reduce((s, x) => s + x.qty, 0)})</button>
              </div>
            </div>` : ''}
        </div>`;

      container.onclick = (e) => {
        if (e.target.closest('[data-ps-close-panel]')) {
          if (onClose) onClose();
          return;
        }
        const setBtn = e.target.closest('[data-ps-set]');
        if (setBtn) {
          const k = setBtn.dataset.psSet;
          const raw = setBtn.dataset.psVal;
          state[k] = (k === 'wireTierCm' || k === 'stripRows' || k === 'dcWireCm') ? Number(raw) : raw;
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        const accTog = e.target.closest('[data-ps-acc-toggle]');
        if (accTog) {
          const which = accTog.dataset.psAccToggle;
          if (which === 'dc') state.dcQty = Number(state.dcQty) > 0 ? 0 : 1;
          if (which === 'pair') state.pairQty = Number(state.pairQty) > 0 ? 0 : 1;
          if (which === 'custom') state.customPln = Number(state.customPln) > 0 ? 0 : 50;
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        const togBtn = e.target.closest('[data-ps-toggle]');
        if (togBtn) {
          const k = togBtn.dataset.psToggle;
          state[k] = !state[k];
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        const stepField = e.target.closest('[data-ps-step-field]');
        if (stepField) {
          const k = stepField.dataset.psStepField;
          const delta = Number(stepField.dataset.psDelta) || 0;
          state[k] = Math.max(0, Math.min(99, (Number(state[k]) || 0) + delta));
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        if (e.target.closest('[data-seg-add]')) {
          const ok = commitDraftToSaved(true);
          state.savedMsg = ok ? '' : state.savedMsg;
          render();
          const lenInp = $('[data-ps-draft="length"]', container);
          if (lenInp) lenInp.focus({ preventScroll: true });
          return;
        }
        const savedStep = e.target.closest('[data-saved-step]');
        if (savedStep) {
          const idx = Number(savedStep.dataset.savedStep);
          const delta = Number(savedStep.dataset.delta) || 0;
          if (state.savedItems[idx]) {
            const nextPcs = Math.max(1, Math.min(99, (Number(state.savedItems[idx].pieces) || 1) + delta));
            if (nextPcs !== state.savedItems[idx].pieces) {
              state.savedItems[idx].pieces = nextPcs;
              state.savedItems[idx].inCart = false;
              state.savedMsg = '';
              persistState();
              render();
            }
          }
          return;
        }
        const savedRm = e.target.closest('[data-saved-rm]');
        if (savedRm) {
          const idx = Number(savedRm.dataset.savedRm);
          state.savedItems.splice(idx, 1);
          if (!state.savedItems.length && !state.draftLength) {
            state.draftLength = mode === 'ciecie' ? '142' : (mode === 'montaz' ? (isProfileProduct ? '142' : '150') : '150');
          }
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        if (e.target.closest('[data-saved-clear]')) {
          state.savedItems = [];
          state.draftLength = mode === 'ciecie' ? '142' : (mode === 'montaz' ? (isProfileProduct ? '142' : '150') : '150');
          state.draftPieces = '1';
          state.draftError = '';
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        if (e.target.closest('[data-ps-add-service]')) {
          if (isMultiRowMode) {
            const rawLen = String(state.draftLength ?? '').trim();
            if (rawLen && !commitDraftToSaved(true)) {
              render();
              $('[data-ps-draft="length"]', container)?.focus({ preventScroll: true });
              return;
            }
          }
          const pendEst = isMultiRowMode ? calcEstimate(mode, state, { onlyPending: true }) : calcEstimate(mode, state);
          const fullEst = calcEstimate(mode, state);
          const toAdd = pendEst.cartLineItems.length ? pendEst.cartLineItems : fullEst.cartLineItems;
          if (!toAdd.length) {
            state.draftError = `Wpisz długość od ${lenBounds[0]} do ${lenBounds[1]} cm.`;
            render();
            $('[data-ps-draft="length"]', container)?.focus({ preventScroll: true });
            return;
          }
          addCartBatch(toAdd, titleMap[mode]);
          if (isMultiRowMode) {
            state.savedItems.forEach((it) => {
              const pInfo = priceSingleRow(mode, it);
              if (!pInfo.isQuote) {
                it.inCart = true;
                it.cartSkus = pInfo.skus;
              }
            });
          }
          persistState();
          const noteText = buildStructuredNote(mode, state, fullEst, elec);
          const noteObj = { key: `${productCtx?.sku || 'ogolne'}:${mode}`, title: titleMap[mode], estimateLabel: fullEst.label, text: noteText };
          const idx = notes.findIndex((x) => x.key === noteObj.key);
          if (idx >= 0) notes[idx] = noteObj; else notes.push(noteObj);
          saveNotes();
          const addedSum = toAdd.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 0), 0);
          state.savedMsg = `Dodano do koszyka (${pln(addedSum)})${fullEst.hasQuoteRows ? ' + pozycje 3×LED zapisane do wyceny' : ''}`;
          render();
          return;
        }
        if (e.target.closest('[data-ps-save-note]')) {
          if (isMultiRowMode) {
            const rawLen = String(state.draftLength ?? '').trim();
            if (rawLen && !commitDraftToSaved(true)) {
              render();
              $('[data-ps-draft="length"]', container)?.focus({ preventScroll: true });
              return;
            }
          }
          persistState();
          const fullEst = calcEstimate(mode, state);
          const noteText = buildStructuredNote(mode, state, fullEst, elec);
          const noteObj = { key: `${productCtx?.sku || 'ogolne'}:${mode}`, title: titleMap[mode], estimateLabel: fullEst.label, text: noteText };
          const idx = notes.findIndex((x) => x.key === noteObj.key);
          if (idx >= 0) notes[idx] = noteObj; else notes.push(noteObj);
          saveNotes();
          state.savedMsg = fullEst.isQuoteOnly
            ? `Zapisano zapytanie do wyceny (${fullEst.netLabel})`
            : `Zapisano opis w uwagach (${fullEst.label})`;
          render();
          showToast(`<strong>Zapisano w uwagach:</strong> ${esc(titleMap[mode])} (${esc(fullEst.label)})`);
        }
      };

      container.oninput = (e) => {
        const inp = e.target;
        if ('psWasteCheck' in inp.dataset) {
          state.wasteOption = inp.checked ? 'tak' : 'nie';
          state.savedMsg = '';
          persistState();
          updateEstimateOnly();
          return;
        }
        if ('psRowsCheck' in inp.dataset) {
          state.stripRows = inp.checked ? 2 : 1;
          state.savedMsg = '';
          persistState();
          render();
          return;
        }
        if (inp.dataset.psDraft) {
          const dk = inp.dataset.psDraft;
          const prevOver500 = Number(state.draftLength) > 500;
          if (dk === 'length') {
            state.draftLength = inp.value;
            const raw = String(inp.value || '').trim();
            if (!raw || isValidNumberRange(raw, lenBounds[0], lenBounds[1])) {
              state.draftError = '';
              inp.removeAttribute('aria-invalid');
              const errEl = $('.psv2-field-err', container);
              if (errEl) errEl.remove();
            }
          } else if (dk === 'pieces') {
            state.draftPieces = inp.value;
          }
          state.savedMsg = '';
          if (mode === 'lutowanie' && dk === 'length' && (Number(state.draftLength) > 500) !== prevOver500) {
            render();
            const again = $('[data-ps-draft="length"]', container);
            if (again) { again.focus({ preventScroll: true }); again.selectionStart = again.selectionEnd = again.value.length; }
            return;
          }
          updateEstimateOnly();
          return;
        }
        if (inp.dataset.psF) {
          const key = inp.dataset.psF;
          state[key] = inp.type === 'checkbox' ? inp.checked : inp.value;
          state.savedMsg = '';
          persistState();
          updateEstimateOnly();
        }
      };
      container.onchange = container.oninput;
      container.onkeydown = (e) => {
        if (e.key === 'Enter' && e.target.closest('[data-ps-draft]')) {
          e.preventDefault();
          commitDraftToSaved(true);
          render();
          $('[data-ps-draft="length"]', container)?.focus({ preventScroll: true });
        }
      };
    }

    function updateEstimateOnly() {
      const est = calcEstimate(mode, state);
      const pendEst = isMultiRowMode ? calcEstimate(mode, state, { onlyPending: true }) : est;
      const valEl = $('.psv2-cost-bar__val', container);
      const netEl = $('.psv2-cost-net', container);
      const chipEl = $('.psv2-cost-chip', container);
      const addBtn = $('[data-ps-add-service]', container);
      const shortLead = (est.leadTime || '+1–2 dni robocze').replace(' robocze', ' dni rob.').replace(' dni dni rob.', ' dni rob.');
      if (valEl) valEl.textContent = est.label;
      if (netEl) netEl.textContent = est.isQuoteOnly || est.hasQuoteRows ? est.netLabel : `${est.netLabel} netto`;
      if (chipEl) chipEl.textContent = shortLead;
      if (addBtn) {
        addBtn.disabled = !est.cartLineItems.length;
        const hasPartialNew = isMultiRowMode && state.savedItems.some((x) => x.inCart) && pendEst.cartLineItems.length > 0 && pendEst.cost < est.cost;
        const sp = addBtn.querySelector('span');
        if (sp) sp.textContent = hasPartialNew ? `Dodaj nowe (+${pln(pendEst.cost)})` : 'Dodaj do koszyka';
      }
      if (showBlueprint) {
        const bp = $('[data-ps-bp]', container);
        if (bp) bp.outerHTML = renderTechnicalDiagram(mode, state, elec);
      }
    }

    render();
  }

  /* --------------------------------------------------------------------------
     6. MOUNT PDP SERVICES BLOCK — FLOATING OVERLAY ON PC, NATIVE DIALOG ON MOBILE
     -------------------------------------------------------------------------- */
  function setupProductServices() {
    if (!isProduct) return;

    const tabs = isStripProduct
      ? [
          { mode: 'lutowanie', label: 'Lutowanie', sub: 'od 9 zł', icon: 'solder' },
          { mode: 'montaz', label: 'Montaż', sub: '25 zł / mb', icon: 'profile' },
          { mode: 'akcesoria', label: 'Wtyk i pilot', sub: '9 / 29 zł', icon: 'plug' },
          { mode: 'lakierowanie', label: 'Lakier IP54', sub: 'wycena', icon: 'shield' },
          { mode: 'koszulka', label: 'Koszulka IP67', sub: '20 zł / odc.', icon: 'tube' }
        ]
      : [
          { mode: 'ciecie', label: 'Docinanie 90° / 45°', sub: '19 zł / 29 zł', icon: 'cut' },
          { mode: 'montaz', label: 'Montaż w profilu', sub: '25 zł / mb', icon: 'profile' },
          { mode: 'akcesoria', label: 'Wtyk i pilot', sub: '9 / 29 zł', icon: 'plug' }
        ];

    const targets = $$('#main .grid__col').filter((col) =>
      $(':scope > [data-module-name="product_prices"]', col) && $(':scope > [data-module-name="product_actions"]', col)
    );

    targets.forEach((col) => {
      if ($('.psv2-pdp-box', col)) return;
      const box = document.createElement('section');
      box.className = 'psv2-pdp-box';
      box.setAttribute('aria-label', 'Usługi przygotowania produktu');
      box.innerHTML = `
        <div class="psv2-pdp-tabs is-cols-${tabs.length}">
          ${tabs.map((t) => `
            <button type="button" class="psv2-pdp-tab" data-pdp-mode="${t.mode}" aria-expanded="false">
              <span class="psv2-pdp-tab__ico">${ICONS[t.icon]}</span>
              <span class="psv2-pdp-tab__txt">
                <strong>${esc(t.label)}</strong>
                <small>${esc(t.sub)}</small>
              </span>
              ${ICONS.chev.replace('psv2-chev', 'psv2-pdp-tab__chev')}
            </button>`).join('')}
        </div>
        <div class="psv2-inline-panel psv2-float-panel" hidden></div>`;

      const keyspecs = $('.prescot-pdp-keyspecs', col);
      if (keyspecs) keyspecs.before(box);
      else col.append(box);

      const panel = $('.psv2-float-panel', box);
      let openMode = null;

      function closeFloatingPanel() {
        openMode = null;
        panel.hidden = true;
        $$('.psv2-pdp-tab', box).forEach((b) => b.setAttribute('aria-expanded', 'false'));
      }

      function toggleMode(raw) {
        const mode = raw === 'przewody' ? 'lutowanie' : raw;
        if (window.innerWidth < 1024) {
          closeFloatingPanel();
          $$('.psv2-pdp-tab', box).forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.pdpMode === mode)));
          openServiceDialog(mode);
          return;
        }
        if (openMode === mode && !panel.hidden) {
          closeFloatingPanel();
          return;
        }
        openMode = mode;
        $$('.psv2-pdp-tab', box).forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.pdpMode === mode)));
        mountServiceForm(panel, mode, {
          showHead: false,
          showMoreBtn: true,
          showCloseBtn: true,
          showBlueprint: true,
          onClose: closeFloatingPanel
        });
        panel.hidden = false;
      }

      $$('.psv2-pdp-tab', box).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleMode(btn.dataset.pdpMode);
        });
      });

      panel.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) closeFloatingPanel();
      });
      document.addEventListener('click', (e) => {
        const path = e.composedPath ? e.composedPath() : [];
        if (!panel.hidden && !box.contains(e.target) && !path.includes(box)) closeFloatingPanel();
      });

      const urlOpenRaw = new URLSearchParams(location.search).get('open');
      const urlOpen = urlOpenRaw === 'przewody' ? 'lutowanie' : urlOpenRaw;
      if (urlOpen && tabs.some((t) => t.mode === urlOpen)) {
        if (box.getBoundingClientRect().width > 0) toggleMode(urlOpen);
      }
      box._openMode = toggleMode;
    });
    updatePdpSavedBadges();
  }

  /* --------------------------------------------------------------------------
     7. MOUNT SEO CALCULATORS, 4-TAB HUB WORKBENCH & SMART WIRE LAB
     -------------------------------------------------------------------------- */
  function setupSeoPageCalculators() {
    $$('[data-psv2-seo-calc]').forEach((slot) => {
      const mode = slot.dataset.psv2SeoCalc;
      mountServiceForm(slot, mode, { showMoreBtn: false, showCloseBtn: false, showBlueprint: true });
    });
  }

  let syncWorkbenchExternal = null;

  function setupHubWorkbench() {
    const wb = $('[data-psv2-hub-workbench]');
    if (!wb) return;
    const modes = [
      { id: 'lutowanie', label: 'Lutowanie', icon: 'solder' },
      { id: 'lakierowanie', label: 'Lakier IP54', icon: 'shield' },
      { id: 'koszulka', label: 'Koszulka IP67', icon: 'tube' },
      { id: 'ciecie', label: 'Docinanie', icon: 'cut' },
      { id: 'montaz', label: 'Montaż', icon: 'profile' },
      { id: 'akcesoria', label: 'Wtyk i pilot', icon: 'plug' }
    ];
    const hashMode = (location.hash || '').replace('#', '').trim();
    let activeMode = modes.some((m) => m.id === hashMode) ? hashMode : 'lutowanie';
    wb.innerHTML = `
      <div class="psv2-wb-tabs" role="tablist" aria-label="Wybierz usługę do wyceny">
        ${modes.map((m) => `
          <button type="button" class="psv2-wb-tab" role="tab" data-wb-mode="${m.id}" aria-selected="${m.id === activeMode}">
            <span class="psv2-wb-tab__ico">${ICONS[m.icon]}</span>
            <span>${m.label}</span>
          </button>`).join('')}
      </div>
      <div class="psv2-wb-slot"></div>`;

    const slot = $('.psv2-wb-slot', wb);
    function switchMode(rawNext, extraOpts = {}) {
      const next = rawNext === 'przewody' ? 'lutowanie' : rawNext;
      activeMode = next;
      $$('.psv2-wb-tab', wb).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.wbMode === next)));
      $$('[data-ps-wb-jump]').forEach((b) => b.classList.toggle('is-active', b.dataset.psWbJump === next));
      mountServiceForm(slot, next, { showMoreBtn: true, showCloseBtn: false, showBlueprint: true, ...extraOpts });
    }
    syncWorkbenchExternal = (next, extraOpts = {}, shouldScroll = true) => {
      switchMode(next, extraOpts);
      if (shouldScroll) wb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    wb.addEventListener('click', (e) => {
      const t = e.target.closest('[data-wb-mode]');
      if (t) switchMode(t.dataset.wbMode);
    });
    $$('[data-ps-wb-jump]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        switchMode(btn.dataset.psWbJump);
        wb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
    switchMode(activeMode);
  }

  /* --------------------------------------------------------------------------
     7B. UNIFIED CONNECTION METHODS + COMPACT THUMBNAIL LINKS (1 VISUAL STYLE)
         - Tabs: Lutowanie | Złączki bezlutowe + MONO / CCT / RGB / RGBW
         - Same PRESCOT top-view drawing language across ALL 4 cards in both tabs
         - Related products shown ONLY as compact thumbnail links (no giant cards)
     -------------------------------------------------------------------------- */
  function setupSystemChain() {
    const host = $('[data-psv2-system-chain]');
    if (!host || !DATA.systemByType) return;

    const st = {
      type: host.dataset.initType || 'mono',
      conn: 'lutowanie',      // 'lutowanie' | 'zlaczki'
      solderMode: 'single',   // 'single' | 'double' | 'bridge' | 'direct'
      clipMode: 'clip-straight'
    };

    const typeKeys = ['mono', 'cct', 'rgb', 'rgbw'];
    const modeNames = {
      single: 'Przewód z 1 strony',
      double: 'Zasilanie dwustronne',
      bridge: 'Mostek przewodowy',
      direct: 'Łączenie na styk'
    };
    const clipCards = [
      { id: 'clip-straight', title: 'Łączenie proste', sub: 'taśma–taśma' },
      { id: 'clip-bridge',   title: 'Mostek na złączce', sub: 'omijanie przerw' },
      { id: 'clip-corner',   title: 'Narożnik 90°', sub: 'złączka kątowa L' },
      { id: 'clip-feed',     title: 'Zasilanie ze złączki', sub: 'taśma–przewód' }
    ];

    function draw() {
      const sys = DATA.systemByType[st.type] || DATA.systemByType.mono;
      const isSolder = st.conn === 'lutowanie';

      const cardsHtml = isSolder
        ? `
          <div class="psv2-conn4-grid" role="radiogroup" aria-label="Sposoby lutowania ${esc(sys.label)}">
            ${sys.solder.modes.map((m) => `
              <button type="button" class="psv2-conn4-card${st.solderMode === m.id ? ' is-active' : ''}" data-sc-mode="${m.id}" role="radio" aria-checked="${st.solderMode === m.id}">
                <span class="psv2-conn4-top">
                  <strong>${esc(modeNames[m.id] || m.label)}</strong>
                  <b>${pln(m.price).replace(',00 ', ' ')}</b>
                </span>
                <span class="psv2-conn4-svg">
                  ${renderPrescotStripTopView(st.type, m.id, { wireCm: 15 })}
                </span>
              </button>`).join('')}
          </div>
          <details class="psv2-more psv2-more--inline">
            <summary>Czytaj więcej</summary>
            <p>${esc(sys.strip.subtitle)} · ${esc(sys.solder.more)}</p>
          </details>`
        : `
          <div class="psv2-conn4-grid" role="radiogroup" aria-label="Złączki bezlutowe ${esc(sys.label)}">
            ${clipCards.map((c) => `
              <button type="button" class="psv2-conn4-card${st.clipMode === c.id ? ' is-active' : ''}" data-sc-clip="${c.id}" role="radio" aria-checked="${st.clipMode === c.id}">
                <span class="psv2-conn4-top">
                  <strong>${esc(c.title)}</strong>
                  <span class="psv2-conn4-sub">${esc(c.sub)}</span>
                </span>
                <span class="psv2-conn4-svg">
                  ${renderPrescotStripTopView(st.type, c.id)}
                </span>
              </button>`).join('')}
          </div>
          <details class="psv2-more psv2-more--inline">
            <summary>Czytaj więcej</summary>
            <p>${esc(sys.connectors.more)} Dostępne dla szerokości 8 mm, 10 mm i 12 mm.</p>
          </details>`;

      // Human-friendly Polish miniature links (zero internal SKU jargon — Kowalski understands in 1 second!)
      const extraByType = {
        mono: [
          { name: 'Mostek', img: '/konfiguracjesklep/assets/cutouts/conn-multi-tpt.webp', href: '/konfiguracjesklep/store/strip-product.html' },
          { name: 'Narożnik', img: '/konfiguracjesklep/assets/cutouts/conn-pcb-mono.webp', href: '/konfiguracjesklep/store/strip-product.html' },
          { name: 'Złącze DC', img: '/konfiguracjesklep/assets/cutouts/conn-dc-lock-15.webp', href: '#kalkulator-uslug', act: 'akcesoria' }
        ],
        cct: [
          { name: 'Przewód 3-żyłowy', img: '/konfiguracjesklep/assets/cutouts/wire-mono.webp', href: '/konfiguracjesklep/store/strip-product.html' },
          { name: 'Złącze IP68', img: '/konfiguracjesklep/assets/cutouts/conn-ip68.webp', href: '/konfiguracjesklep/store/strip-product.html' }
        ],
        rgb: [
          { name: 'Narożnik', img: '/konfiguracjesklep/assets/cutouts/conn-pcb-rgb.webp', href: '/konfiguracjesklep/store/strip-product.html' },
          { name: 'Przewód 4-żyłowy', img: '/konfiguracjesklep/assets/cutouts/wire-rgb.webp', href: '/konfiguracjesklep/store/strip-product.html' }
        ],
        rgbw: [
          { name: 'Narożnik', img: '/konfiguracjesklep/assets/cutouts/conn-pcb-rgbw.webp', href: '/konfiguracjesklep/store/strip-product.html' },
          { name: 'Przewód 5-żyłowy', img: '/konfiguracjesklep/assets/cutouts/wire-rgbw.webp', href: '/konfiguracjesklep/store/strip-product.html' }
        ]
      };
      const thumbLinks = [
        ...(extraByType[st.type] || extraByType.mono),
        { name: 'Rozdzielacz', img: sys.splitter.img, href: '/konfiguracjesklep/store/strip-product.html' },
        { name: 'Sterownik z pilotem', img: sys.control.img, href: '#kalkulator-uslug', act: 'akcesoria' },
        { name: 'Zasilacz', img: sys.control.psuImg, href: '#kalkulator-uslug', act: 'akcesoria' },
        { name: 'Profil', img: '/konfiguracjesklep/assets/cutouts/profile-klus.webp', href: '/konfiguracjesklep/store/profile.html?open=ciecie' }
      ];

      host.innerHTML = `
        <div class="psv2-sc-bar">
          <div class="psv2-sc-seg is-mode" role="tablist" aria-label="Metoda łączenia">
            <button type="button" class="psv2-sc-pill${isSolder ? ' is-active' : ''}" data-sc-conn="lutowanie" role="tab" aria-selected="${isSolder}">
              <strong>Lutowanie</strong><span>od ${pln(sys.solder.price).replace(',00 ', ' ')}</span>
            </button>
            <button type="button" class="psv2-sc-pill${!isSolder ? ' is-active' : ''}" data-sc-conn="zlaczki" role="tab" aria-selected="${!isSolder}">
              <strong>Złączki bezlutowe</strong><span>8 / 10 / 12 mm</span>
            </button>
          </div>

          <div class="psv2-sc-seg" role="tablist" aria-label="Typ taśmy">
            ${typeKeys.map((k) => {
              const it = DATA.systemByType[k];
              return `<button type="button" class="psv2-sc-pill${st.type === k ? ' is-active' : ''}" data-sc-type="${k}" role="tab" aria-selected="${st.type === k}">
                <strong>${esc(it.label)}</strong><span>${esc(it.shortSub)}</span>
              </button>`;
            }).join('')}
          </div>
        </div>

        ${cardsHtml}

        <div class="psv2-mini-links-bar">
          <span class="psv2-mini-links-lbl">Akcesoria (${esc(sys.label)}):</span>
          <div class="psv2-mini-links">
            ${thumbLinks.map((t) => `
              <a class="psv2-mini-link" href="${esc(t.href)}"${t.act ? ` data-sc-calc="${t.act}"` : ''}>
                <img src="${esc(t.img)}" alt="${esc(t.name)}" loading="eager">
                <span>${esc(t.name)}</span>
              </a>`).join('')}
          </div>
        </div>
      `;
    }

    host.addEventListener('click', (e) => {
      const tBtn = e.target.closest('[data-sc-type]');
      if (tBtn) {
        st.type = tBtn.dataset.scType;
        draw();
        if (syncWorkbenchExternal && st.conn === 'lutowanie') {
          syncWorkbenchExternal('lutowanie', { initialStripType: st.type, initialPattern: st.solderMode }, false);
        }
        return;
      }
      const cBtn = e.target.closest('[data-sc-conn]');
      if (cBtn) { st.conn = cBtn.dataset.scConn; draw(); return; }
      const mBtn = e.target.closest('[data-sc-mode]');
      if (mBtn) {
        st.solderMode = mBtn.dataset.scMode;
        draw();
        if (syncWorkbenchExternal) {
          syncWorkbenchExternal('lutowanie', { initialStripType: st.type, initialPattern: st.solderMode }, false);
        }
        return;
      }
      const clBtn = e.target.closest('[data-sc-clip]');
      if (clBtn) { st.clipMode = clBtn.dataset.scClip; draw(); return; }
      const calcBtn = e.target.closest('[data-sc-calc]');
      if (calcBtn && syncWorkbenchExternal) {
        e.preventDefault();
        syncWorkbenchExternal(calcBtn.dataset.scCalc, {
          initialStripType: st.type,
          initialPattern: st.solderMode
        }, true);
      }
    });

    draw();
  }

  function setupSmartWireLab() {
    $$('[data-psv2-wire-lab]').forEach((el) => {
      const lab = { stripType: 'mono', voltageV: 24, wattsPerM: 10, rollM: 5, leadCm: 100, color: 'bialy', meters: 2 };
      function draw() {
        const elec = { voltageV: lab.voltageV, wattsPerM: lab.wattsPerM, rollM: lab.rollM, stripType: lab.stripType };
        const pick = pickSmartWire(lab.stripType, lab.leadCm, lab.color, elec);
        const dropOnActive = ((2 * (lab.leadCm / 100) * pick.currentA * 0.0178) / (pick.activeGauge * lab.voltageV)) * 100;
        const barPct = Math.min(100, Math.round((dropOnActive / 5) * 100));
        el.innerHTML = `
          <div class="psv2-wlab-controls">
            <div class="psv2-wlab-group">
              <span class="psv2-wlab-lbl">Typ taśmy</span>
              <div class="psv2-seg-pills">
                ${[['mono','MONO (2)'],['cct','CCT (3)'],['rgb','RGB (4)'],['rgbw','RGBW (5)']].map(([k,l]) =>
                  `<button type="button" class="psv2-seg-pill${lab.stripType === k ? ' is-active' : ''}" data-wl-k="stripType" data-wl-v="${k}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="psv2-wlab-group">
              <span class="psv2-wlab-lbl">Napięcie</span>
              <div class="psv2-seg-pills">
                ${[12, 24, 48].map((v) =>
                  `<button type="button" class="psv2-seg-pill${lab.voltageV === v ? ' is-active' : ''}" data-wl-k="voltageV" data-wl-v="${v}">${v} V</button>`).join('')}
              </div>
            </div>
            <div class="psv2-wlab-group">
              <span class="psv2-wlab-lbl">Moc taśmy (odc. 5 m)</span>
              <div class="psv2-seg-pills">
                ${[4, 10, 14, 20].map((w) =>
                  `<button type="button" class="psv2-seg-pill${lab.wattsPerM === w ? ' is-active' : ''}" data-wl-k="wattsPerM" data-wl-v="${w}">${w} W/m</button>`).join('')}
              </div>
            </div>
            <div class="psv2-wlab-group psv2-wlab-group--range">
              <span class="psv2-wlab-lbl">Długość wyprowadzenia: <strong>${lab.leadCm} cm</strong></span>
              <input type="range" min="20" max="1000" step="20" value="${lab.leadCm}" data-wl-range>
            </div>
          </div>
          <div class="psv2-wlab-meter">
            <div class="psv2-wlab-stats">
              <span>Prąd odcinka: <strong>${pick.currentA.toFixed(2).replace('.', ',')} A</strong></span>
              <span>Przekrój ze sklepu: <strong>${String(pick.activeGauge).replace('.', ',')} mm²</strong></span>
              <span>Dobór fabryczny (usługa): <strong>${factoryCrossSection(elec, lab.leadCm)}</strong></span>
              <span>Spadek ΔU: <strong class="${dropOnActive <= 3 ? 'is-ok' : 'is-warn'}">${dropOnActive.toFixed(2).replace('.', ',')}%</strong></span>
            </div>
            <div class="psv2-wlab-bar"><span style="width:${barPct}%;" class="${dropOnActive <= 3 ? 'is-ok' : 'is-warn'}"></span></div>
          </div>
          <div class="psv2-wlab-result">
            ${renderSmartWireHtml(pick, lab.meters)}
          </div>`;
      }
      el.addEventListener('click', (e) => {
        const pBtn = e.target.closest('[data-wl-k]');
        if (pBtn) {
          const k = pBtn.dataset.wlK;
          const v = pBtn.dataset.wlV;
          lab[k] = (k === 'voltageV' || k === 'wattsPerM') ? Number(v) : v;
          draw();
          return;
        }
        const cBtn = e.target.closest('[data-ps-wire-color]');
        if (cBtn) { lab.color = cBtn.dataset.psWireColor; draw(); return; }
        const sBtn = e.target.closest('[data-ps-wire-step]');
        if (sBtn) { lab.meters = Math.max(1, Math.min(100, lab.meters + Number(sBtn.dataset.psWireStep))); draw(); return; }
        const aBtn = e.target.closest('[data-ps-add-wire-sku]');
        if (aBtn) {
          const elec = { voltageV: lab.voltageV, wattsPerM: lab.wattsPerM, rollM: lab.rollM, stripType: lab.stripType };
          const pick = pickSmartWire(lab.stripType, lab.leadCm, lab.color, elec);
          if (pick.wire) addCartItem({ sku: pick.wire.sku, name: pick.wire.name, price: pick.wire.price, unit: 'm', qty: lab.meters });
        }
      });
      el.addEventListener('input', (e) => {
        if (e.target.matches('[data-wl-range]')) {
          lab.leadCm = Number(e.target.value) || 50;
          draw();
        }
      });
      draw();
    });
  }

  /* --------------------------------------------------------------------------
     8. FILTER ICONS & PDP TABS
     -------------------------------------------------------------------------- */
  const FILTER_ICONS = {
    price: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"/><circle cx="7" cy="7" r="1.4" fill="currentColor" stroke="none"/></svg>',
    stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    lumen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M5 19l1-2.5L8.5 15.5 6 14.5 5 12l-1 2.5L1.5 15.5 4 16.5 5 19Z"/></svg>',
    cri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" fill-opacity="0.18"/></svg>',
    ip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    color: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".8" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.65 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9z"/></svg>',
    material: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/></svg>',
    pcb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="9.5" r="1.4"/><circle cx="16" cy="14.5" r="1.4"/><path d="M9.6 12H12l2.6-2.5M12 12l2.6 2.5"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V4"/><path d="M4 5h14l-2 4.5L18 14H4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.2" fill="var(--ps-paper)"/><circle cx="15" cy="17" r="2.2" fill="var(--ps-paper)"/></svg>'
  };

  function pickFilterIcon(label) {
    const t = String(label || '').toLowerCase().trim();
    if (/cena|koszt/.test(t)) return FILTER_ICONS.price;
    if (/dostępno|stan|magazyn/.test(t)) return FILTER_ICONS.stock;
    if (/napięci|zasilani|prąd|volt/.test(t)) return FILTER_ICONS.bolt;
    if (/moc|wat/.test(t)) return FILTER_ICONS.power;
    if (/barwa|kelwin|temp/.test(t)) return FILTER_ICONS.sun;
    if (/jasnoś|strumie|lumen/.test(t)) return FILTER_ICONS.lumen;
    if (/\bcri\b|\bra\b|oddawani/.test(t)) return FILTER_ICONS.cri;
    if (/szczelno|\bip\b|wodoodpor/.test(t)) return FILTER_ICONS.ip;
    if (/kolor/.test(t)) return FILTER_ICONS.color;
    if (/wykonan|materiał/.test(t)) return FILTER_ICONS.material;
    if (/gwarancj/.test(t)) return FILTER_ICONS.shield;
    if (/szeroko|długo|wysoko|wymiar|rolk|grub|średnic|metr/.test(t)) return FILTER_ICONS.ruler;
    if (/pcb|płytk|ścieżk/.test(t)) return FILTER_ICONS.pcb;
    if (/polsk|produkc|kraj|pochodz/.test(t)) return FILTER_ICONS.flag;
    if (/źródło|kąt|świecen|opraw/.test(t)) return FILTER_ICONS.bulb;
    if (/typ|diod|seri|rodzaj|model|sterow/.test(t)) return FILTER_ICONS.chip;
    return FILTER_ICONS.sliders;
  }

  function setupFilterIcons() {
    $$('section.filters-vertical__filter-group > h3.prescot-price-heading, section.filters-vertical__filter-group > header.filter-header').forEach((hdr) => {
      if (hdr.dataset.psFltIco === '1') return;
      hdr.dataset.psFltIco = '1';
      const label = (hdr.textContent || '').replace(/[+\-−]/g, '').trim();
      const span = document.createElement('span');
      span.className = 'psv2-flt-ico';
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = pickFilterIcon(label);
      hdr.prepend(span);
    });
  }

  function setupPdpTabs() {
    $$('h-tabs.sft-product-description-tabs').forEach((tabsEl) => {
      const tabs = $$('h-tab.tabs__tab', tabsEl);
      if (!tabs.length) return;
      const panelNames = new Set(tabs.map((t) => t.getAttribute('panel-name') || t.getAttribute('aria-controls')).filter(Boolean));
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const targetName = tab.getAttribute('panel-name') || tab.getAttribute('aria-controls');
          tabs.forEach((t) => {
            const active = t === tab;
            t.setAttribute('aria-selected', String(active));
            if (active) t.setAttribute('selected', '');
            else t.removeAttribute('selected');
          });
          $$('h-tab-panel[name]').forEach((p) => {
            const pname = p.getAttribute('name');
            if (panelNames.has(pname)) p.hidden = pname !== targetName;
          });
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     9. FLOATING LOCAL PREVIEW SWITCHER DOCK
     -------------------------------------------------------------------------- */
  const dock = document.createElement('nav');
  dock.className = 'psv2-preview-dock';
  dock.setAttribute('aria-label', 'Podgląd lokalny widoków');
  function updateDockBadges() {
    const links = [
      { id: 'strip-product', href: '/konfiguracjesklep/store/strip-product.html', label: 'Taśma LED' },
      { id: 'strip-variants', href: '/konfiguracjesklep/store/strip-variants.html', label: 'Warianty LED' },
      { id: 'profile', href: '/konfiguracjesklep/store/profile.html?open=ciecie', label: 'Profil KLUŚ' },
      { id: 'uslugi', href: '/konfiguracjesklep/store/uslugi.html', label: 'Usługi (Hub)' },
      { id: 'usluga-lutowanie', href: '/konfiguracjesklep/store/usluga-lutowanie.html', label: 'Lutowanie' },
      { id: 'usluga-docinanie', href: '/konfiguracjesklep/store/usluga-docinanie.html', label: 'Docinanie' },
      { id: 'usluga-montaz', href: '/konfiguracjesklep/store/usluga-montaz.html', label: 'Montaż' },
      { id: 'usluga-akcesoria', href: '/konfiguracjesklep/store/usluga-akcesoria.html', label: 'DC/Sterow.' },
      { id: 'blog', href: '/konfiguracjesklep/store/blog.html', label: 'Blog' }
    ];
    dock.innerHTML = links.map((l) =>
      `<a href="${l.href}" ${(page === l.id || (l.id === 'blog' && page.startsWith('blog-'))) ? 'aria-current="page"' : ''}>${l.label}</a>`
    ).join('') +
    `<button type="button" data-ps-act="open-notes">Uwagi (${notes.length})</button>` +
    `<button type="button" data-ps-act="open-cart">Koszyk (${cart.reduce((s, x) => s + x.qty, 0)})</button>`;
  }
  document.body.append(dock);

  /* --------------------------------------------------------------------------
     GLOBAL INTERACTIONS (Cart, Quick SKU Add, Template Copy, Theme Switch)
     -------------------------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const quickSkuBtn = e.target.closest('[data-ps-quick-sku]');
    if (quickSkuBtn) {
      e.preventDefault();
      const sku = quickSkuBtn.dataset.psQuickSku;
      const entry = (DATA.skuCatalog || []).find((x) => x.sku === sku);
      if (entry) {
        const qtyInput = quickSkuBtn.closest('tr')?.querySelector('[data-ps-quick-qty]');
        const qty = Math.max(1, Math.floor(Number(qtyInput?.value) || 1));
        addCartItem({ sku: entry.sku, name: entry.name, price: entry.price, unit: entry.unit, qty, isService: true });
      }
      return;
    }

    const copyTplBtn = e.target.closest('[data-ps-copy-template]');
    if (copyTplBtn) {
      e.preventDefault();
      const tpl = '1) Długość gotowej oprawy / odcinka: ___ cm\n2) Wyjście przewodu: lewa / prawa / od spodu / dwustronne + długość (15 / 50 / 100 / 200 / 300 cm)\n3) Czy odsyłać odpady po cięciu: TAK / NIE (utylizacja)';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tpl).then(() => showToast('<strong>Skopiowano 3-linijkowy szablon uwag</strong> do schowka.')).catch(() => showToast('Szablon uwag gotowy do skopiowania.'));
      } else {
        showToast('Szablon uwag gotowy do skopiowania.');
      }
      return;
    }

    const actEl = e.target.closest('[data-ps-act]');
    if (actEl) {
      const act = actEl.dataset.psAct;
      if (act === 'close-dd') closeDropdown();
      if (act === 'close-dlg') dlg.close();
      if (act === 'open-notes') { closeDropdown(); openNotesModal(); }
      if (act === 'open-cart') { closeDropdown(); openCartModal(); }
      if (act === 'open-shipping') openShippingModal();
      if (act === 'del-note') { notes.splice(Number(actEl.dataset.idx), 1); saveNotes(); openNotesModal(); }
      if (act === 'copy-all-notes') {
        const allTxt = notes.map((n, i) => `=== ${i + 1}. ${n.title} (${n.estimateLabel}) ===\n${n.text}`).join('\n\n');
        if (allTxt && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(allTxt)
            .then(() => showToast('<strong>Skopiowano uwagi do zamówienia</strong> do schowka.'))
            .catch(() => showToast('Uwagi gotowe do skopiowania.'));
        } else {
          showToast('Uwagi gotowe do skopiowania.');
        }
      }
      if (act === 'cart-inc') {
        const i = Number(actEl.dataset.idx);
        if (cart[i]) { cart[i].qty += 1; saveCart(); openCartModal(); }
      }
      if (act === 'cart-dec') {
        const i = Number(actEl.dataset.idx);
        if (cart[i]) {
          cart[i].qty -= 1;
          if (cart[i].qty <= 0) cart.splice(i, 1);
          saveCart(); openCartModal();
        }
      }
      if (act === 'cart-del') {
        const i = Number(actEl.dataset.idx);
        if (cart[i]) { cart.splice(i, 1); saveCart(); openCartModal(); }
      }
      if (act === 'clear-cart') { cart = []; saveCart(); openCartModal(); }
      if (act === 'quick-add-current' && productCtx) {
        const mainImgEl = $('.product-gallery__slider_main-image .splide__slide img');
        const liveImg = mainImgEl?.currentSrc || mainImgEl?.getAttribute('src') || productCtx.img;
        addCartItem({
          sku: productCtx.sku,
          name: productCtx.name,
          price: productCtx.price,
          unit: productCtx.unit || 'szt.',
          img: liveImg,
          meta: productCtx.variantMeta || '',
          qty: 1
        }, true);
        openCartModal();
      }
      if (act === 'jump-service') {
        const id = actEl.dataset.id;
        closeDropdown();
        const visibleBox = $$('.psv2-pdp-box').find((b) => b.getBoundingClientRect().width > 0);
        if (visibleBox && visibleBox._openMode) {
          const validOnStrip = isStripProduct && ['lutowanie', 'montaz', 'akcesoria'].includes(id);
          const validOnProfile = isProfileProduct && ['ciecie', 'montaz', 'akcesoria'].includes(id);
          if (validOnStrip || validOnProfile) {
            visibleBox._openMode(id);
            if (window.innerWidth >= 1024) visibleBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
        }
        const targetPage = id === 'ciecie'
          ? '/konfiguracjesklep/store/profile.html?open=ciecie'
          : id === 'akcesoria'
            ? '/konfiguracjesklep/store/usluga-akcesoria.html'
            : `/konfiguracjesklep/store/strip-product.html?open=${id}`;
        location.href = targetPage;
      }
      e.preventDefault();
      return;
    }

    if (e.target.closest('.sft-switch-mode')) {
      const next = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.body.setAttribute('data-theme', next);
      document.documentElement.setAttribute('data-theme', next);
      return;
    }

    const stepper = e.target.closest('h-button-stepper');
    if (stepper) {
      const inp = $('input', stepper.closest('h-input-stepper'));
      if (inp) {
        const step = stepper.getAttribute('type') === 'increment' ? 1 : -1;
        inp.value = String(Math.max(1, Math.min(999, (Math.floor(Number(inp.value)) || 1) + step)));
      }
      return;
    }

    const buyBtn = e.target.closest('buy-button button');
    if (buyBtn && productCtx) {
      e.preventDefault();
      const inp = $$('h-input-stepper input').find((el) => el.getBoundingClientRect().width > 0);
      const qty = Math.max(1, Math.floor(Number(inp?.value) || 1));
      const mainImgEl = $('.product-gallery__slider_main-image .splide__slide img');
      const liveImg = mainImgEl?.currentSrc || mainImgEl?.getAttribute('src') || productCtx.img;
      addCartItem({
        sku: productCtx.sku,
        name: productCtx.name,
        price: productCtx.price,
        unit: productCtx.unit || 'szt.',
        img: liveImg,
        meta: productCtx.variantMeta || '',
        qty
      });
      return;
    }

    if (e.target.closest('basket-preview, .sticky-menu__item:has([data-pv895-icon="basket"])')) {
      e.preventDefault();
      openCartModal();
      return;
    }

    const thumb = e.target.closest('.product-gallery__thumbnail, .product-gallery__slider_thumbnails .splide__slide');
    if (thumb) {
      const gal = thumb.closest('product-gallery, .product-gallery');
      const thumbSlides = gal ? $$('.product-gallery__slider_thumbnails .splide__slide', gal) : [];
      const slide = thumb.closest('.splide__slide');
      const idx = slide ? thumbSlides.indexOf(slide) : -1;
      const mainSlides = gal ? $$('.product-gallery__slider_main-image .splide__slide', gal) : [];
      if (idx >= 0 && mainSlides[idx]) {
        const srcImg = $('img', mainSlides[idx]);
        const firstImg = $('img', mainSlides[0]);
        if (srcImg && firstImg) {
          const fullSrc = srcImg.dataset.splideLazy || srcImg.getAttribute('data-src') || srcImg.currentSrc || srcImg.src;
          const firstPic = firstImg.closest('picture');
          if (firstPic) $$('source', firstPic).forEach((s) => s.remove());
          firstImg.removeAttribute('srcset');
          firstImg.src = fullSrc;
        }
      }
      thumbSlides.forEach((s) => s.classList.remove('is-active'));
      if (slide) slide.classList.add('is-active');
      return;
    }
  }, true);

  function setupGalleryHydration() {
    if (!isProduct) return;
    $$('product-gallery, .product-gallery').forEach((gal) => {
      const mainSlides = $$('.product-gallery__slider_main-image .splide__slide', gal);
      const thumbSlides = $$('.product-gallery__slider_thumbnails .splide__slide', gal);
      thumbSlides.forEach((slide, idx) => {
        const img = $('img', slide);
        if (!img) return;
        const cur = img.getAttribute('src') || '';
        const lazy = img.dataset.splideLazy || img.getAttribute('data-src') || '';
        if (lazy && (!cur || cur.startsWith('data:image/gif'))) {
          img.src = lazy;
        } else if (cur.startsWith('data:image/gif') && mainSlides[idx]) {
          const mImg = $('img', mainSlides[idx]);
          const mSrc = mImg && (mImg.dataset.splideLazy || mImg.getAttribute('data-src') || mImg.getAttribute('src'));
          if (mSrc && !mSrc.startsWith('data:image/gif')) img.src = mSrc;
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     SMART GROUPED VARIANT PICKER (Barwa 3 grupy -> Jasność 3 progi -> Rolki)
     -------------------------------------------------------------------------- */
  function setupSmartVariantPicker() {
    if (!isVariantStrip) return;

    const COLOR_GROUPS = [
      {
        id: 'warm',
        label: 'Ciepła',
        items: [
          { k: 2700, dot: '#f59e0b', avail: false, name: 'Ciepła 2700K' },
          { k: 3000, dot: '#fbbf24', avail: true,  name: 'Ciepła 3000K' },
          { k: 3500, dot: '#fde68a', avail: false, name: 'Ciepła 3500K' }
        ]
      },
      {
        id: 'neutral',
        label: 'Neutralna',
        items: [
          { k: 4000, dot: '#fef9c3', avail: true,  name: 'Neutralna 4000K' },
          { k: 5000, dot: '#f8fafc', avail: false, name: 'Neutralna 5000K' }
        ]
      },
      {
        id: 'cool',
        label: 'Chłodna',
        items: [
          { k: 5700, dot: '#e0f2fe', avail: false, name: 'Chłodna 5700K' },
          { k: 6000, dot: '#bae6fd', avail: false, name: 'Chłodna 6000K' },
          { k: 6500, dot: '#7dd3fc', avail: true,  name: 'Chłodna 6500K' }
        ]
      }
    ];

    const BRIGHTNESS_TIERS = [
      {
        id: 'soft',
        bars: 1,
        label: 'Lekkie',
        range: '460–550 lm/m',
        items: [
          { id: '3.2-460', w: '3.2', lm: 460, avail: false, priceFactor: 0.92 },
          { id: '3.5-550', w: '3.5', lm: 550, avail: true,  priceFactor: 1.00 }
        ]
      },
      {
        id: 'mid',
        bars: 2,
        label: 'Średnie',
        range: '980–1100 lm/m',
        items: [
          { id: '7.2-980',  w: '7.2', lm: 980,  avail: false, priceFactor: 1.25 },
          { id: '6-1000',   w: '6',   lm: 1000, avail: true,  priceFactor: 1.22 },
          { id: '6.5-1050', w: '6.5', lm: 1050, avail: false, priceFactor: 1.28 },
          { id: '6.8-1100', w: '6.8', lm: 1100, avail: true,  priceFactor: 1.32 },
          { id: '7-1100',   w: '7',   lm: 1100, avail: false, priceFactor: 1.32 }
        ]
      },
      {
        id: 'strong',
        bars: 3,
        label: 'Mocne',
        range: '1750 lm/m',
        items: [
          { id: '11-1750', w: '11', lm: 1750, avail: true,  priceFactor: 1.62 },
          { id: '12-1750', w: '12', lm: 1750, avail: false, priceFactor: 1.68 }
        ]
      }
    ];

    const ROLLS = [
      { id: '1m-50', label: '1 m (z rolki 50m)', unit: '/ 1 m (z rolki 50m)', basePrice: 26.00,   avail: true },
      { id: '1m',    label: '1 m',               unit: '/ 1 m',               basePrice: 42.00,   avail: false },
      { id: '10m',   label: '10 m',              unit: '/ rolka 10 m',        basePrice: 300.00,  avail: true },
      { id: '50m',   label: '50 m',              unit: '/ rolka 50 m',        basePrice: 1350.00, avail: false }
    ];

    const vState = {
      kelvin: 4000,
      tier: 'soft',
      powerId: '3.5-550',
      rollId: '1m-50',
      open: false
    };

    const mounts = [];

    // Dedicated native <dialog> bottom-sheet/modal for Mobile & Tablet (< 1024px)
    const varDlg = document.createElement('dialog');
    varDlg.className = 'psv2-var-dialog';
    varDlg.setAttribute('closedby', 'any');
    varDlg.setAttribute('aria-label', 'Wybór wariantu taśmy LED');
    document.body.append(varDlg);

    // 1. Desktop PC right column (grid-row: 3, directly above 1-row Buy Box)
    const pcCol = $('#main.context-2 .grid__col:has(> [data-module-name="product_actions"]):has(> [data-module-name="product_prices"]):not(.hidden-lg-only)');
    if (pcCol && !$('[data-module-name="product_variants"]', pcCol)) {
      const mod = document.createElement('div');
      mod.className = 'module psv2-var-module';
      mod.dataset.moduleName = 'product_variants';
      const prices = $(':scope > [data-module-name="product_prices"]', pcCol);
      if (prices) prices.insertAdjacentElement('beforebegin', mod);
      else pcCol.prepend(mod);
      mounts.push(mod);
    }

    // 2. Tablet / Mobile column (order: 4, directly between Title and Buy Box)
    const mobCol = $$('#main.context-2 .grid__col').find((c) =>
      $(':scope > [data-module-name="product_gallery"]', c) && $(':scope > [data-module-name="product_actions"]', c)
    );
    if (mobCol && !$('[data-module-name="product_variants"]', mobCol)) {
      const mod = document.createElement('div');
      mod.className = 'module psv2-var-module is-mob';
      mod.dataset.moduleName = 'product_variants';
      const title = $(':scope > [data-module-name="product_title"]', mobCol);
      if (title) title.insertAdjacentElement('afterend', mod);
      else mobCol.prepend(mod);
      mounts.push(mod);
    }

    const barIco = (n) =>
      `<span class="psv2-var-bars" aria-hidden="true"><i class="${n >= 1 ? 'is-on' : ''}"></i><i class="${n >= 2 ? 'is-on' : ''}"></i><i class="${n >= 3 ? 'is-on' : ''}"></i></span>`;

    function getActiveItems() {
      const allColors = COLOR_GROUPS.flatMap((g) => g.items);
      const col = allColors.find((x) => x.k === vState.kelvin) || allColors[3];
      const tier = BRIGHTNESS_TIERS.find((t) => t.id === vState.tier) || BRIGHTNESS_TIERS[0];
      const pwr = tier.items.find((x) => x.id === vState.powerId) || tier.items[0];
      const roll = ROLLS.find((r) => r.id === vState.rollId) || ROLLS[0];
      const priceVal = Math.round(roll.basePrice * pwr.priceFactor);
      return { col, tier, pwr, roll, priceVal };
    }

    function syncPageProduct() {
      const { col, pwr, roll, priceVal } = getActiveItems();
      const priceStr = pln(priceVal);
      const fullTitle = `Taśma LED Delux slim LB 24V 160led/m SMD2835 ${pwr.w}W/m ${col.k}K IP20 ${pwr.lm}lm/m 4mm CRI80 PL7Y ${roll.id === '10m' ? '10m' : '50m'}`;

      $$('#main.context-2 h1, #main.context-2 .product-section-title').forEach((h) => { h.textContent = fullTitle; });
      $$('#main.context-2 [data-module-name="product_prices"] .js__product-price-gross .price__value').forEach((el) => {
        el.textContent = priceStr;
      });
      $$('#main.context-2 [data-module-name="product_prices"] .pv905-pdp-unit').forEach((el) => {
        el.textContent = roll.unit;
      });
      $$('[data-var-spec="power"]').forEach((el) => { el.textContent = `${pwr.w}W/m`; });
      $$('[data-var-spec="lumens"]').forEach((el) => { el.textContent = `${pwr.lm}lm/m`; });
      $$('[data-var-spec="color"]').forEach((el) => { el.textContent = col.name; });
      $$('[data-var-spec="roll"]').forEach((el) => { el.textContent = roll.label; });

      if (productCtx) {
        productCtx.name = fullTitle;
        productCtx.price = priceVal;
        productCtx.unit = (roll.id === '10m' || roll.id === '50m') ? 'rolka' : 'm';
        productCtx.variantMeta = `${col.k}K · ${pwr.lm} lm/m · ${pwr.w} W/m · ${roll.label}`;
        updateCartIndicators();
      }
      $$('[data-psv2-free-note]').forEach((el) => {
        const isFree = priceVal >= 299;
        el.classList.toggle('is-free', isFree);
        el.textContent = isFree ? '✓ Darmowa dostawa' : 'Darmowa od 299\u00a0zł';
      });
    }

    function buildPickerSectionsHtml() {
      const { pwr } = getActiveItems();
      const activeTier = BRIGHTNESS_TIERS.find((t) => t.id === vState.tier) || BRIGHTNESS_TIERS[0];
      return `
        <div class="psv2-var-sec">
          <div class="psv2-var-sec__head">
            <span class="psv2-var-sec__title">Barwa światła</span>
          </div>
          <div class="psv2-var-color-bands">
            ${COLOR_GROUPS.map((grp) => `
              <div class="psv2-var-band" data-band="${grp.id}">
                <span class="psv2-var-band__lbl">${grp.label}</span>
                <div class="psv2-var-band__pills">
                  ${grp.items.map((it) => `
                    <button type="button" class="psv2-vp${vState.kelvin === it.k ? ' is-active' : ''}${!it.avail && vState.kelvin !== it.k ? ' is-alt' : ''}" data-var-kelvin="${it.k}" aria-pressed="${vState.kelvin === it.k}">
                      <span class="psv2-vp-dot" style="background:${it.dot};"></span><span>${it.k}K</span>
                    </button>`).join('')}
                </div>
              </div>`).join('')}
          </div>
        </div>

        <div class="psv2-var-sec">
          <div class="psv2-var-sec__head">
            <span class="psv2-var-sec__title">Jasność i moc</span>
            ${renderHelpPopover('Jak dobrać jasność?', 'Lekkie (460–550 lm/m) do podświetleń dekoracyjnych i wnęk, Średnie (980–1100 lm/m) pod szafki i sufity, Mocne (1750 lm/m) jako główne światło w profilu aluminiowym.')}
          </div>
          <div class="psv2-var-tier-row" role="tablist" aria-label="Poziom jasności światła">
            ${BRIGHTNESS_TIERS.map((t) => `
              <button type="button" role="tab" aria-selected="${vState.tier === t.id}" class="psv2-var-tier${vState.tier === t.id ? ' is-active' : ''}" data-var-tier="${t.id}">
                <span class="psv2-var-tier__top">${barIco(t.bars)}<strong>${t.label}</strong></span>
                <small>${t.range}</small>
              </button>`).join('')}
          </div>
          <div class="psv2-var-power-pills">
            ${activeTier.items.map((it) => `
              <button type="button" class="psv2-vp psv2-vp--pwr${vState.powerId === it.id ? ' is-active' : ''}${!it.avail && vState.powerId !== it.id ? ' is-alt' : ''}" data-var-power="${it.id}" aria-pressed="${vState.powerId === it.id}">
                <strong>${it.lm} lm/m</strong><span class="psv2-vp-sep">·</span><span>${it.w} W/m</span>
              </button>`).join('')}
          </div>
        </div>

        <div class="psv2-var-sec">
          <div class="psv2-var-sec__head">
            <span class="psv2-var-sec__title">Długość / rolka</span>
          </div>
          <div class="psv2-var-roll-pills">
            ${ROLLS.map((r) => {
              const pr = Math.round(r.basePrice * pwr.priceFactor);
              return `
                <button type="button" class="psv2-vp psv2-vp--roll${vState.rollId === r.id ? ' is-active' : ''}${!r.avail && vState.rollId !== r.id ? ' is-alt' : ''}" data-var-roll="${r.id}" aria-pressed="${vState.rollId === r.id}">
                  <strong>${r.label}</strong><span class="psv2-vp-price">${pln(pr)}</span>
                </button>`;
            }).join('')}
          </div>
        </div>`;
    }

    function renderDialog() {
      const { roll, priceVal } = getActiveItems();
      const isFree = priceVal >= 299;
      varDlg.innerHTML = `
        <div class="psv2-var-dlg__head">
          <strong>Wybierz wariant</strong>
          <button type="button" class="psv2-dd-close" data-var-close aria-label="Zamknij wybór wariantu">×</button>
        </div>
        <div class="psv2-var-dlg__body">
          ${buildPickerSectionsHtml()}
        </div>
        <div class="psv2-var-dlg__foot">
          <div class="psv2-var-dlg__price">
            <strong>${pln(priceVal)}</strong>
            <span>${esc(roll.unit)}${isFree ? ' · <em class="is-free">✓ Darmowa dostawa</em>' : ''}</span>
          </div>
          <button type="button" class="psv2-var-done-btn is-primary" data-var-close>Zastosuj wariant</button>
        </div>`;
    }

    function renderAll() {
      const { col, pwr, roll, priceVal } = getActiveItems();
      const isFree = priceVal >= 299;
      const desktopOpen = vState.open && window.innerWidth >= 1024;
      const summaryMarkup = `
        <div class="psv2-var-shell">
          <button type="button" class="psv2-var-bar${desktopOpen ? ' is-open' : ''}" data-var-toggle aria-expanded="${desktopOpen}">
            <span class="psv2-var-bar__chips">
              <span class="psv2-var-chip"><span class="psv2-vp-dot" style="background:${col.dot};"></span><strong>${col.k}K</strong></span>
              <span class="psv2-var-chip"><strong>${pwr.lm} lm/m</strong><span class="psv2-vp-sep">·</span><span>${pwr.w} W/m</span></span>
              <span class="psv2-var-chip">${esc(roll.label)}</span>
            </span>
            <span class="psv2-var-bar__cta">
              <span>${desktopOpen ? 'Ukryj warianty' : 'Pokaż warianty'}</span>${ICONS.chev}
            </span>
          </button>

          <section class="psv2-var-card psv2-var-panel" aria-label="Wybór wariantu taśmy LED"${desktopOpen ? '' : ' hidden'}>
            ${buildPickerSectionsHtml()}
            <div class="psv2-var-panel__foot">
              <div class="psv2-var-panel__price">
                <strong>${pln(priceVal)}</strong>
                <span>${esc(roll.unit)}</span>
                ${isFree ? '<span class="psv2-var-free-badge">✓ Darmowa dostawa</span>' : ''}
              </div>
              <button type="button" class="psv2-var-done-btn" data-var-close>Gotowe</button>
            </div>
          </section>
        </div>`;

      mounts.forEach((m) => { m.innerHTML = summaryMarkup; });
      if (varDlg.open) renderDialog();
      syncPageProduct();
    }

    function handleVariantInteraction(e) {
      if (e.target.closest('[data-var-toggle]')) {
        e.stopPropagation();
        if (window.innerWidth < 1024) {
          vState.open = false;
          renderDialog();
          if (!varDlg.open) varDlg.showModal();
          renderAll();
        } else {
          // Close any open floating PDP service panel so panels never collide
          $$('.psv2-float-panel:not([hidden])').forEach((p) => { p.hidden = true; });
          $$('.psv2-pdp-tab[aria-expanded="true"]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
          vState.open = !vState.open;
          renderAll();
        }
        return;
      }
      if (e.target.closest('[data-var-close]')) {
        e.stopPropagation();
        vState.open = false;
        if (varDlg.open) varDlg.close();
        renderAll();
        return;
      }
      const kBtn = e.target.closest('[data-var-kelvin]');
      if (kBtn) {
        e.stopPropagation();
        vState.kelvin = Number(kBtn.dataset.varKelvin);
        renderAll();
        return;
      }
      const tBtn = e.target.closest('[data-var-tier]');
      if (tBtn) {
        e.stopPropagation();
        vState.tier = tBtn.dataset.varTier;
        const tierObj = BRIGHTNESS_TIERS.find((x) => x.id === vState.tier);
        if (tierObj) {
          const preferred = tierObj.items.find((x) => x.avail) || tierObj.items[0];
          vState.powerId = preferred.id;
        }
        renderAll();
        return;
      }
      const pBtn = e.target.closest('[data-var-power]');
      if (pBtn) {
        e.stopPropagation();
        vState.powerId = pBtn.dataset.varPower;
        renderAll();
        return;
      }
      const rBtn = e.target.closest('[data-var-roll]');
      if (rBtn) {
        e.stopPropagation();
        vState.rollId = rBtn.dataset.varRoll;
        renderAll();
      }
    }

    mounts.forEach((m) => m.addEventListener('click', handleVariantInteraction));
    varDlg.addEventListener('click', (e) => {
      if (e.target === varDlg) {
        varDlg.close();
        return;
      }
      handleVariantInteraction(e);
    });
    document.addEventListener('click', (e) => {
      if (vState.open && !e.target.closest('.psv2-var-module')) {
        vState.open = false;
        renderAll();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && vState.open) {
        vState.open = false;
        renderAll();
      }
    });

    renderAll();
  }

  setupHeader();
  setupGalleryHydration();
  setupSmartVariantPicker();
  setupBuyBoxAvailability();
  setupBuyBoxLogistics();
  setupProductServices();
  setupSeoPageCalculators();
  setupHubWorkbench();
  setupSystemChain();
  setupSmartWireLab();
  setupFilterIcons();
  setupPdpTabs();
  updateCartIndicators();
  updateDockBadges();
  updatePdpSavedBadges();
})();
