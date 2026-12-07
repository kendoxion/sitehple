/* ==========================================================================
   ХПЛЕ // Precision Mechanical Scroll-Driven Gear Train Engine
   Mathematically Meshed Involute-Style Gears + Motion.scroll() Fluid Flywheel
   ========================================================================== */

(function initMechanicalGears() {
  'use strict';

  const canvas = document.getElementById('mechanical-gears-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const angleReadout = document.getElementById('mech-angle-readout');
  const progressBar = document.getElementById('scroll-progress-bar');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;

  // Fluid flywheel scroll state (target driven by Motion.scroll / scrollY, damped via spring inertia)
  let targetProgress = 0;
  let currentProgress = 0;
  let angularVelocity = 0;
  let idleDrift = 0;
  let lastTs = 0;
  let isLightTheme = false;

  // Compute exact gear clusters relative to viewport dimensions
  let gears = [];

  function buildGearTrain() {
    const scale = width < 640 ? 0.62 : width < 1024 ? 0.82 : 1;
    const mod = 9.4 * scale; // shared gear module guarantees exact tooth-pitch meshing!

    // Helper: center distance between meshed gears = mod * (z1 + z2) / 2
    function meshedPos(parent, teeth, angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      const dist = (mod * (parent.teeth + teeth)) / 2;
      return {
        x: parent.x + Math.cos(rad) * dist,
        y: parent.y + Math.sin(rad) * dist,
      };
    }

    // --- CLUSTER A: Left Upper Electromechanical Drive Train ---
    const g1 = {
      x: width < 640 ? -24 : width * 0.08,
      y: height * 0.28,
      teeth: 32,
      pitchR: (mod * 32) / 2,
      ratio: 1.0,
      phase: 0,
      spokes: 6,
      accent: 'cyan',
      style: 'machined',
    };

    const p2 = meshedPos(g1, 16, -34);
    const g2 = {
      x: p2.x,
      y: p2.y,
      teeth: 16,
      pitchR: (mod * 16) / 2,
      ratio: -(g1.teeth / 16) * g1.ratio,
      phase: Math.PI / 16, // half-tooth phase interlock
      spokes: 4,
      accent: 'silver',
      style: 'pinion',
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
      style: 'machined',
    };

    // --- CLUSTER B: Right Lower Flywheel & Planetary Train ---
    const g4 = {
      x: width < 640 ? width + 26 : width * 0.92,
      y: height * 0.72,
      teeth: 38,
      pitchR: (mod * 38) / 2,
      ratio: -0.82,
      phase: 0.14,
      spokes: 8,
      accent: 'silver',
      style: 'flywheel',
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
      style: 'pinion',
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
      style: 'pinion',
    };

    gears = [g1, g2, g3, g4, g5, g6];
  }

  /* ------------------------------------------------------------------------
     Precision Gear Drawing (Involute-Style Profile + Cutout Spokes + Bearing)
     ------------------------------------------------------------------------ */
  function drawGear(g, masterAngle, palette) {
    const teeth = g.teeth;
    const pitchR = g.pitchR;
    const addendum = pitchR / teeth * 1.95;
    const dedendum = pitchR / teeth * 2.3;
    const outerR = pitchR + addendum;
    const rootR = Math.max(12, pitchR - dedendum);
    const rimInnerR = rootR * 0.80;
    const hubR = rootR * 0.30;

    const angle = masterAngle * g.ratio + g.phase;

    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(angle);

    // 1. Precision Tooth Profile Path
    const step = (Math.PI * 2) / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const aRoot1 = a0 + step * 0.08;
      const aTip1 = a0 + step * 0.22;
      const aTip2 = a0 + step * 0.48;
      const aRoot2 = a0 + step * 0.62;

      const x0 = Math.cos(a0) * rootR;
      const y0 = Math.sin(a0) * rootR;
      if (i === 0) ctx.moveTo(x0, y0);
      else ctx.lineTo(x0, y0);

      ctx.lineTo(Math.cos(aRoot1) * rootR, Math.sin(aRoot1) * rootR);
      ctx.lineTo(Math.cos(aTip1) * outerR, Math.sin(aTip1) * outerR);
      ctx.lineTo(Math.cos(aTip2) * outerR, Math.sin(aTip2) * outerR);
      ctx.lineTo(Math.cos(aRoot2) * rootR, Math.sin(aRoot2) * rootR);
    }
    ctx.closePath();

    ctx.fillStyle = palette.fill;
    ctx.fill();
    ctx.strokeStyle = g.accent === 'cyan'
      ? palette.strokeCyan
      : g.accent === 'copper'
        ? palette.strokeCopper
        : palette.strokeMain;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 2. Pitch Circle (CAD reference hairline)
    ctx.beginPath();
    ctx.arc(0, 0, pitchR, 0, Math.PI * 2);
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = palette.pitchLine;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Inner Machined Rim Ring
    ctx.beginPath();
    ctx.arc(0, 0, rimInnerR, 0, Math.PI * 2);
    ctx.strokeStyle = palette.strokeInner;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // 4. Skeletonized Radial Spokes & Bolt Holes
    const spokes = g.spokes;
    const spokeStep = (Math.PI * 2) / spokes;
    for (let s = 0; s < spokes; s++) {
      const sa = s * spokeStep;
      const x1 = Math.cos(sa) * hubR;
      const y1 = Math.sin(sa) * hubR;
      const x2 = Math.cos(sa) * rimInnerR;
      const y2 = Math.sin(sa) * rimInnerR;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = palette.spoke;
      ctx.lineWidth = Math.max(1.5, pitchR * 0.045);
      ctx.stroke();

      // Weight-reduction bolt circle between spokes
      const midA = sa + spokeStep * 0.5;
      const midR = (hubR + rimInnerR) * 0.52;
      const holeR = Math.max(3, (rimInnerR - hubR) * 0.16);
      if (rimInnerR - hubR > 18) {
        ctx.beginPath();
        ctx.arc(Math.cos(midA) * midR, Math.sin(midA) * midR, holeR, 0, Math.PI * 2);
        ctx.strokeStyle = palette.strokeInner;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    // 5. Center Bearing & Axle Keyway
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Math.PI * 2);
    ctx.fillStyle = palette.hubFill;
    ctx.fill();
    ctx.strokeStyle = g.accent === 'copper' ? palette.strokeCopper : palette.strokeCyan;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Inner bearing axle hole
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, hubR * 0.42), 0, Math.PI * 2);
    ctx.strokeStyle = palette.strokeMain;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Calibration vernier tick mark on rim (makes rotation clearly legible!)
    ctx.beginPath();
    ctx.moveTo(rimInnerR * 0.92, 0);
    ctx.lineTo(rootR * 0.98, 0);
    ctx.strokeStyle = g.accent === 'copper' ? palette.accentCopper : palette.accentCyan;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  function drawConnectingLinkage(gA, gB, palette) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(gA.x, gA.y);
    ctx.lineTo(gB.x, gB.y);
    ctx.setLineDash([3, 6]);
    ctx.strokeStyle = palette.pitchLine;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function getPalette() {
    if (isLightTheme) {
      return {
        fill: 'rgba(15, 23, 42, 0.035)',
        hubFill: 'rgba(244, 245, 247, 0.72)',
        strokeMain: 'rgba(15, 23, 42, 0.17)',
        strokeInner: 'rgba(15, 23, 42, 0.11)',
        strokeCyan: 'rgba(0, 110, 125, 0.30)',
        strokeCopper: 'rgba(196, 59, 8, 0.28)',
        spoke: 'rgba(15, 23, 42, 0.08)',
        pitchLine: 'rgba(15, 23, 42, 0.09)',
        accentCyan: 'rgba(0, 110, 125, 0.65)',
        accentCopper: 'rgba(196, 59, 8, 0.65)',
      };
    }
    return {
      fill: 'rgba(255, 255, 255, 0.024)',
      hubFill: 'rgba(9, 10, 15, 0.72)',
      strokeMain: 'rgba(248, 250, 252, 0.16)',
      strokeInner: 'rgba(248, 250, 252, 0.09)',
      strokeCyan: 'rgba(0, 229, 255, 0.28)',
      strokeCopper: 'rgba(255, 90, 31, 0.26)',
      spoke: 'rgba(248, 250, 252, 0.065)',
      pitchLine: 'rgba(148, 163, 184, 0.10)',
      accentCyan: 'rgba(0, 229, 255, 0.75)',
      accentCopper: 'rgba(255, 90, 31, 0.75)',
    };
  }

  /* ------------------------------------------------------------------------
     Spring-Damped Flywheel Render Loop
     ------------------------------------------------------------------------ */
  function readScrollProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(1, (window.scrollY || 0) / maxScroll));
  }

  function render(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    // Detect active theme polarity from header attribute
    const header = document.getElementById('site-header');
    isLightTheme = header?.getAttribute('data-theme') === 'light';

    // Fluid spring physics toward target scroll progress (mechanical flywheel feel!)
    const stiffness = 68;
    const damping = 13;
    const force = (targetProgress - currentProgress) * stiffness;
    angularVelocity += (force - angularVelocity * damping) * dt;
    currentProgress += angularVelocity * dt;

    // Tiny subtle idle mechanical clockwork creep (0.015 rad/s) when not reduced-motion
    if (!prefersReduced) {
      idleDrift += dt * 0.025;
    }

    // Full page scroll = 3.5 full rotations (1260 degrees) of the main drive wheel!
    const masterAngle = currentProgress * Math.PI * 7.0 + idleDrift;

    ctx.clearRect(0, 0, width, height);
    const palette = getPalette();

    // Subtle CAD axle linkage lines
    if (gears.length >= 6) {
      drawConnectingLinkage(gears[0], gears[1], palette);
      drawConnectingLinkage(gears[0], gears[2], palette);
      drawConnectingLinkage(gears[3], gears[4], palette);
      drawConnectingLinkage(gears[4], gears[5], palette);
    }

    for (let i = 0; i < gears.length; i++) {
      drawGear(gears[i], masterAngle, palette);
    }

    // Update top scroll progress hairline & mechanical degree readout
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, currentProgress)).toFixed(4)})`;
    }
    if (angleReadout) {
      const deg = Math.round(((masterAngle * 180) / Math.PI) % 360 + 360) % 360;
      angleReadout.textContent = `${String(deg).padStart(3, '0')}°`;
    }

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(render);
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildGearTrain();
    if (prefersReduced) {
      targetProgress = readScrollProgress();
      currentProgress = targetProgress;
      render(performance.now());
    }
  }

  // Wire directly to Framer Motion's Motion.scroll() when available + native scroll fallback
  if (window.Motion && typeof window.Motion.scroll === 'function') {
    window.Motion.scroll((progress) => {
      targetProgress = typeof progress === 'number' ? progress : readScrollProgress();
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      targetProgress = readScrollProgress();
      if (prefersReduced) {
        currentProgress = targetProgress;
        render(performance.now());
      }
    },
    { passive: true }
  );

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  });

  resize();
  targetProgress = readScrollProgress();
  currentProgress = targetProgress;

  if (!prefersReduced) {
    rafId = window.requestAnimationFrame(render);
  } else {
    render(performance.now());
  }
})();
