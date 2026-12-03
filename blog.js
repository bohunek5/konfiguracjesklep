'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* --------------------------------------------------------------------------
     1. BLOG HUB CATEGORY FILTERING (/store/blog.html)
     -------------------------------------------------------------------------- */
  const filterBar = $('[data-psb-filters]');
  if (filterBar) {
    const btns = $$('.psb-filter-btn', filterBar);
    const cards = $$('[data-psb-cat]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.psbFilter;
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        cards.forEach((c) => {
          c.hidden = cat !== 'all' && c.dataset.psbCat !== cat;
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. SIMULATOR #1 — PR-MAD / PR-SAD AUTODETEKCJA 12 V / 24 V + DIP SWITCH
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="autodetect"]').forEach((el) => {
    const st = { dip: 'AUTO', load: 'smd24' };
    const loads = {
      smd12: { label: 'Taśma LED 12 V SMD', v: 12, isCob: false, color: '#fde68a' },
      smd24: { label: 'Taśma LED 24 V SMD', v: 24, isCob: false, color: '#fef3c7' },
      cob24: { label: 'Taśma LED 24 V COB', v: 24, isCob: true,  color: '#fffbeb' }
    };
    function render() {
      const ld = loads[st.load];
      const outV = st.dip === 'AUTO' ? ld.v : Number(st.dip);
      const mismatch = st.dip !== 'AUTO' && outV !== ld.v;
      const cobAutoNote = st.dip === 'AUTO' && ld.isCob;
      const statusColor = mismatch ? '#ef4444' : cobAutoNote ? '#f59e0b' : '#22c55e';
      const statusText = mismatch
        ? `Uwaga: przełącznik DIP ustawiony na stałe ${outV} V, a podpięta taśma wymaga ${ld.v} V! Przestaw DIP na ${ld.v} V lub AUTO.`
        : cobAutoNote
          ? 'Wskazówka inżyniera PRESCOT: przy taśmach COB i cyfrowych zalecamy ustawić DIP na stałe 24 V (unika impulsu testowego przy starcie).'
          : st.dip === 'AUTO'
            ? `Autodetekcja aktywna: PR-MAD wysłał bezpieczny impuls pomiarowy, rozpoznał taśmę ${ld.v} V i podał stabilne ${outV} V DC.`
            : `Tryb stałonapięciowy ${outV} V DC: wyjście zablokowane na ${outV} V (idealne dla taśm COB i cyfrowych).`;

      el.innerHTML = `
        <div class="psb-sim-stage">
          <svg viewBox="0 0 640 124" fill="none">
            <!-- PSU PR-MAD Block -->
            <rect x="14" y="18" width="194" height="86" rx="10" fill="#111827" stroke="#475569" stroke-width="1.4"/>
            <text x="30" y="39" fill="#f8fafc" font-size="11.5" font-weight="800" font-family="Montserrat,sans-serif">PR-MAD AUTO 12/24V</text>
            <text x="30" y="54" fill="#94a3b8" font-size="9.5" font-weight="600" font-family="Montserrat,sans-serif">DIP: ${st.dip}  ·  WYJŚCIE: ${outV} V DC</text>
            <!-- Red DIP Switch Box -->
            <rect x="30" y="65" width="76" height="26" rx="4" fill="#dc2626"/>
            <rect x="38" y="${st.dip === '12' ? 69 : 77}" width="16" height="10" rx="2" fill="#ffffff"/>
            <rect x="60" y="${st.dip === '24' ? 69 : 77}" width="16" height="10" rx="2" fill="#ffffff"/>
            <rect x="82" y="${st.dip === 'AUTO' ? 69 : 77}" width="16" height="10" rx="2" fill="#ffffff"/>
            <circle cx="186" cy="34" r="5" fill="${statusColor}"/>
            <!-- Animated Power / Probe Cables -->
            <path d="M208 48 H392" stroke="${statusColor}" stroke-width="3" class="psb-flow-line"/>
            <path d="M208 74 H392" stroke="#64748b" stroke-width="2.6"/>
            <rect x="242" y="25" width="116" height="20" rx="10" fill="#1e293b" stroke="${statusColor}" stroke-width="1"/>
            <text x="300" y="38.5" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="800" font-family="Montserrat,sans-serif">${st.dip === 'AUTO' ? 'DETEKCJA → ' : 'STAŁE '}${outV} V DC</text>
            <!-- LED Strip Output -->
            <rect x="392" y="30" width="234" height="62" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
            <text x="509" y="50" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-weight="700" font-family="Montserrat,sans-serif">${ld.label}</text>
            <rect x="412" y="62" width="194" height="14" rx="7" fill="${mismatch ? '#334155' : ld.color}" opacity="${mismatch ? '0.35' : '1'}"/>
          </svg>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Przełącznik DIP w zasilaczu</span>
            <div class="psv2-seg-pills">
              ${['AUTO', '12', '24'].map((d) => `<button type="button" class="psv2-seg-pill${st.dip === d ? ' is-active' : ''}" data-ad-dip="${d}">${d === 'AUTO' ? 'AUTO 12/24 V' : d + ' V stałe'}</button>`).join('')}
            </div>
          </div>
          <div class="psb-sim-group">
            <span>Podłączona taśma LED</span>
            <div class="psv2-seg-pills">
              ${Object.entries(loads).map(([k, v]) => `<button type="button" class="psv2-seg-pill${st.load === k ? ' is-active' : ''}" data-ad-load="${k}">${v.label}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="psb-sim-readout${mismatch || cobAutoNote ? ' is-warn' : ''}">
          <span>${statusText}</span>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const d = e.target.closest('[data-ad-dip]');
      if (d) { st.dip = d.dataset.adDip; render(); return; }
      const l = e.target.closest('[data-ad-load]');
      if (l) { st.load = l.dataset.adLoad; render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     3. SIMULATOR #2 — STEROWNIKI SERII PRESCOT PR TOUCH (5 ZESTAWÓW RF 2,4 GHz)
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="touch"]').forEach((el) => {
    const models = {
      mono:   { sku: 'PR-MONO-12A',   name: 'PR Touch MONO',    img: '/konfiguracjesklep/assets/blog/touch-mono.webp',   ch: '1 kanał · ściemnianie', hasCct: false, hasRgb: false },
      cct:    { sku: 'PR-CCT-12A',    name: 'PR Touch CCT',     img: '/konfiguracjesklep/assets/blog/touch-cct.webp',    ch: '2 kanały · WW ↔ CW',   hasCct: true,  hasRgb: false },
      rgb:    { sku: 'PR-RGB-12A',    name: 'PR Touch RGB',     img: '/konfiguracjesklep/assets/blog/touch-rgb.webp',    ch: '3 kanały · kolory RGB', hasCct: false, hasRgb: true  },
      rgbw:   { sku: 'PR-RGBW-12A',   name: 'PR Touch RGBW',    img: '/konfiguracjesklep/assets/blog/touch-rgbw.webp',   ch: '4 kanały · RGB + biel', hasCct: false, hasRgb: true  },
      rgbcct: { sku: 'PR-RGBCCT-12A', name: 'PR Touch RGB+CCT', img: '/konfiguracjesklep/assets/blog/touch-rgbcct.webp', ch: '5 kanałów · RGB + CCT', hasCct: true,  hasRgb: true  }
    };
    const st = { model: 'cct', dim: 85, cct: 3500, hue: 22, whiteMode: false };

    function kelvinToRgb(k) {
      const t = Math.max(0, Math.min(1, (k - 2700) / (6500 - 2700)));
      const r = Math.round(255 - t * 32);
      const g = Math.round(202 + t * 38);
      const b = Math.round(135 + t * 120);
      return `rgb(${r},${g},${b})`;
    }

    function render() {
      const m = models[st.model];
      const beamColor = (m.hasRgb && !st.whiteMode)
        ? `hsl(${st.hue}, 92%, 60%)`
        : m.hasCct
          ? kelvinToRgb(st.cct)
          : '#fde68a';
      const op = Math.max(0.14, st.dim / 100).toFixed(2);
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div class="psb-touch-preview">
            <div class="psb-touch-thumb">
              <img src="${m.img}" alt="${m.name} (${m.sku})" loading="lazy">
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:14px;color:#ffffff;">${m.sku} · ${m.name}</strong>
                <span style="font-size:11px;color:#94a3b8;font-weight:700;">RF 2,4 GHz · 12 A · 12/24 V</span>
              </div>
              <div class="psb-cove-bar" style="background:${beamColor};opacity:${op};box-shadow:0 0 ${Math.round(10 + st.dim * 0.25)}px ${beamColor};"></div>
              <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#cbd5e1;font-variant-numeric:tabular-nums;">
                <span>${m.ch}</span>
                <span>Jasność: <strong>${st.dim}%</strong>${m.hasCct ? ` · Barwa: <strong>${st.cct} K</strong>` : ''}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Wybierz zestaw PR Touch</span>
            <div class="psv2-seg-pills">
              ${Object.entries(models).map(([k, v]) => `<button type="button" class="psv2-seg-pill${st.model === k ? ' is-active' : ''}" data-t-mod="${k}">${k.toUpperCase()}</button>`).join('')}
            </div>
          </div>
          <div class="psb-sim-group" style="min-width:150px;flex:1;">
            <span>Suwak jasności: ${st.dim}%</span>
            <input type="range" min="5" max="100" step="5" value="${st.dim}" data-t-dim style="accent-color:#e14e26;width:100%;">
          </div>
          ${m.hasCct ? `
            <div class="psb-sim-group" style="min-width:150px;flex:1;">
              <span>Barwa bieli: ${st.cct} K</span>
              <input type="range" min="2700" max="6500" step="100" value="${st.cct}" data-t-cct style="accent-color:#f59e0b;width:100%;">
            </div>` : ''}
          ${m.hasRgb ? `
            <div class="psb-sim-group" style="min-width:150px;flex:1;">
              <span>Kolor RGB (suwak dotykowy)</span>
              <input type="range" min="0" max="355" step="5" value="${st.hue}" data-t-hue style="accent-color:#e14e26;width:100%;">
            </div>` : ''}
        </div>
        <div class="psb-sim-readout">
          <span>W pudełku <strong>${m.sku}</strong>: pilot dotykowy RF 2,4 GHz + odbiornik 12/24 V + uchwyt magnetyczny. Działa od razu bez Wi-Fi i aplikacji.</span>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t-mod]');
      if (b) { st.model = b.dataset.tMod; st.whiteMode = false; render(); }
    });
    el.addEventListener('input', (e) => {
      if (e.target.matches('[data-t-dim]')) { st.dim = Number(e.target.value); render(); }
      if (e.target.matches('[data-t-cct]')) { st.cct = Number(e.target.value); st.whiteMode = true; render(); }
      if (e.target.matches('[data-t-hue]')) { st.hue = Number(e.target.value); st.whiteMode = false; render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     4. SIMULATOR #3 — COB vs SMD OPTICAL DIFFUSION SLIDER
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="cob-vs-smd"]').forEach((el) => {
    const st = { split: 52, shallow: true };
    function render() {
      const blur = st.shallow ? 1.5 : 5.5;
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div class="psb-compare-box">
            <div class="psb-compare-layer" style="filter:blur(${blur}px);">
              ${Array.from({ length: 12 }).map(() => '<span class="psb-smd-dot"></span>').join('')}
            </div>
            <div class="psb-compare-layer" style="clip-path:inset(0 0 0 ${st.split}%);background:#0f172a;">
              <div class="psb-cob-beam"></div>
            </div>
            <div class="psb-compare-divider" style="left:${st.split}%;"></div>
            <span style="position:absolute;left:12px;top:8px;font-size:10px;font-weight:800;color:#94a3b8;">SMD 60 LED/m</span>
            <span style="position:absolute;right:12px;top:8px;font-size:10px;font-weight:800;color:#fde68a;">COB 480 LED/m / WCOB</span>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group" style="flex:1;min-width:200px;">
            <span>Przesuń granicę porównania (SMD ↔ COB)</span>
            <input type="range" min="12" max="88" value="${st.split}" data-cob-split style="accent-color:#e14e26;width:100%;">
          </div>
          <div class="psb-sim-group">
            <span>Głębokość profilu</span>
            <div class="psv2-seg-pills">
              <button type="button" class="psv2-seg-pill${st.shallow ? ' is-active' : ''}" data-cob-sh="1">Płytki 7 mm (meblowy)</button>
              <button type="button" class="psv2-seg-pill${!st.shallow ? ' is-active' : ''}" data-cob-sh="0">Głęboki 15 mm</button>
            </div>
          </div>
        </div>
        <div class="psb-sim-readout">
          <span>${st.shallow ? 'W płytkim profilu meblowym (7 mm) taśma SMD 60 LED/m pokazuje punkty, podczas gdy COB i WCOB (5 lat gwarancji) dają idealnie ciągłą linię światła.' : 'W głębokim profilu 15 mm z mleczną osłoną SMD się rozmywa, ale COB nadal zachowuje najwyższą równomierność luminancji.'}</span>
        </div>`;
    }
    el.addEventListener('input', (e) => {
      if (e.target.matches('[data-cob-split]')) { st.split = Number(e.target.value); render(); }
    });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cob-sh]');
      if (b) { st.shallow = b.dataset.cobSh === '1'; render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     5. SIMULATOR #4 — VOLTAGE DROP 12V vs 24V & 1-SIDED vs 2-SIDED FEED
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="vdrop"]').forEach((el) => {
    const st = { v: 12, dual: false };
    function render() {
      const endOpacity = st.v === 12 ? (st.dual ? 0.86 : 0.44) : (st.dual ? 0.98 : 0.88);
      const dropEndPct = st.v === 12 ? (st.dual ? '2,4%' : '9,6%') : (st.dual ? '0,6%' : '2,4%');
      const grad = st.dual
        ? `linear-gradient(90deg, #fffbeb 0%, rgba(253,230,138,${endOpacity}) 50%, #fffbeb 100%)`
        : `linear-gradient(90deg, #fffbeb 0%, rgba(253,230,138,${endOpacity}) 100%)`;
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;font-weight:700;margin-bottom:8px;">
            <span>ZASILANIE ${st.v} V ${st.dual ? '(OBUSTRONNE)' : '(JEDNOSTRONNE)'}</span>
            <span>ODCINEK 8 m · 10 W/m · SPADEK KOŃCOWY: <strong style="color:${endOpacity < 0.7 ? '#ef4444' : '#22c55e'};">${dropEndPct}</strong></span>
          </div>
          <div style="height:22px;border-radius:999px;background:${grad};box-shadow:0 0 18px rgba(253,224,71,${(endOpacity * 0.6).toFixed(2)});"></div>
          <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#cbd5e1;margin-top:6px;">
            <span>0 m (wejście zasilacza)</span>
            <span>4 m</span>
            <span>8 m ${st.dual ? '(drugie zasilanie)' : '(koniec odcinka)'}</span>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Napięcie instalacji</span>
            <div class="psv2-seg-pills">
              <button type="button" class="psv2-seg-pill${st.v === 12 ? ' is-active' : ''}" data-vd-v="12">12 V DC</button>
              <button type="button" class="psv2-seg-pill${st.v === 24 ? ' is-active' : ''}" data-vd-v="24">24 V DC (zalecane)</button>
            </div>
          </div>
          <div class="psb-sim-group">
            <span>Sposób podłączenia</span>
            <div class="psv2-seg-pills">
              <button type="button" class="psv2-seg-pill${!st.dual ? ' is-active' : ''}" data-vd-d="0">Jednostronne</button>
              <button type="button" class="psv2-seg-pill${st.dual ? ' is-active' : ''}" data-vd-d="1">Obustronne (2 końce)</button>
            </div>
          </div>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const v = e.target.closest('[data-vd-v]');
      if (v) { st.v = Number(v.dataset.vdV); render(); return; }
      const d = e.target.closest('[data-vd-d]');
      if (d) { st.dual = d.dataset.vdD === '1'; render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     6. SIMULATOR #5 — GIŻYCKO SMT → GL OPTIC → EPREL PIPELINE
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="smt-lab"]').forEach((el) => {
    const steps = [
      { id: 0, tag: '01 · LINIA SMT GIŻYCKO', metric: 'Montaż automatyczny · 100% PL', desc: 'Diody LED trafiają na miedziane podłoża PCB 2–4 oz w zakładzie PRESCOT w Giżycku — pełna kontrola binu barwowego w ramach serii.' },
      { id: 1, tag: '02 · PODŁOŻE PCB 3–4 oz', metric: 'Niski spadek i chłodna praca', desc: 'Grubsze ścieżki miedziane odprowadzają ciepło i zmniejszają spadek napięcia na całej rolce 5 m oraz 50 m.' },
      { id: 2, tag: '03 · KULA CAŁKUJĄCA GL OPTIC', metric: 'Pomiar lm/m, CCT, CRI, R9', desc: 'Każda partia przechodzi laboratoryjny pomiar fotometryczny w kuli GL Optic — realne lumeny, barwa w kelwinach i wierność barw Ra.' },
      { id: 3, tag: '04 · BAZA EPREL UE', metric: 'Klasa energetyczna i QR', desc: 'Wyniki pomiarów stanowią podstawę rejestracji źródła światła w europejskiej bazie EPREL oraz do 7 lat gwarancji na serię DELUX.' }
    ];
    let cur = 2;
    function render() {
      const s = steps[cur];
      el.innerHTML = `
        <div class="psb-sim-stage">
          <svg viewBox="0 0 640 94" fill="none">
            <path d="M80 42 H560" stroke="#334155" stroke-width="3"/>
            <path d="M80 42 H${80 + cur * 160}" stroke="#e14e26" stroke-width="3" class="psb-flow-line"/>
            ${steps.map((it, idx) => {
              const cx = 80 + idx * 160;
              const active = idx === cur;
              const done = idx <= cur;
              return `
                <circle cx="${cx}" cy="42" r="${active ? 16 : 12}" fill="${active ? '#e14e26' : done ? '#1e293b' : '#0f172a'}" stroke="${done ? '#e14e26' : '#475569'}" stroke-width="2"/>
                <text x="${cx}" y="46" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800" font-family="Montserrat,sans-serif">0${idx + 1}</text>
                <text x="${cx}" y="76" text-anchor="middle" fill="${active ? '#ffffff' : '#94a3b8'}" font-size="9.5" font-weight="700" font-family="Montserrat,sans-serif">${['Linia SMT','PCB 3–4 oz','GL Optic','EPREL UE'][idx]}</text>`;
            }).join('')}
          </svg>
        </div>
        <div class="psb-sim-controls">
          <div class="psv2-seg-pills">
            ${steps.map((it, i) => `<button type="button" class="psv2-seg-pill${cur === i ? ' is-active' : ''}" data-smt-i="${i}">${it.tag}</button>`).join('')}
          </div>
        </div>
        <div class="psb-sim-readout">
          <span><strong>${s.metric}:</strong> ${s.desc}</span>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-smt-i]');
      if (b) { cur = Number(b.dataset.smtI); render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     7. SIMULATOR #6 — PROFILE THERMAL HEATSINK + DIFFUSER TRANSMISSION
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="profile-thermal"]').forEach((el) => {
    const st = { profile: true, diffuser: 'opal' };
    const diffs = {
      opal:    { label: 'Mleczna (Opal)',        trans: '72%', blur: 0,  desc: 'Najbardziej jednolita linia światła bez punktów diod.' },
      frosted: { label: 'Szroniona (Frosted)',   trans: '84%', blur: 0,  desc: 'Kompromis między wysoką jasnością a delikatnym rozproszeniem.' },
      clear:   { label: 'Transparentna (Clear)', trans: '95%', blur: 0,  desc: 'Maksymalny strumień światła i ochrona mechaniczna taśmy.' }
    };
    function render() {
      const d = diffs[st.diffuser];
      const temp = st.profile ? 39 : 68;
      const life = st.profile ? '50 000+ h' : '18 000 h';
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <strong style="font-size:13px;color:#fff;">${st.profile ? 'Profil aluminiowy KLUŚ (radiator)' : 'Taśma naklejona na płytę meblową (bez chłodzenia)'}</strong>
            <span style="font-size:12px;font-weight:800;color:${st.profile ? '#22c55e' : '#ef4444'};font-variant-numeric:tabular-nums;">Temp. PCB: ${temp} °C · Szacowana trwałość: ${life}</span>
          </div>
          <div class="psb-bar-row" style="margin-bottom:4px;">
            <span style="color:#cbd5e1;font-weight:700;">Temperatura pracy</span>
            <div class="psb-bar-track"><div class="psb-bar-fill" style="width:${Math.round((temp / 80) * 100)}%;background:${st.profile ? '#22c55e' : '#ef4444'};"></div></div>
            <strong style="text-align:right;color:#fff;">${temp} °C</strong>
          </div>
          <div class="psb-bar-row" style="margin-bottom:0;">
            <span style="color:#cbd5e1;font-weight:700;">Przepuszczalność (${d.label.split(' ')[0]})</span>
            <div class="psb-bar-track"><div class="psb-bar-fill" style="width:${d.trans};background:#fde68a;"></div></div>
            <strong style="text-align:right;color:#fde68a;">${d.trans}</strong>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Podłoże montażu</span>
            <div class="psv2-seg-pills">
              <button type="button" class="psv2-seg-pill${st.profile ? ' is-active' : ''}" data-pt-p="1">Profil aluminiowy</button>
              <button type="button" class="psv2-seg-pill${!st.profile ? ' is-active' : ''}" data-pt-p="0">Bez profilu (płyta/GK)</button>
            </div>
          </div>
          <div class="psb-sim-group">
            <span>Rodzaj osłony (klosza)</span>
            <div class="psv2-seg-pills">
              ${Object.entries(diffs).map(([k, v]) => `<button type="button" class="psv2-seg-pill${st.diffuser === k ? ' is-active' : ''}" data-pt-d="${k}">${v.label.split(' ')[0]}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="psb-sim-readout"><span><strong>${d.label} (${d.trans}):</strong> ${d.desc}</span></div>`;
    }
    el.addEventListener('click', (e) => {
      const p = e.target.closest('[data-pt-p]');
      if (p) { st.profile = p.dataset.ptP === '1'; render(); return; }
      const d = e.target.closest('[data-pt-d]');
      if (d) { st.diffuser = d.dataset.ptD; render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     8. SIMULATOR #7 — DELUX HIGH EFFICIENCY (180–190 lm/W vs 88 lm/W)
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="efficacy"]').forEach((el) => {
    const st = { lm: 1400, meters: 10 };
    function render() {
      const wStd = (st.lm / 88) * st.meters;
      const w90  = (st.lm / 180) * st.meters;
      const w80  = (st.lm / 190) * st.meters;
      const savedW = Math.round(wStd - w90);
      const savedKwhYear = Math.round(((wStd - w90) * 6 * 365) / 1000);
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div style="font-size:11px;color:#94a3b8;font-weight:700;margin-bottom:10px;">PORÓWNANIE POBORU MOCY DLA ${st.meters} m × ${st.lm} lm/m (${st.lm * st.meters} lm łącznie)</div>
          <div class="psb-bar-row">
            <span style="color:#94a3b8;font-weight:700;">Standard (88 lm/W)</span>
            <div class="psb-bar-track"><div class="psb-bar-fill" style="width:100%;background:#64748b;"></div></div>
            <strong style="text-align:right;color:#cbd5e1;">${Math.round(wStd)} W</strong>
          </div>
          <div class="psb-bar-row">
            <span style="color:#fde68a;font-weight:700;">DELUX PRO CRI 90 (180)</span>
            <div class="psb-bar-track"><div class="psb-bar-fill" style="width:${Math.round((w90 / wStd) * 100)}%;background:#e14e26;"></div></div>
            <strong style="text-align:right;color:#fde68a;">${Math.round(w90)} W</strong>
          </div>
          <div class="psb-bar-row" style="margin-bottom:0;">
            <span style="color:#86efac;font-weight:700;">DELUX PRO CRI 80 (190)</span>
            <div class="psb-bar-track"><div class="psb-bar-fill" style="width:${Math.round((w80 / wStd) * 100)}%;background:#22c55e;"></div></div>
            <strong style="text-align:right;color:#86efac;">${Math.round(w80)} W</strong>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Wymagana jasność na metr</span>
            <div class="psv2-seg-pills">
              ${[800, 1400, 2000].map((v) => `<button type="button" class="psv2-seg-pill${st.lm === v ? ' is-active' : ''}" data-ef-lm="${v}">${v} lm/m</button>`).join('')}
            </div>
          </div>
          <div class="psb-sim-group">
            <span>Długość instalacji</span>
            <div class="psv2-seg-pills">
              ${[5, 10, 20].map((m) => `<button type="button" class="psv2-seg-pill${st.meters === m ? ' is-active' : ''}" data-ef-m="${m}">${m} m</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="psb-sim-readout">
          <span>DELUX PRO CRI 90 potrzebuje o <strong>${savedW} W mniej mocy</strong> (mniejszy zasilacz i chłodniejszy profil) — ok. <strong>${savedKwhYear} kWh/rok</strong> oszczędności przy 6 h świecenia dziennie.</span>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const l = e.target.closest('[data-ef-lm]');
      if (l) { st.lm = Number(l.dataset.efLm); render(); return; }
      const m = e.target.closest('[data-ef-m]');
      if (m) { st.meters = Number(m.dataset.efM); render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     9. SIMULATOR #8 — KELVIN (2700 K–6500 K) & CRI 80 / 90 / 97 TUNER
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="kelvin"]').forEach((el) => {
    const presets = {
      2700: { rgb: '#ffcb80', use: 'Sypialnia, strefa relaksu, ciepłe drewno, hotel.' },
      3000: { rgb: '#ffd99e', use: 'Salon, kuchnia z drewnem, ciepłe podświetlenie półek i cokołów.' },
      4000: { rgb: '#fff4e0', use: 'Blat roboczy w kuchni, łazienka, garderoba, biuro i handel.' },
      5000: { rgb: '#f4f8ff', use: 'Ekspozycje sklepowe, pracownie, światło zbliżone do dziennego.' },
      6500: { rgb: '#dcebff', use: 'Garaż, warsztat, chłodne witryny techniczne i reklama.' }
    };
    const st = { k: 3000, cri: 90 };
    function render() {
      const p = presets[st.k];
      const sat = st.cri === 97 ? 1.12 : st.cri === 90 ? 1.0 : 0.78;
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:12px;">
            <strong style="color:#ffffff;">${st.k} K · CRI Ra${st.cri}</strong>
            <span style="color:#cbd5e1;">${p.use}</span>
          </div>
          <div style="height:18px;border-radius:999px;background:${p.rgb};box-shadow:0 0 24px ${p.rgb};margin-bottom:12px;"></div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;filter:saturate(${sat});">
            <div style="height:26px;border-radius:6px;background:#b91c1c;display:grid;place-items:center;font-size:10px;font-weight:700;">R9</div>
            <div style="height:26px;border-radius:6px;background:#b45309;display:grid;place-items:center;font-size:10px;font-weight:700;">Drewno</div>
            <div style="height:26px;border-radius:6px;background:#15803d;display:grid;place-items:center;font-size:10px;font-weight:700;">Zieleń</div>
            <div style="height:26px;border-radius:6px;background:#1d4ed8;display:grid;place-items:center;font-size:10px;font-weight:700;">Granat</div>
            <div style="height:26px;border-radius:6px;background:#f5d0a9;color:#0f172a;display:grid;place-items:center;font-size:10px;font-weight:700;">Skóra</div>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Temperatura barwowa</span>
            <div class="psv2-seg-pills">
              ${Object.keys(presets).map((k) => `<button type="button" class="psv2-seg-pill${st.k === Number(k) ? ' is-active' : ''}" data-kv-k="${k}">${k} K</button>`).join('')}
            </div>
          </div>
          <div class="psb-sim-group">
            <span>Wierność barw CRI</span>
            <div class="psv2-seg-pills">
              ${[80, 90, 97].map((c) => `<button type="button" class="psv2-seg-pill${st.cri === c ? ' is-active' : ''}" data-kv-c="${c}">CRI ${c}</button>`).join('')}
            </div>
          </div>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-kv-k]');
      if (k) { st.k = Number(k.dataset.kvK); render(); return; }
      const c = e.target.closest('[data-kv-c]');
      if (c) { st.cri = Number(c.dataset.kvC); render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     10. SIMULATOR #9 — IP20 / IP62 WCOB / IP67 / KOSZULKI ZONE SELECTOR
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="ip-zones"]').forEach((el) => {
    const zones = {
      dry:    { label: 'Salon / garderoba', ip: 'IP20', rec: 'Taśmy DELUX / Premium SMD lub COB IP20 w profilu aluminiowym', note: 'Najlepsze odprowadzanie ciepła i brak zbędnej powłoki tłumiącej strumień.' },
      kitchen:{ label: 'Nad blatem kuchni', ip: 'IP20 w profilu lub IP62 WCOB', rec: 'Profil z osłoną lub taśma WCOB IP62 (5 lat gwarancji)', note: 'Osłona profilu lub powłoka WCOB chroni przed parą i pryskaniem przy zlewie.' },
      bath:   { label: 'Łazienka / prysznic', ip: 'IP65 / IP67 + koszulka PRO', rec: 'Taśma IP67 lub taśma IP20 w koszulce silikonowej PRO + uszczelnione zaślepki', note: 'Kluczowe jest doszczelnienie końcówek silikonem neutralnym oraz zasilacz Scharfer IP67 (7 lat).' },
      out:    { label: 'Taras / elewacja', ip: 'IP67', rec: 'COB IP67 lub koszulka silikonowa PRO + zasilacz Scharfer IP67', note: 'Praca od −30 do +50 °C (zasilacze Scharfer IP67), pełna odporność na deszcz i śnieg.' }
    };
    let cur = 'kitchen';
    function render() {
      const z = zones[cur];
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div>
              <span style="font-size:10.5px;font-weight:800;color:#94a3b8;text-transform:uppercase;">ZALECANA KLASA OCHRONY</span>
              <div style="font-size:24px;font-weight:800;color:#ffffff;margin-top:2px;">${z.ip}</div>
            </div>
            <div style="max-width:360px;font-size:12.4px;line-height:1.5;color:#cbd5e1;">
              <strong style="color:#fde68a;display:block;margin-bottom:2px;">${z.rec}</strong>
              ${z.note}
            </div>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psv2-seg-pills">
            ${Object.entries(zones).map(([k, v]) => `<button type="button" class="psv2-seg-pill${cur === k ? ' is-active' : ''}" data-ip-z="${k}">${v.label}</button>`).join('')}
          </div>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ip-z]');
      if (b) { cur = b.dataset.ipZ; render(); }
    });
    render();
  });

  /* --------------------------------------------------------------------------
     11. SIMULATOR #10 — POWER SUPPLY +20% RESERVE CALCULATOR (SCHARFER / PR-MAD / PR-SAD)
     -------------------------------------------------------------------------- */
  $$('[data-blog-sim="psu-calc"]').forEach((el) => {
    const st = { wm: 10, meters: 5, env: 'prmad' };
    const tiers = {
      prmad:    [36, 60, 100, 150, 200, 300],
      prsad:    [36, 60, 100, 150],
      scharfer: [18, 20, 30, 45, 60, 100, 150, 200]
    };
    function render() {
      const nominal = st.wm * st.meters;
      const withReserve = nominal * 1.2;
      const list = tiers[st.env];
      const pickW = list.find((w) => w >= withReserve) || list[list.length - 1];
      const loadPct = Math.min(100, Math.round((nominal / pickW) * 100));
      const over = nominal > pickW;
      const sku = st.env === 'prmad'
        ? `PR-MAD${pickW}-1224 (AUTO 12/24 V · 29 mm · 3Y)`
        : st.env === 'prsad'
          ? `PR-SAD${pickW}-1224 (Slim AUTO 12/24 V · 28×23 mm)`
          : `SCH-${pickW}-24 (Scharfer IP67 · 7 lat gwarancji)`;
      el.innerHTML = `
        <div class="psb-sim-stage">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
            <div>
              <span style="font-size:10.5px;color:#94a3b8;font-weight:700;">MOC TAŚMY: ${nominal} W  ·  Z ZAPASEM +20%: ${Math.ceil(withReserve)} W</span>
              <div style="font-size:17px;font-weight:800;color:#fde68a;margin-top:2px;">${sku}</div>
            </div>
            <strong style="font-size:18px;color:${over ? '#ef4444' : loadPct <= 83 ? '#22c55e' : '#f59e0b'};font-variant-numeric:tabular-nums;">Obciążenie: ${loadPct}%</strong>
          </div>
          <div class="psb-bar-track" style="height:14px;">
            <div class="psb-bar-fill" style="width:${loadPct}%;background:${over ? '#ef4444' : loadPct <= 83 ? '#22c55e' : '#f59e0b'};"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8;margin-top:5px;">
            <span>0%</span>
            <span style="color:#86efac;">Strefa bezpieczna ≤ 80%</span>
            <span>100% (${pickW} W)</span>
          </div>
        </div>
        <div class="psb-sim-controls">
          <div class="psb-sim-group">
            <span>Moc taśmy (W/m)</span>
            <div class="psv2-seg-pills">
              ${[4, 8, 10, 14, 20].map((w) => `<button type="button" class="psv2-seg-pill${st.wm === w ? ' is-active' : ''}" data-ps-w="${w}">${w} W/m</button>`).join('')}
            </div>
          </div>
          <div class="psb-sim-group" style="min-width:140px;flex:1;">
            <span>Długość taśmy: ${st.meters} m</span>
            <input type="range" min="1" max="20" step="1" value="${st.meters}" data-ps-m style="accent-color:#e14e26;width:100%;">
          </div>
          <div class="psb-sim-group">
            <span>Seria zasilacza</span>
            <div class="psv2-seg-pills">
              <button type="button" class="psv2-seg-pill${st.env === 'prmad' ? ' is-active' : ''}" data-ps-e="prmad">PR-MAD AUTO</button>
              <button type="button" class="psv2-seg-pill${st.env === 'prsad' ? ' is-active' : ''}" data-ps-e="prsad">PR-SAD Slim</button>
              <button type="button" class="psv2-seg-pill${st.env === 'scharfer' ? ' is-active' : ''}" data-ps-e="scharfer">Scharfer IP67</button>
            </div>
          </div>
        </div>`;
    }
    el.addEventListener('click', (e) => {
      const w = e.target.closest('[data-ps-w]');
      if (w) { st.wm = Number(w.dataset.psW); render(); return; }
      const en = e.target.closest('[data-ps-e]');
      if (en) { st.env = en.dataset.psE; render(); }
    });
    el.addEventListener('input', (e) => {
      if (e.target.matches('[data-ps-m]')) { st.meters = Number(e.target.value); render(); }
    });
    render();
  });
})();
