(() => {
  const CFG = Object.assign({ API_URL: '', REFRESH_SECONDS: 30, DAY0: '2026-12-14' }, window.PUYUH_CONFIG || {});
  const BAKA = ['FML', 'FFL', 'AWJ', 'ENG', 'IND', 'JQ'];
  const COLOR = { FML: '#22d3ee', FFL: '#a78bfa', AWJ: '#f472b6', ENG: '#fbbf24', IND: '#34d399', JQ: '#60a5fa' };
  window.PUYUH_COLOR = COLOR;
  const $ = (id) => document.getElementById(id);
  const sum = (o) => BAKA.reduce((a, b) => a + (Number(o && o[b]) || 0), 0);
  const avgOf = (o) => { const v = BAKA.map((b) => o && o[b]).filter((x) => x != null && !isNaN(x)); return v.length ? v.reduce((a, b) => a + +b, 0) / v.length : null; };

  /* ---------- rolling numbers ---------- */
  function fmt(v, dec) {
    if (v == null || isNaN(v)) return '-';
    return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function roll(el, value) {
    if (!el) return;
    const dec = +(el.dataset.dec || 0);
    const str = fmt(value, dec);
    if (el.dataset.v === str) return;
    const first = el.dataset.v == null;
    el.dataset.v = str;
    const old = [...el.children];
    const sameShape = old.length === str.length && old.every((c, i) => (c.classList.contains('d') === /\d/.test(str[i])));
    if (!sameShape) {
      el.innerHTML = '';
      for (const ch of str) {
        if (/\d/.test(ch)) {
          const d = document.createElement('span'); d.className = 'd';
          const s = document.createElement('span'); s.className = 's';
          // two cycles of digits so the roll travels further = more drama
          for (let k = 0; k < 20; k++) { const i = document.createElement('i'); i.textContent = k % 10; s.appendChild(i); }
          d.appendChild(s); el.appendChild(d);
        } else { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; el.appendChild(c); }
      }
    }
    const digits = [...el.querySelectorAll('.d .s')];
    let di = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const ch of str) {
        if (!/\d/.test(ch)) continue;
        const s = digits[di++];
        const n = +ch + (first || !sameShape ? 10 : (s.dataset.cyc === '1' ? 0 : 10));
        s.dataset.cyc = n >= 10 ? '1' : '0';
        s.style.transitionDelay = (di * 0.06) + 's';
        s.style.transform = `translateY(${-n}em)`;
      }
    }));
    if (!first) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
  }
  window.puyuhRoll = roll;

  /* ---------- 3D tilt on hover ---------- */
  function bindTilt(root = document) {
    root.querySelectorAll('.tilt,.tilt-soft,.baka').forEach((card) => {
      if (card._tilt) return; card._tilt = 1;
      const k = card.classList.contains('tilt-soft') ? 4 : 12;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * k}deg) rotateX(${-y * k}deg) translateZ(6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- background particles ---------- */
  (function bg() {
    const c = $('bg'), g = c.getContext('2d');
    let W, H, P = [];
    const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; P = Array.from({ length: Math.min(120, W / 12) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 2 + .3, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 })); };
    resize(); addEventListener('resize', resize);
    (function loop() {
      g.fillStyle = 'rgba(5,7,15,.35)'; g.fillRect(0, 0, W, H);
      const grad = g.createRadialGradient(W * .2, H * .1, 0, W * .2, H * .1, W * .7);
      grad.addColorStop(0, 'rgba(34,211,238,.05)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      for (const p of P) {
        p.x += p.vx * p.z; p.y += p.vy * p.z;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        g.beginPath(); g.arc(p.x, p.y, p.z, 0, 7); g.fillStyle = `rgba(150,190,255,${p.z / 3})`; g.fill();
      }
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 110) { g.strokeStyle = `rgba(120,160,255,${(1 - d / 110) * .12})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
      requestAnimationFrame(loop);
    })();
  })();

  /* ---------- demo data ---------- */
  function demoData() {
    const base = { FML: [10, 38, 85, 135, 175], FFL: [9.5, 36, 82, 130, 170], AWJ: [9, 33, 75, 120, 160], ENG: [11, 42, 95, 150, 195], IND: [8.5, 30, 70, 112, 150], JQ: [9, 35, 80, 128, 168] };
    const terima = { FML: 1200, FFL: 1300, AWJ: 40, ENG: 40, IND: 40, JQ: 40 };
    const day0 = new Date(CFG.DAY0 + 'T00:00:00+08:00');
    const today = Math.max(0, Math.floor((Date.now() - day0) / 864e5));
    const shownDays = Math.max(today, 26);
    const t = Date.now() / 1e4;
    const harian = []; const mati = Object.fromEntries(BAKA.map((b) => [b, 0]));
    for (let d = 0; d <= shownDays; d++) {
      const m = {};
      BAKA.forEach((b, i) => { const big = terima[b] > 100; const r = Math.abs(Math.sin(d * 1.7 + i * 2.3 + (d === shownDays ? t : 0))); m[b] = Math.floor(r * (big ? (d < 7 ? 6 : 3) : 1.3)); mati[b] += m[b]; });
      harian.push({ tarikh: new Date(+day0 + d * 864e5).toISOString().slice(0, 10), hari: d, mati: m });
    }
    const hidup = {}, mort = {};
    BAKA.forEach((b) => { hidup[b] = terima[b] - mati[b]; mort[b] = (mati[b] / terima[b]) * 100; });
    const labels = ['D0', 'D7', 'D14', 'D21', 'D28'];
    const utama = labels.map((label, w) => {
      const pur = {}, pt = {}, ks = {};
      BAKA.forEach((b, i) => {
        pur[b] = +(base[b][w] * (1 + Math.sin(t + i + w) * 0.015)).toFixed(1);
        pt[b] = w ? +(pur[b] - base[b][w - 1]).toFixed(1) : null;
        ks[b] = +(72 + 10 * Math.sin(i * 1.3 + w) + Math.sin(t) * 2).toFixed(1);
      });
      return { label, tarikh: new Date(+day0 + w * 7 * 864e5).toISOString().slice(0, 10), purata: pur, terima: w ? {} : terima, hidup, mortaliti: mort, pertambahan: pt, keseragaman: ks };
    });
    return { demo: true, updated: new Date().toISOString(), baka: BAKA, utama, kematian: { terima, mati, hidup, mortaliti: mort, harian } };
  }

  /* ---------- charts ---------- */
  Chart.defaults.color = '#8a98c4';
  Chart.defaults.font.family = 'Inter';
  Chart.defaults.borderColor = 'rgba(120,160,255,.12)';
  const anim = { duration: 1600, easing: 'easeOutElastic' };
  const glowPlugin = { id: 'glow', beforeDatasetDraw(c, a) { const ds = c.data.datasets[a.index]; c.ctx.save(); c.ctx.shadowColor = ds.borderColor; c.ctx.shadowBlur = 14; }, afterDatasetDraw(c) { c.ctx.restore(); } };

  const growth = new Chart($('cGrowth'), {
    type: 'line',
    data: { labels: [], datasets: BAKA.map((b) => ({ label: b, data: [], borderColor: COLOR[b], backgroundColor: COLOR[b] + '22', tension: .4, pointRadius: 5, pointHoverRadius: 9, borderWidth: 3, fill: false, spanGaps: true })) },
    options: { maintainAspectRatio: false, animation: { duration: 1800, easing: 'easeOutQuart' }, animations: { y: { from: (ctx) => ctx.chart.chartArea ? ctx.chart.chartArea.bottom : 0 } }, interaction: { mode: 'index', intersect: false }, plugins: { legend: { labels: { usePointStyle: true } } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'gram' } } } },
    plugins: [glowPlugin]
  });
  const death = new Chart($('cDeath'), {
    type: 'bar',
    data: { labels: [], datasets: BAKA.map((b) => ({ label: b, data: [], backgroundColor: COLOR[b] + 'cc', borderRadius: 4, stack: 's' })) },
    options: { maintainAspectRatio: false, animation: anim, plugins: { legend: { labels: { usePointStyle: true } } }, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } }
  });
  const unif = new Chart($('cUnif'), {
    type: 'polarArea',
    data: { labels: BAKA, datasets: [{ data: [], backgroundColor: BAKA.map((b) => COLOR[b] + '99'), borderColor: BAKA.map((b) => COLOR[b]), borderWidth: 2 }] },
    options: { maintainAspectRatio: false, animation: { duration: 2000, easing: 'easeOutBounce', animateRotate: true, animateScale: true }, scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: 'rgba(120,160,255,.15)' } } }, plugins: { legend: { position: 'right', labels: { usePointStyle: true } } } }
  });

  /* ---------- baka cards ---------- */
  const grid = $('bakaGrid');
  BAKA.forEach((b, i) => {
    const el = document.createElement('article');
    el.className = 'baka'; el.style.animationDelay = (0.1 * i + 0.4) + 's';
    el.innerHTML = `<div class="glow" style="background:${COLOR[b]}"></div>
      <div class="hd"><b style="color:${COLOR[b]}">${b}</b><span id="w_${b}">-</span></div>
      <div class="row"><small>PURATA (g)</small><b class="roll" id="p_${b}" data-dec="1">0</b></div>
      <div class="row"><small>PERTAMBAHAN (g)</small><b class="roll" id="g_${b}" data-dec="1">0</b></div>
      <div class="row"><small>HIDUP / TERIMA</small><span><b class="roll" id="h_${b}" data-dec="0">0</b> <small id="t_${b}">/ -</small></span></div>
      <div class="row"><small>MORTALITI (%)</small><b class="roll" id="m_${b}" data-dec="2">0</b></div>
      <div class="row"><small>KESERAGAMAN (%)</small><b class="roll" id="u_${b}" data-dec="1">0</b></div>
      <div class="bar"><i id="bar_${b}" style="background:linear-gradient(90deg,${COLOR[b]},#fff)"></i></div>`;
    grid.appendChild(el);
  });
  bindTilt();

  /* ---------- render ---------- */
  const hasAny = (o) => o && BAKA.some((b) => o[b] != null);
  function render(d) {
    const U = d.utama || [], K = d.kematian || {};
    const latestIdx = U.reduce((acc, r, i) => (hasAny(r.purata) ? i : acc), -1);
    const latest = latestIdx >= 0 ? U[latestIdx] : null;
    const latestUnif = U.reduce((acc, r) => (hasAny(r.keseragaman) ? r : acc), null);
    const terima = hasAny(K.terima) ? K.terima : (U[0] && U[0].terima) || {};
    const hidup = hasAny(K.hidup) ? K.hidup : (U[0] && U[0].hidup) || {};
    const mati = K.mati || {};

    const day0 = new Date(CFG.DAY0 + 'T00:00:00+08:00');
    roll($('dayNo'), Math.max(0, Math.floor((Date.now() - day0) / 864e5)));
    roll($('kHidup'), sum(hidup));
    roll($('kMati'), sum(mati));
    roll($('kMort'), sum(terima) ? (sum(mati) / sum(terima)) * 100 : 0);
    $('kWeek').textContent = latest ? latest.label : '-';
    roll($('kBerat'), latest ? avgOf(latest.purata) : null);
    roll($('kSeragam'), latestUnif ? avgOf(latestUnif.keseragaman) : null);

    BAKA.forEach((b) => {
      $('w_' + b).textContent = latest ? `${latest.label} · ${latest.tarikh}` : 'belum timbang';
      roll($('p_' + b), latest ? latest.purata[b] : null);
      roll($('g_' + b), latest && latest.pertambahan ? latest.pertambahan[b] : null);
      roll($('h_' + b), hidup[b]);
      $('t_' + b).textContent = '/ ' + (terima[b] != null ? fmt(terima[b], 0) : '-');
      roll($('m_' + b), K.mortaliti && K.mortaliti[b] != null ? K.mortaliti[b] : (terima[b] ? ((mati[b] || 0) / terima[b]) * 100 : null));
      roll($('u_' + b), latestUnif ? latestUnif.keseragaman[b] : null);
      $('bar_' + b).style.width = (terima[b] ? Math.max(0, Math.min(100, (hidup[b] / terima[b]) * 100)) : 0) + '%';
    });

    growth.data.labels = U.map((r) => r.label);
    growth.data.datasets.forEach((ds) => { ds.data = U.map((r) => (r.purata ? r.purata[ds.label] : null)); });
    growth.update();

    const H = (K.harian || []).filter((r) => r.hari != null);
    const today = Math.max(0, Math.floor((Date.now() - day0) / 864e5));
    const upTo = d.demo ? H.length : Math.min(H.length, today + 1);
    const win = H.slice(Math.max(0, upTo - 30), upTo);
    death.data.labels = win.map((r) => 'H' + r.hari);
    death.data.datasets.forEach((ds) => { ds.data = win.map((r) => (r.mati ? r.mati[ds.label] || 0 : 0)); });
    death.update();

    unif.data.datasets[0].data = BAKA.map((b) => (latestUnif ? latestUnif.keseragaman[b] || 0 : 0));
    unif.update();

    window.dispatchEvent(new CustomEvent('puyuh:data', { detail: d }));
    window.PUYUH_LAST = d;
    $('updated').textContent = new Date(d.updated || Date.now()).toLocaleString('ms-MY', { hour12: false });
  }

  function setMode(m) {
    const p = $('modePill'); p.className = 'pill ' + m;
    $('modeText').textContent = m === 'live' ? 'LIVE' : m === 'demo' ? 'DEMO' : 'RALAT · DEMO';
  }

  async function load() {
    if (!CFG.API_URL) { setMode('demo'); render(demoData()); return; }
    try {
      const r = await fetch(CFG.API_URL + (CFG.API_URL.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      setMode('live'); render(d);
    } catch (e) {
      console.warn('API gagal, guna demo', e);
      setMode('err'); render(demoData());
    }
  }

  $('refreshSec').textContent = CFG.REFRESH_SECONDS;
  let left = CFG.REFRESH_SECONDS;
  setInterval(() => { left--; if (left <= 0) { left = CFG.REFRESH_SECONDS; load(); } $('countdown').textContent = 'refresh dalam ' + left + 's'; }, 1000);
  load();
})();
