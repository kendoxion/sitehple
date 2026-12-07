/* ==========================================================================
   ХПЛЕ // Ultra-Optimized Mechanical Gear Train + Sequential Garland Engine
   - Pre-baked offscreen gear sprites (6x drawImage/frame instead of 1400+ trig ops)
   - True 0% CPU idle sleep when flywheel settles
   - Zero-reflow sequential New Year Garland scroll progress (1 -> 2 -> ... -> N)
   ========================================================================== */

(function initMechanicalAndGarland() {
  'use strict';

  const canvas = document.getElementById('mechanical-gears-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const headerEl = document.getElementById('site-header');
  const angleReadout = document.getElementById('mech-angle-readout');
  const garlandBulbs = Array.from(document.querySelectorAll('#garland-progress .garland-bulb'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;

  let targetProgress = 0;
  let currentProgress = 0;
  let angularVelocity = 0;
  let lastTs = 0;
  let prevLitCount = -1;
  let prevDeg = -1;
  let lastLightState = false;
  let gears = [];

  const PALETTES = {
    dark: {
      fill: 'rgba(255, 255, 255, 0.026)',
      hubFill: 'rgba(9, 10, 15, 0.78)',
      strokeMain: 'rgba(248, 250, 252, 0.16)',
      strokeInner: 'rgba(248, 250, 252, 0.09)',
      strokeCyan: 'rgba(0, 229, 255, 0.28)',
      strokeCopper: 'rgba(255, 90, 31, 0.26)',
      spoke: 'rgba(248, 250, 252, 0.068)',
      pitchLine: 'rgba(148, 163, 184, 0.10)',
      accentCyan: 'rgba(0, 229, 255, 0.78)',
      accentCopper: 'rgba(255, 90, 31, 0.78)',
    },
    light: {
      fill: 'rgba(15, 23, 42, 0.032)',
      hubFill: 'rgba(244, 245, 247, 0.78)',
      strokeMain: 'rgba(15, 23, 42, 0.16)',
      strokeInner: 'rgba(15, 23, 42, 0.10)',
      strokeCyan: 'rgba(0, 110, 125, 0.28)',
      strokeCopper: 'rgba(196, 59, 8, 0.26)',
      spoke: 'rgba(15, 23, 42, 0.075)',
      pitchLine: 'rgba(15, 23, 42, 0.085)',
      accentCyan: 'rgba(0, 110, 125, 0.65)',
      accentCopper: 'rgba(196, 59, 8, 0.65)',
    },
  };

  /* ------------------------------------------------------------------------
     1. PRE-BAKE EACH GEAR ONCE INTO AN OFFSCREEN CANVAS SPRITE (DARK + LIGHT)
     ------------------------------------------------------------------------ */
  function bakeGearSprite(g, palette) {
    const teeth = g.teeth;
    const pitchR = g.pitchR;
    const addendum = (pitchR / teeth) * 1.95;
    const dedendum = (pitchR / teeth) * 2.3;
    const outerR = pitchR + addendum;
    const rootR = Math.max(12, pitchR - dedendum);
    const rimInnerR = rootR * 0.8;
    const hubR = rootR * 0.3;

    const pad = 6;
    const halfSize = Math.ceil(outerR + pad);
    const fullSize = halfSize * 2;

    const off = document.createElement('canvas');
    off.width = Math.ceil(fullSize * dpr);
    off.height = Math.ceil(fullSize * dpr);
    const octx = off.getContext('2d');
    if (!octx) return { canvas: off, half: halfSize };

    octx.setTransform(dpr, 0, 0, dpr, halfSize * dpr, halfSize * dpr);

    // Tooth profile
    const step = (Math.PI * 2) / teeth;
    octx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const aRoot1 = a0 + step * 0.08;
      const aTip1 = a0 + step * 0.22;
      const aTip2 = a0 + step * 0.48;
      const aRoot2 = a0 + step * 0.62;

      const x0 = Math.cos(a0) * rootR;
      const y0 = Math.sin(a0) * rootR;
      if (i === 0) octx.moveTo(x0, y0);
      else octx.lineTo(x0, y0);

      octx.lineTo(Math.cos(aRoot1) * rootR, Math.sin(aRoot1) * rootR);
      octx.lineTo(Math.cos(aTip1) * outerR, Math.sin(aTip1) * outerR);
      octx.lineTo(Math.cos(aTip2) * outerR, Math.sin(aTip2) * outerR);
      octx.lineTo(Math.cos(aRoot2) * rootR, Math.sin(aRoot2) * rootR);
    }
    octx.closePath();

    octx.fillStyle = palette.fill;
    octx.fill();
    octx.strokeStyle =
      g.accent === 'cyan'
        ? palette.strokeCyan
        : g.accent === 'copper'
          ? palette.strokeCopper
          : palette.strokeMain;
    octx.lineWidth = 1.2;
    octx.stroke();

    // Pitch circle
    octx.beginPath();
    octx.arc(0, 0, pitchR, 0, Math.PI * 2);
    octx.setLineDash([4, 5]);
    octx.strokeStyle = palette.pitchLine;
    octx.lineWidth = 0.8;
    octx.stroke();
    octx.setLineDash([]);

    // Inner rim
    octx.beginPath();
    octx.arc(0, 0, rimInnerR, 0, Math.PI * 2);
    octx.strokeStyle = palette.strokeInner;
    octx.lineWidth = 1.1;
    octx.stroke();

    // Spokes & bolt circles
    const spokeStep = (Math.PI * 2) / g.spokes;
    for (let s = 0; s < g.spokes; s++) {
      const sa = s * spokeStep;
      octx.beginPath();
      octx.moveTo(Math.cos(sa) * hubR, Math.sin(sa) * hubR);
      octx.lineTo(Math.cos(sa) * rimInnerR, Math.sin(sa) * rimInnerR);
      octx.strokeStyle = palette.spoke;
      octx.lineWidth = Math.max(1.5, pitchR * 0.045);
      octx.stroke();

      if (rimInnerR - hubR > 18) {
        const midA = sa + spokeStep * 0.5;
        const midR = (hubR + rimInnerR) * 0.52;
        const holeR = Math.max(3, (rimInnerR - hubR) * 0.16);
        octx.beginPath();
        octx.arc(Math.cos(midA) * midR, Math.sin(midA) * midR, holeR, 0, Math.PI * 2);
        octx.strokeStyle = palette.strokeInner;
        octx.lineWidth = 0.9;
        octx.stroke();
      }
    }

    // Center bearing hub
    octx.beginPath();
    octx.arc(0, 0, hubR, 0, Math.PI * 2);
    octx.fillStyle = palette.hubFill;
    octx.fill();
    octx.strokeStyle = g.accent === 'copper' ? palette.strokeCopper : palette.strokeCyan;
    octx.lineWidth = 1.2;
    octx.stroke();

    octx.beginPath();
    octx.arc(0, 0, Math.max(4, hubR * 0.42), 0, Math.PI * 2);
    octx.strokeStyle = palette.strokeMain;
    octx.lineWidth = 1;
    octx.stroke();

    // Vernier rotation marker
    octx.beginPath();
    octx.moveTo(rimInnerR * 0.92, 0);
    octx.lineTo(rootR * 0.98, 0);
    octx.strokeStyle = g.accent === 'copper' ? palette.accentCopper : palette.accentCyan;
    octx.lineWidth = 2;
    octx.stroke();

    return { canvas: off, half: halfSize, full: fullSize };
  }

  function buildGearTrain() {
    const scale = width < 640 ? 0.58 : width < 1024 ? 0.8 : 1;
    const mod = 9.2 * scale;

    function meshedPos(parent, teeth, angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      const dist = (mod * (parent.teeth + teeth)) / 2;
      return {
        x: parent.x + Math.cos(rad) * dist,
        y: parent.y + Math.sin(rad) * dist,
      };
    }

    const g1 = {
      x: width < 640 ? -24 : width * 0.08,
      y: height * 0.28,
      teeth: 32,
      pitchR: (mod * 32) / 2,
      ratio: 1.0,
      phase: 0,
      spokes: 6,
      accent: 'cyan',
    };

    const p2 = meshedPos(g1, 16, -34);
    const g2 = {
      x: p2.x,
      y: p2.y,
      teeth: 16,
      pitchR: (mod * 16) / 2,
      ratio: -(g1.teeth / 16) * g1.ratio,
      phase: Math.PI / 16,
      spokes: 4,
      accent: 'silver',
    };

    const p3 = meshedPos(g1, 22, 64);
    const g3 = {
      x: p3.x,
      y: p3.y,
      teeth: 22,
      pitchR: (mod * 22) / 2,
      ratio: -(g1.teeth / 22) * g1.ratio,
      phase: Math.PI / 22,
      spokes: 5,
      accent: 'copper',
    };

    const g4 = {
      x: width < 640 ? width + 26 : width * 0.92,
      y: height * 0.72,
      teeth: 38,
      pitchR: (mod * 38) / 2,
      ratio: -0.82,
      phase: 0.14,
      spokes: 8,
      accent: 'silver',
    };

    const p5 = meshedPos(g4, 18, -142);
    const g5 = {
      x: p5.x,
      y: p5.y,
      teeth: 18,
      pitchR: (mod * 18) / 2,
      ratio: -(g4.teeth / 18) * g4.ratio,
      phase: Math.PI / 18 - 0.08,
      spokes: 4,
      accent: 'cyan',
    };

    const p6 = meshedPos(g5, 12, -88);
    const g6 = {
      x: p6.x,
      y: p6.y,
      teeth: 12,
      pitchR: (mod * 12) / 2,
      ratio: -(g5.teeth / 12) * g5.ratio,
      phase: Math.PI / 12,
      spokes: 3,
      accent: 'copper',
    };

    gears = [g1, g2, g3, g4, g5, g6].map((g) => ({
      ...g,
      spriteDark: bakeGearSprite(g, PALETTES.dark),
      spriteLight: bakeGearSprite(g, PALETTES.light),
    }));
  }

  /* ------------------------------------------------------------------------
     2. ZERO-REFLOW SEQUENTIAL GARLAND PROGRESS BAR (1 -> 2 -> ... -> N)
     ------------------------------------------------------------------------ */
  function updateGarland(progress) {
    const total = garlandBulbs.length;
    if (!total) return;

    const visibleCount = width <= 640 ? Math.min(12, total) : total;
    // Bulb 1 lights at top, then each bulb illuminates sequentially down to 100% (and extinguishes back up!)
    const litCount = Math.max(1, Math.min(visibleCount, Math.round(progress * (visibleCount - 1)) + 1));
    if (litCount === prevLitCount) return;

    prevLitCount = litCount;
    for (let i = 0; i < visibleCount; i++) {
      const bulb = garlandBulbs[i];
      const isLit = i < litCount;
      const isLead = i === litCount - 1;
      bulb.classList.toggle('is-lit', isLit);
      bulb.classList.toggle('is-lead', isLead);
    }
  }

  /* ------------------------------------------------------------------------
     3. ULTRA-FAST BLIT FRAME + AUTO IDLE SLEEP (0% CPU WHEN STOPPED)
     ------------------------------------------------------------------------ */
  function readScrollProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(1, (window.scrollY || 0) / maxScroll));
  }

  function paintFrame(masterAngle, isLight) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const palette = isLight ? PALETTES.light : PALETTES.dark;

    // Minimalist axle linkages
    if (gears.length >= 6) {
      ctx.beginPath();
      ctx.moveTo(gears[0].x, gears[0].y);
      ctx.lineTo(gears[1].x, gears[1].y);
      ctx.moveTo(gears[0].x, gears[0].y);
      ctx.lineTo(gears[2].x, gears[2].y);
      ctx.moveTo(gears[3].x, gears[3].y);
      ctx.lineTo(gears[4].x, gears[4].y);
      ctx.moveTo(gears[4].x, gears[4].y);
      ctx.lineTo(gears[5].x, gears[5].y);
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = palette.pitchLine;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 6 hardware-accelerated drawImage calls
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i];
      const sp = isLight ? g.spriteLight : g.spriteDark;
      const angle = masterAngle * g.ratio + g.phase;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(angle);
      ctx.drawImage(sp.canvas, -sp.half, -sp.half, sp.full, sp.full);
      ctx.restore();
    }
  }

  function step(ts) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.04, (ts - lastTs) / 1000);
    lastTs = ts;

    const isLight = headerEl?.getAttribute('data-theme') === 'light';

    // Spring-damped flywheel physics
    const stiffness = 74;
    const damping = 14.5;
    const diff = targetProgress - currentProgress;
    angularVelocity += (diff * stiffness - angularVelocity * damping) * dt;
    currentProgress += angularVelocity * dt;

    const masterAngle = currentProgress * Math.PI * 7.0;
    paintFrame(masterAngle, isLight);
    updateGarland(currentProgress);

    if (angleReadout) {
      const deg = Math.round((((masterAngle * 180) / Math.PI) % 360) + 360) % 360;
      if (deg !== prevDeg) {
        prevDeg = deg;
        angleReadout.textContent = `${String(deg).padStart(3, '0')}°`;
      }
    }

    lastLightState = isLight;

    // Auto-sleep when settled -> 0% idle CPU/GPU!
    const settled = Math.abs(diff) < 0.00025 && Math.abs(angularVelocity) < 0.00025;
    if (settled || prefersReduced) {
      currentProgress = targetProgress;
      angularVelocity = 0;
      paintFrame(currentProgress * Math.PI * 7.0, isLight);
      updateGarland(currentProgress);
      rafId = null;
      lastTs = 0;
      return;
    }

    rafId = window.requestAnimationFrame(step);
  }

  function wake() {
    if (prefersReduced) {
      currentProgress = targetProgress;
      const isLight = headerEl?.getAttribute('data-theme') === 'light';
      paintFrame(currentProgress * Math.PI * 7.0, isLight);
      updateGarland(currentProgress);
      return;
    }
    if (!rafId && !document.hidden) {
      lastTs = 0;
      rafId = window.requestAnimationFrame(step);
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    // Cap DPR to 1.5 on mobile for ultra-fast GPU blitting with sharp edges
    dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);

    if (canvas && ctx) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGearTrain();
    }

    targetProgress = readScrollProgress();
    currentProgress = targetProgress;
    prevLitCount = -1;
    const isLight = headerEl?.getAttribute('data-theme') === 'light';
    paintFrame(currentProgress * Math.PI * 7.0, isLight);
    updateGarland(currentProgress);
  }

  // Bind to Framer Motion's Motion.scroll() + passive scroll fallback
  if (window.Motion && typeof window.Motion.scroll === 'function') {
    window.Motion.scroll((progress) => {
      targetProgress = typeof progress === 'number' ? progress : readScrollProgress();
      wake();
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      targetProgress = readScrollProgress();
      wake();
    },
    { passive: true }
  );

  // Repaint instantly if navbar theme flips while idle
  if (headerEl && 'MutationObserver' in window) {
    new MutationObserver(() => {
      const isLight = headerEl.getAttribute('data-theme') === 'light';
      if (isLight !== lastLightState) {
        lastLightState = isLight;
        paintFrame(currentProgress * Math.PI * 7.0, isLight);
      }
    }).observe(headerEl, { attributes: true, attributeFilter: ['data-theme'] });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      targetProgress = readScrollProgress();
      wake();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  });

  resize();
})();
