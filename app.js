/**
 * Hayal Kırıklığı Hesaplayıcı - Core Logic
 * Vanilla ES6, No Dependencies.
 */

(() => {
  'use strict';

  // --- DOM Elements ---
  const els = {
    expRange: document.getElementById('expRange'),
    realRange: document.getElementById('realRange'),
    expVal: document.getElementById('expVal'),
    realVal: document.getElementById('realVal'),
    breakageScore: document.getElementById('breakageScore'),
    stateEmoji: document.getElementById('stateEmoji'),
    stateText: document.getElementById('stateText'),
    stateSubtext: document.getElementById('stateSubtext'),
    gapFill: document.getElementById('gapFill'),
    markerExp: document.getElementById('markerExp'),
    markerReal: document.getElementById('markerReal'),
    quoteArea: document.getElementById('quoteArea'),
    btnRealityCheck: document.getElementById('btnRealityCheck'),
    btnDownloadSVG: document.getElementById('btnDownloadSVG'),
    btnReset: document.getElementById('btnReset'),
    statMax: document.getElementById('statMax'),
    statAvg: document.getElementById('statAvg'),
    clearStorage: document.getElementById('clearStorage')
  };

  // --- Constants & Data ---
  const STORAGE_KEY = 'disappointment_calculator_v1';
  const QUOTES = [
    { text: "Kontrolünün dışında olan şeyler için üzülme; kontrolündeki şeylere odaklan.", author: "Epiktetos" },
    { text: "Düşüncelerin senin değil, onlara verdiğin cevap senindir.", author: "Marcus Aurelius" },
    { text: "Zorluk ne kadar büyükse, zafer o kadar gururludur.", author: "Seneqa" },
    { text: "Hayal kırıklığı, beklentinin planlamasız bir harcıdır.", author: "Anonim Stoacı" },
    { text: "Gerçeklik, beklentilerin fikir vermeden kırdığı duvardır.", author: "Hayat 101" },
    { text: "Bugün yapmadığın şeyler, yarın pişman olacağın şeylerdir. Ama pişmanlık da bir veri setidir.", author: "Veri Bilimci Felsefesi" },
    { text: "Mükemmeliyetçilik, hayal kırıklığının en pahalı abonesidir.", author: "Psikoloji Notu" },
    { text: "Beklenti sıfırlanırsa, hayal kırıklığı da sıfırlanır. Matematik bu kadar basit.", author: "Hesap Makinesi" }
  ];

  const STATES = [
    { max: 10, emoji: '😌', text: 'Hayat Devam Ediyor', sub: 'Beklentilerin gerçeklikle mükemmel uyumlu. Rahatla.' },
    { max: 30, emoji: '😕', text: 'Hafif Bir Çentik', sub: 'Küçük bir sapma. Kafein al, devam et.' },
    { max: 60, emoji: '😤', text: 'Kırıldım Ama Ayakta', sub: 'Orta seviye bir darbe. Nefes al, planı güncelle.' },
    { max: 90, emoji: '😭', text: 'Morali Bozuk', sub: 'Büyük bir kırılma. Çikolata ve uyku şart.' },
    { max: 100, emoji: '🤯', text: 'Kafayı Yedin', sub: 'Sistem çöktü. Yeniden başlat butonu aranıyor.' }
  ];

  const SURPRISE_STATE = { emoji: '🎉', text: 'Sürpriz!', sub: 'Gerçeklik beklentiyi aştı. Nadir bir güzellik.' };

  // --- State ---
  let history = [];
  let maxBreakage = 0;
  let rafId = null;
  let quoteHideTimer = null;

  // --- Helpers ---
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const formatPct = (v) => `%${Math.round(v)}`;

  // --- Persistence ---
  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        history = Array.isArray(data.history) ? data.history.slice(-50) : [];
        maxBreakage = Number(data.maxBreakage) || 0;
      }
    } catch (e) { console.warn('Storage read failed', e); history = []; maxBreakage = 0; }
    updateStatsDisplay();
  }

  function saveStats(breakage) {
    // Only record positive breakage (disappointment). Surprises (negative) don't hurt resilience.
    if (breakage <= 0) return; 
    
    history.push(breakage);
    if (history.length > 50) history.shift();
    maxBreakage = Math.max(maxBreakage, breakage);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ history, maxBreakage }));
    } catch (e) { console.warn('Storage write failed', e); }
    updateStatsDisplay();
  }

  function updateStatsDisplay() {
    els.statMax.textContent = formatPct(maxBreakage);
    const avg = history.length ? history.reduce((a, b) => a + b, 0) / history.length : 0;
    // Resilience = 100 - Average Breakage
    const resilience = 100 - avg;
    els.statAvg.textContent = formatPct(clamp(resilience, 0, 100));
  }

  // --- Core Calculation ---
  function calculateBreakage(exp, real) {
    if (exp === 0) return real > 0 ? -100 : 0; // Surprise or Neutral
    const diff = exp - real;
    return clamp((diff / exp) * 100, -100, 100); // Negative = Pleasant Surprise
  }

  function getState(breakage) {
    if (breakage < 0) return SURPRISE_STATE;
    return STATES.find(s => breakage <= s.max) || STATES[STATES.length - 1];
  }

  // --- UI Updates ---
  function updateUI() {
    const exp = Number(els.expRange.value);
    const real = Number(els.realRange.value);
    const breakage = calculateBreakage(exp, real);
    const state = getState(breakage);
    const absBreakage = Math.abs(breakage);
    const isSurprise = breakage < 0;

    // Values
    els.expVal.textContent = exp;
    els.realVal.textContent = real;

    // Score
    els.breakageScore.textContent = formatPct(absBreakage);
    els.breakageScore.classList.toggle('surprise', isSurprise);

    // State Display
    els.stateEmoji.textContent = state.emoji;
    els.stateText.textContent = state.text;
    els.stateSubtext.textContent = state.sub;
    
    // Restart popIn animation
    els.stateEmoji.style.animation = 'none';
    void els.stateEmoji.offsetWidth; // Force reflow
    els.stateEmoji.style.animation = 'popIn 400ms cubic-bezier(0.34, 1.56, 0.64, 1) both';

    // Gap Visualizer (Desktop)
    const gapRatio = Math.abs(exp - real) / 100;
    const minPos = Math.min(exp, real) / 100;
    const maxPos = Math.max(exp, real) / 100;
    
    els.gapFill.style.top = `${minPos * 100}%`;
    els.gapFill.style.height = `${gapRatio * 100}%`;
    els.gapFill.classList.toggle('positive', exp >= real);
    els.gapFill.classList.toggle('negative', exp < real);
    
    els.markerExp.style.top = `${exp}%`;
    els.markerReal.style.top = `${real}%`;
  }

  function scheduleUpdate() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(updateUI);
  }

  function showQuote() {
    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    els.quoteArea.innerHTML = `<p>"${q.text}"</p><cite>— ${q.author}</cite>`;
    els.quoteArea.hidden = false;
    // Force reflow for animation
    void els.quoteArea.offsetWidth;
    els.quoteArea.classList.add('visible');
    
    clearTimeout(quoteHideTimer);
    quoteHideTimer = setTimeout(hideQuote, 12000);
  }

  function hideQuote() {
    els.quoteArea.classList.remove('visible');
    setTimeout(() => { els.quoteArea.hidden = true; }, 350);
  }

  // --- SVG Generation ---
  function generateSVG() {
    const exp = Number(els.expRange.value);
    const real = Number(els.realRange.value);
    const breakage = calculateBreakage(exp, real);
    const state = getState(breakage);
    const date = new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });

    const width = 800;
    const height = 450;
    const bg = '#ffffff';
    const accent = '#ef4444';
    const textCol = '#1e293b';
    const mutedCol = '#64748b';
    const yellow = '#fde68a';
    const yellowDark = '#f59e0b';
    const blue = '#3b82f6';
    const green = '#22c55e';

    const absBreakage = Math.abs(breakage);
    const isSurprise = breakage < 0;
    const strokeColor = isSurprise ? green : accent;
    const fillColor = isSurprise ? '#16a34a' : '#b91c1c';
    const circumference = 2 * Math.PI * 100; // r=100
    const offset = circumference - (circumference * absBreakage / 100);

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hayal Kırıklığı Sonucu: ${state.text}, ${formatPct(absBreakage)}">
  <!-- Background -->
  <rect width="100%" height="100%" fill="${bg}"/>
  <!-- Subtle Grid -->
  <g stroke="#e2e8f0" stroke-width="0.5" opacity="0.5">
    ${Array.from({length: 20}, (_, i) => `<line x1="0" y1="${i * 22.5}" x2="${width}" y2="${i * 22.5}" />`).join('')}
    ${Array.from({length: 36}, (_, i) => `<line x1="${i * 22.5}" y1="0" x2="${i * 22.5}" y2="${height}" />`).join('')}
  </g>
  <!-- Torn Top Edge -->
  <path d="M0,0 L${width},0 L${width},10 Q${width*0.9},5 ${width*0.85},10 Q${width*0.75},15 ${width*0.7},10 Q${width*0.6},5 ${width*0.55},10 Q${width*0.45},15 ${width*0.4},10 Q${width*0.3},5 ${width*0.25},10 Q${width*0.15},15 ${width*0.1},10 Q${width*0.05},5 0,10 Z" fill="${bg}" stroke="${accent}" stroke-width="2" fill-opacity="1" stroke-opacity="0.3"/>
  <!-- Red Marker Lines -->
  <g stroke="${accent}" stroke-width="0.5" opacity="0.08" stroke-dasharray="2,2">
    ${Array.from({length: 15}, (_, i) => `<line x1="0" y1="${40 + i * 28}" x2="${width}" y2="${40 + i * 28}" />`).join('')}
  </g>

  <!-- Title -->
  <text x="50%" y="60" text-anchor="middle" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="${textCol}" letter-spacing="-0.5">Hayal Kırıklığı Raporu</text>
  <text x="50%" y="90" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="${mutedCol}">${date}</text>

  <!-- Main Score Circle -->
  <g transform="translate(${width/2}, ${height/2 - 20})">
    <!-- Track -->
    <circle r="100" stroke="#e2e8f0" stroke-width="16" fill="none"/>
    <!-- Progress -->
    <circle r="100" stroke="${strokeColor}" stroke-width="16" fill="none" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round" transform="rotate(-90)" style="filter: drop-shadow(0 4px 8px ${isSurprise ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'});"/>
    <!-- Center Text -->
    <text x="0" y="-10" text-anchor="middle" font-family="system-ui, sans-serif" font-size="48" font-weight="800" fill="${fillColor}" font-variant-numeric="tabular-nums">${formatPct(absBreakage)}</text>
    <text x="0" y="30" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" font-weight="600" fill="${textCol}">${state.text}</text>
    <text x="0" y="65" text-anchor="middle" font-family="system-ui, sans-serif" font-size="40">${state.emoji}</text>
  </g>

  <!-- Details Panel Bottom -->
  <g transform="translate(60, ${height - 100})">
    <rect x="0" y="0" width="${width - 120}" height="80" rx="12" fill="${yellow}" opacity="0.3"/>
    <text x="20" y="30" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${textCol}" text-transform="uppercase" letter-spacing="0.5">Beklenti</text>
    <text x="20" y="58" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="${accent}" font-variant-numeric="tabular-nums">${exp}</text>
    <text x="240" y="30" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${textCol}" text-transform="uppercase" letter-spacing="0.5">Gerçeklik</text>
    <text x="240" y="58" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="${blue}" font-variant-numeric="tabular-nums">${real}</text>
    <text x="480" y="30" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${textCol}" text-transform="uppercase" letter-spacing="0.5">Durum</text>
    <text x="480" y="58" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="${mutedCol}">${state.sub}</text>
  </g>

  <!-- Footer Brand -->
  <text x="50%" y="${height - 20}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${mutedCol}" opacity="0.7">disappointment-calculator • Saf JS/CSS/HTML • Veriler Cihazınızda</text>
</svg>`;
  }

  function downloadSVG() {
    const svgString = generateSVG();
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hayal-kirigi-${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Button Feedback with proper SVG Namespace
    const originalHTML = els.btnDownloadSVG.innerHTML;
    const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    checkSvg.setAttribute('width', '20');
    checkSvg.setAttribute('height', '20');
    checkSvg.setAttribute('viewBox', '0 0 24 24');
    checkSvg.setAttribute('fill', 'none');
    checkSvg.setAttribute('stroke', 'currentColor');
    checkSvg.setAttribute('stroke-width', '2.5');
    checkSvg.setAttribute('stroke-linecap', 'round');
    checkSvg.setAttribute('stroke-linejoin', 'round');
    checkSvg.style.marginRight = '0.5rem';
    checkSvg.innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';
    
    els.btnDownloadSVG.innerHTML = '';
    els.btnDownloadSVG.appendChild(checkSvg);
    els.btnDownloadSVG.appendChild(document.createTextNode(' İndirildi!'));
    els.btnDownloadSVG.style.background = '#22c55e';
    els.btnDownloadSVG.style.borderColor = '#16a34a';

    setTimeout(() => {
      els.btnDownloadSVG.innerHTML = originalHTML;
      els.btnDownloadSVG.style.background = '';
      els.btnDownloadSVG.style.borderColor = '';
    }, 1500);
  }

  // --- Event Handlers ---
  function handleInput(e) {
    if (e.target === els.expRange || e.target === els.realRange) {
      scheduleUpdate();
    }
  }

  function handleKeyDown(e) {
    const active = document.activeElement;
    const step = e.shiftKey ? 10 : 1;

    if (active === els.expRange) {
      if (e.key === 'ArrowUp') { e.preventDefault(); els.expRange.value = clamp(Number(els.expRange.value) + step, 0, 100); scheduleUpdate(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); els.expRange.value = clamp(Number(els.expRange.value) - step, 0, 100); scheduleUpdate(); }
    }
    else if (active === els.realRange) {
      if (e.key === 'ArrowRight') { e.preventDefault(); els.realRange.value = clamp(Number(els.realRange.value) + step, 0, 100); scheduleUpdate(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); els.realRange.value = clamp(Number(els.realRange.value) - step, 0, 100); scheduleUpdate(); }
    }

    if (e.key === 'Enter' && (active === els.expRange || active === els.realRange)) {
      e.preventDefault();
      els.btnRealityCheck.click();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      els.btnReset.click();
    }
  }

  function handleRealityCheck() {
    const exp = Number(els.expRange.value);
    const real = Number(els.realRange.value);
    const breakage = calculateBreakage(exp, real);

    // Save ONLY positive breakage (disappointment) to stats
    saveStats(Math.max(0, breakage));

    // Show Quote
    showQuote();

    // Button Animation
    els.btnRealityCheck.animate([
      { transform: 'scale(1)' }, 
      { transform: 'scale(0.94)' }, 
      { transform: 'scale(1)' }
    ], { duration: 180, easing: 'ease-out' });
  }

  function handleReset() {
    els.expRange.value = 50;
    els.realRange.value = 50;
    hideQuote();
    scheduleUpdate();
    els.expRange.focus({ preventScroll: true });
  }

  function handleClearStorage(e) {
    e.preventDefault();
    if (confirm('Tüm istatistikler (En Büyük Kırılma, Geçmiş) silinecek. Emin misin?')) {
      localStorage.removeItem(STORAGE_KEY);
      history = [];
      maxBreakage = 0;
      updateStatsDisplay();
    }
  }

  // --- Init ---
  function init() {
    loadStats();

    els.expRange.addEventListener('input', handleInput);
    els.realRange.addEventListener('input', handleInput);
    document.addEventListener('keydown', handleKeyDown);
    els.btnRealityCheck.addEventListener('click', handleRealityCheck);
    els.btnDownloadSVG.addEventListener('click', downloadSVG);
    els.btnReset.addEventListener('click', handleReset);
    els.clearStorage.addEventListener('click', handleClearStorage);

    updateUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
// 2025
