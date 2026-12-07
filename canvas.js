/* ==========================================================================
   ХПЛЕ // Hero Generative PCB Topology & Dual-Channel Oscilloscope Canvas
   ========================================================================== */

(function initHeroCanvas() {
  'use strict';

  const canvas = document.getElementById('pcb-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const oscReadout = document.getElementById('osc-freq-readout');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let isPaused = false;
  let lastTime = 0;
  let elapsed = 0;

  // Damped pointer & scroll state
  const pointer = {
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    active: false,
  };

  let scrollProgress = 0;
  let traces = [];
  let nodes = [];
  let pulses = [];

  const COLORS = {
    bg: '#090A0F',
    grid: 'rgba(148, 163, 184, 0.045)',
    traceBase: 'rgba(148, 163, 184, 0.13)',
    traceHighlight: 'rgba(0, 229, 255, 0.42)',
    nodeStroke: 'rgba(148, 163, 184, 0.28)',
    cyan: '#00E5FF',
    copper: '#FF5A1F',
  };

  /* ------------------------------------------------------------------------
     Deterministic-feeling octilinear (0/45/90 deg) PCB trace generator
     ------------------------------------------------------------------------ */
  function buildTopology() {
    traces = [];
    nodes = [];
    pulses = [];

    const step = width < 768 ? 44 : 58;
    const cols = Math.ceil(width / step) + 1;
    const rows = Math.ceil(height / step) + 1;
    const traceCount = width < 768 ? 18 : 34;

    // 8-way directions favoring horizontal/vertical with clean 45-degree jogs
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: 1, dy: -1 },
      { dx: -1, dy: 1 },
      { dx: -1, dy: -1 },
    ];

    for (let i = 0; i < traceCount; i++) {
      // Distribute traces toward left/right/edges while keeping center breathable for H1
      const edgeBias = i % 3 !== 0;
      let gx;
      if (edgeBias) {
        gx = i % 2 === 0
          ? Math.floor(Math.random() * Math.max(3, cols * 0.36))
          : Math.floor(cols * 0.64 + Math.random() * Math.max(3, cols * 0.36));
      } else {
        gx = Math.floor(Math.random() * cols);
      }
      let gy = Math.floor(Math.random() * rows);

      const points = [{ x: gx * step, y: gy * step }];
      const segments = 3 + Math.floor(Math.random() * 5);
      let prevDirIdx = Math.floor(Math.random() * 4);

      for (let s = 0; s < segments; s++) {
        // Alternate orthogonal and occasional 45-degree chamfer jogs
        let dirIdx;
        if (s % 2 === 1 && Math.random() > 0.45) {
          dirIdx = 4 + Math.floor(Math.random() * 4);
        } else {
          dirIdx = Math.floor(Math.random() * 4);
          if (dirIdx === (prevDirIdx ^ 1)) dirIdx = (dirIdx + 2) % 4;
        }
        prevDirIdx = dirIdx;

        const dir = dirs[dirIdx];
        const len = dirIdx >= 4 ? 1 : 1 + Math.floor(Math.random() * 3);
        gx = Math.max(0, Math.min(cols, gx + dir.dx * len));
        gy = Math.max(0, Math.min(rows, gy + dir.dy * len));

        const nx = gx * step;
        const ny = gy * step;
        const last = points[points.length - 1];
        if (nx !== last.x || ny !== last.y) {
          points.push({ x: nx, y: ny });
        }
      }

      if (points.length < 2) continue;

      // Precompute cumulative segment lengths for constant-speed pulse travel
      const segLengths = [];
      let totalLength = 0;
      for (let p = 0; p < points.length - 1; p++) {
        const dx = points[p + 1].x - points[p].x;
        const dy = points[p + 1].y - points[p].y;
        const dist = Math.hypot(dx, dy);
        segLengths.push(dist);
        totalLength += dist;
      }

      if (totalLength < step * 1.4) continue;

      const isCopper = i % 5 === 0;
      traces.push({
        points,
        segLengths,
        totalLength,
        isCopper,
      });

      // Terminal vias / IC pads
      nodes.push({
        x: points[0].x,
        y: points[0].y,
        r: Math.random() > 0.7 ? 4.2 : 2.6,
        isIC: Math.random() > 0.84,
        isCopper,
      });

      const endPt = points[points.length - 1];
      nodes.push({
        x: endPt.x,
        y: endPt.y,
        r: Math.random() > 0.7 ? 4.2 : 2.6,
        isIC: false,
        isCopper,
      });

      // Attach moving signal pulses to trace
      const pulseCount = Math.random() > 0.55 ? 2 : 1;
      for (let k = 0; k < pulseCount; k++) {
        pulses.push({
          traceIndex: traces.length - 1,
          progress: Math.random(),
          speed: (0.09 + Math.random() * 0.14) * (step / 58),
          length: 26 + Math.random() * 44,
          color: isCopper ? COLORS.copper : COLORS.cyan,
        });
      }
    }
  }

  function pointAlongTrace(trace, dist) {
    let remaining = Math.max(0, Math.min(trace.totalLength, dist));
    for (let i = 0; i < trace.segLengths.length; i++) {
      const segLen = trace.segLengths[i];
      if (remaining <= segLen || i === trace.segLengths.length - 1) {
        const t = segLen > 0 ? remaining / segLen : 0;
        const a = trace.points[i];
        const b = trace.points[i + 1];
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
        };
      }
      remaining -= segLen;
    }
    return trace.points[0];
  }

  /* ------------------------------------------------------------------------
     Drawing Layers
     ------------------------------------------------------------------------ */
  function drawBackgroundGrid(parallaxY) {
    const gridStep = width < 768 ? 44 : 58;
    const offsetY = (parallaxY * 0.22) % gridStep;

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= width; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = -gridStep; y <= height + gridStep; y += gridStep) {
      const py = Math.floor(y - offsetY) + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
    }
    ctx.stroke();
  }

  function drawTracesAndNodes(parallaxY, mousePx, mousePy) {
    const proximityRadius = 210;

    // 1. Static PCB Copper/Slate Traces
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < traces.length; i++) {
      const tr = traces[i];
      ctx.beginPath();
      for (let p = 0; p < tr.points.length; p++) {
        const pt = tr.points[p];
        const py = pt.y - parallaxY * 0.35;
        if (p === 0) ctx.moveTo(pt.x, py);
        else ctx.lineTo(pt.x, py);
      }

      // Subtle proximity lift near pointer
      let near = false;
      if (pointer.active) {
        for (let p = 0; p < tr.points.length; p++) {
          const dx = tr.points[p].x - mousePx;
          const dy = tr.points[p].y - parallaxY * 0.35 - mousePy;
          if (dx * dx + dy * dy < proximityRadius * proximityRadius) {
            near = true;
            break;
          }
        }
      }

      ctx.strokeStyle = near
        ? (tr.isCopper ? 'rgba(255, 90, 31, 0.34)' : COLORS.traceHighlight)
        : COLORS.traceBase;
      ctx.lineWidth = near ? 1.35 : 1;
      ctx.stroke();
    }

    // 2. Vias & IC Footprints
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const ny = n.y - parallaxY * 0.35;
      if (ny < -30 || ny > height + 30) continue;

      const dx = n.x - mousePx;
      const dy = ny - mousePy;
      const isNear = pointer.active && (dx * dx + dy * dy < proximityRadius * proximityRadius);

      if (n.isIC) {
        ctx.strokeStyle = isNear ? COLORS.cyan : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(n.x - 10, ny - 10, 20, 20);
        ctx.fillStyle = n.isCopper ? COLORS.copper : COLORS.cyan;
        ctx.fillRect(n.x - 2, ny - 2, 4, 4);
      } else {
        ctx.beginPath();
        ctx.arc(n.x, ny, n.r, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.bg;
        ctx.fill();
        ctx.strokeStyle = isNear
          ? (n.isCopper ? COLORS.copper : COLORS.cyan)
          : COLORS.nodeStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    // 3. Running Signal Impulses
    for (let i = 0; i < pulses.length; i++) {
      const pulse = pulses[i];
      const tr = traces[pulse.traceIndex];
      if (!tr) continue;

      const headDist = pulse.progress * tr.totalLength;
      const tailDist = Math.max(0, headDist - pulse.length);
      const head = pointAlongTrace(tr, headDist);
      const tail = pointAlongTrace(tr, tailDist);

      const hy = head.y - parallaxY * 0.35;
      const ty = tail.y - parallaxY * 0.35;

      const grad = ctx.createLinearGradient(tail.x, ty, head.x, hy);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      grad.addColorStop(1, pulse.color);

      ctx.beginPath();
      const steps = 6;
      for (let s = 0; s <= steps; s++) {
        const d = tailDist + ((headDist - tailDist) * s) / steps;
        const pt = pointAlongTrace(tr, d);
        const py = pt.y - parallaxY * 0.35;
        if (s === 0) ctx.moveTo(pt.x, py);
        else ctx.lineTo(pt.x, py);
      }

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.85;
      ctx.stroke();

      // Crisp leading impulse node
      ctx.beginPath();
      ctx.arc(head.x, hy, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = pulse.color;
      ctx.fill();
    }
  }

  function drawOscilloscope(timeSec, parallaxY) {
    const baseY = height * 0.78 - parallaxY * 0.18;
    const attenuation = Math.max(0.15, 1 - scrollProgress * 0.85);
    const pointerModX = (pointer.x - 0.5) * 2.2;
    const pointerModY = (pointer.y - 0.5) * 26;

    // Subtle horizontal oscilloscope baseline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(width, baseY);
    ctx.stroke();

    // Channel 1: Electric Cyan Carrier + Modulated Signal
    ctx.beginPath();
    const stepX = width < 768 ? 5 : 4;
    for (let x = 0; x <= width; x += stepX) {
      const nx = x / width;
      // Gaussian envelope concentrating energy cleanly near horizontal center & pointer X
      const distFromPointer = nx - pointer.x;
      const env = 0.35 + 0.65 * Math.exp(-Math.pow((nx - 0.5) * 2.2, 2));
      const pointerBoost = Math.exp(-Math.pow(distFromPointer * 4.5, 2)) * 18;

      const wave1 = Math.sin(nx * (15 + pointerModX) - timeSec * 2.1) * (20 + pointerBoost);
      const wave2 = Math.sin(nx * 37 + timeSec * 3.4) * 7.5;
      const y = baseY + (wave1 + wave2 + pointerModY * 0.25) * env * attenuation;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(0, 229, 255, ${(0.42 * attenuation).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Channel 2: Technical Copper Secondary Harmonic
    ctx.beginPath();
    for (let x = 0; x <= width; x += stepX * 2) {
      const nx = x / width;
      const env = 0.25 + 0.75 * Math.exp(-Math.pow((nx - 0.5) * 2.6, 2));
      const carrier = Math.sin(nx * 10 - timeSec * 1.35 + 1.1);
      // Softly quantized technical pulse edge
      const shaped = Math.tanh(carrier * 2.4) * 14;
      const y = baseY + 26 + shaped * env * attenuation;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(255, 90, 31, ${(0.28 * attenuation).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  /* ------------------------------------------------------------------------
     Render Loop
     ------------------------------------------------------------------------ */
  function renderFrame(timestamp) {
    if (!isVisible || isPaused) {
      rafId = null;
      return;
    }

    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    if (!prefersReduced) {
      elapsed += dt;
    }

    // Smooth inertia for cursor response
    pointer.x += (pointer.targetX - pointer.x) * 0.08;
    pointer.y += (pointer.targetY - pointer.y) * 0.08;

    const parallaxY = window.scrollY || 0;
    scrollProgress = Math.min(1, parallaxY / Math.max(1, height));

    // Advance signal impulses
    if (!prefersReduced) {
      for (let i = 0; i < pulses.length; i++) {
        pulses[i].progress += pulses[i].speed * dt;
        if (pulses[i].progress > 1.15) {
          pulses[i].progress = -0.05;
        }
      }
    }

    // Clear frame transparently so background mechanical gears show softly beneath PCB traces
    ctx.clearRect(0, 0, width, height);

    drawBackgroundGrid(parallaxY);
    drawTracesAndNodes(parallaxY, pointer.x * width, pointer.y * height);
    drawOscilloscope(elapsed, parallaxY);

    if (!prefersReduced && !isPaused) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  let isSlideActive = true;

  function resize() {
    const host = canvas.closest('.hero-section') || canvas.parentElement;
    const rect = host.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(480, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildTopology();

    if (prefersReduced || isPaused || !isSlideActive) {
      const wasPaused = isPaused;
      isPaused = false;
      renderFrame(performance.now());
      isPaused = wasPaused;
    }
  }

  function tryResume() {
    if (isVisible && isSlideActive && !isPaused && !document.hidden && !rafId && !prefersReduced) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  /* ------------------------------------------------------------------------
     Pointer & Visibility Hooks
     ------------------------------------------------------------------------ */
  let readoutThrottle = 0;

  window.addEventListener('pointermove', (e) => {
    if (!isVisible || isPaused || !isSlideActive) return;
    const rect = canvas.getBoundingClientRect();
    pointer.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    pointer.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    pointer.active = true;

    const now = performance.now();
    if (oscReadout && now - readoutThrottle > 120) {
      readoutThrottle = now;
      const mhz = (2.1 + pointer.targetX * 0.9).toFixed(2);
      const volts = (4.6 + (1 - pointer.targetY) * 0.8).toFixed(1);
      oscReadout.textContent = `${mhz} MHz • ${volts}V`;
    }
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    pointer.active = false;
    pointer.targetX = 0.5;
    pointer.targetY = 0.5;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else {
      tryResume();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 160);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        } else {
          tryResume();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas.closest('.hero-section') || canvas.parentElement);
  }

  window.KPLEHeroCanvas = {
    setPaused(paused) {
      isPaused = Boolean(paused);
      if (isPaused && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        tryResume();
      }
    },
    setSlideActive(active) {
      isSlideActive = Boolean(active);
      if (!isSlideActive && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        tryResume();
      }
    },
  };

  resize();
  if (!prefersReduced) {
    rafId = window.requestAnimationFrame(renderFrame);
  }
})();
