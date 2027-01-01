/**
 * Arcane Phonics Grimoire - Exquisite Arcane VFX Engine 2.0
 * Features:
 * - Additive luminous blending ('lighter') for true radiant magic glow
 * - Multi-layered counter-rotating Sacred Geometry Magic Circles (hexagram/octagram + rune ticks)
 * - Silky Bezier dual-helix energy ribbons with comet tails & anamorphic arrival flares
 * - Quadratic-curve 4-point diamond stars & swirling golden stardust motes
 * - Living Magic-E continuous energy stream between silent 'e' and vowel
 * - Subtle cosmic shooting stars & lightweight pointer fairy-dust trails
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let running = false;
  let reducedMotion = false;
  let lastFrameTs = 0;
  let nextShootingStarAt = 0;

  const ambientParticles = [];
  const shootingStars = [];
  const magicCircles = [];
  const burstParticles = [];
  const shootingBeams = [];
  const flares = [];
  const ripples = [];

  // Persistent living Magic-E stream coordinates (viewport space)
  let magicEStream = null; // { x1, y1, cx, cy, x2, y2, t, moteTimer }

  // Persistent ambient morphed-card targets (cards whose sound differs from default!)
  let morphedTargets = []; // [{ el, kind: 'consonant' | 'schwa' }]
  let morphEmitTimer = 0;

  const RUNE_GLYPHS = ['✦', '✧', '⋆', '⊹', '✵', '⟡', '◇', '✺'];
  const RING_GLYPHS = ['✦', '⟡', '✧', '☉', '⋆', '☽', '⊹', '✵'];

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedAmbient() {
    ambientParticles.length = 0;
    const area = window.innerWidth * window.innerHeight;
    const count = reducedMotion ? 18 : Math.min(72, Math.floor(area / 20000) + 28);
    const palette = ['#e8cfa0', '#d4b578', '#c8c2b8', '#b89f74', '#c95c50', '#f5efe4'];
    for (let i = 0; i < count; i++) {
      const depth = Math.random(); // 0 = far/tiny, 1 = close/bright
      const isDiamond = depth > 0.78;
      ambientParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isDiamond ? (Math.random() * 2.4 + 2.2) : (0.5 + depth * 1.5),
        vx: (Math.random() - 0.5) * (0.08 + depth * 0.16),
        vy: -(0.05 + depth * 0.22),
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.006 + Math.random() * 0.01,
        alpha: 0.16 + depth * 0.42,
        twinkleSpeed: 0.012 + Math.random() * 0.025,
        twinklePhase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        isDiamond
      });
    }
  }

  // Graceful curved 4-point diamond star (anime / luxury fantasy starlight)
  function drawCurvedStar(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    const ctrl = r * 0.18;
    c.beginPath();
    c.moveTo(0, -r);
    c.quadraticCurveTo(ctrl, -ctrl, r, 0);
    c.quadraticCurveTo(ctrl, ctrl, 0, r);
    c.quadraticCurveTo(-ctrl, ctrl, -r, 0);
    c.quadraticCurveTo(-ctrl, -ctrl, 0, -r);
    c.closePath();
    c.fill();
    c.restore();
  }

  // Anamorphic cross flare with soft radial core
  function drawFlare(c, x, y, r, color, alpha, rot) {
    if (alpha <= 0.01 || r <= 0.5) return;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.globalAlpha = Math.max(0, Math.min(1, alpha));

    // Soft radial bloom
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();

    // Horizontal & vertical luminous needle rays
    const drawRay = (len, thick) => {
      const rg = c.createLinearGradient(-len, 0, len, 0);
      rg.addColorStop(0, 'rgba(255,255,255,0)');
      rg.addColorStop(0.42, color);
      rg.addColorStop(0.5, '#ffffff');
      rg.addColorStop(0.58, color);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = rg;
      c.beginPath();
      c.ellipse(0, 0, len, thick, 0, 0, Math.PI * 2);
      c.fill();
    };

    drawRay(r * 1.65, Math.max(1.2, r * 0.065));
    c.rotate(Math.PI / 2);
    drawRay(r * 1.25, Math.max(1.0, r * 0.055));
    c.restore();
  }

  // Sacred Geometry Polygon Star (Hexagram / Octagram)
  function drawInscribedStar(c, radius, sides, offsetAngle) {
    c.beginPath();
    for (let i = 0; i <= sides; i++) {
      const a = offsetAngle + (i * Math.PI * 2) / sides;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.stroke();
  }

  // Draw a complete multi-layered rotating Arcane Magic Circle
  function drawMagicCircle(c, mc) {
    const progress = mc.age / mc.duration;
    // Smooth ease-out expansion + graceful fade-in & fade-out
    const easeOut = 1 - Math.pow(1 - Math.min(1, progress * 1.45), 3);
    const r = mc.startR + (mc.maxR - mc.startR) * easeOut;

    let alpha;
    if (progress < 0.16) {
      alpha = (progress / 0.16) * mc.peakAlpha;
    } else {
      alpha = Math.pow(1 - (progress - 0.16) / 0.84, 1.55) * mc.peakAlpha;
    }
    if (alpha <= 0.008) return;

    c.save();
    c.translate(mc.x, mc.y);
    c.globalAlpha = alpha;

    // 1. Soft center volumetric aura
    const aura = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.15);
    aura.addColorStop(0, mc.coreColor);
    aura.addColorStop(0.45, mc.softColor);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, r * 1.15, 0, Math.PI * 2);
    c.fill();

    // 2. Outer rotating ring + astrological degree ticks
    c.save();
    c.rotate(mc.rotOuter);
    c.strokeStyle = mc.color;
    c.lineWidth = mc.lineWidth;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();

    c.lineWidth = mc.lineWidth * 0.65;
    c.globalAlpha = alpha * 0.72;
    c.beginPath();
    c.arc(0, 0, r * 0.91, 0, Math.PI * 2);
    c.stroke();

    // Fine compass notches between outer & double ring
    const tickCount = mc.detailed ? 24 : 12;
    for (let t = 0; t < tickCount; t++) {
      const a = (t * Math.PI * 2) / tickCount;
      const major = t % 3 === 0;
      const rIn = r * (major ? 0.87 : 0.91);
      const rOut = r * (major ? 1.04 : 1.0);
      c.beginPath();
      c.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      c.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      c.stroke();
    }

    // Orbiting arcane glyphs along the outer ring (for grand circles)
    if (mc.detailed && r > 44) {
      c.fillStyle = '#fffbeb';
      c.font = `${Math.max(8, Math.round(r * 0.09))}px serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let g = 0; g < RING_GLYPHS.length; g++) {
        const a = (g * Math.PI * 2) / RING_GLYPHS.length;
        const gx = Math.cos(a) * (r * 0.955);
        const gy = Math.sin(a) * (r * 0.955);
        c.save();
        c.translate(gx, gy);
        c.rotate(a + Math.PI / 2);
        c.fillText(RING_GLYPHS[g], 0, 0);
        c.restore();
      }
    }
    c.restore();

    // 3. Counter-rotating Sacred Geometry Star (Hexagram or Octagram)
    if (mc.detailed) {
      c.save();
      c.rotate(mc.rotInner);
      c.strokeStyle = mc.secondaryColor;
      c.lineWidth = mc.lineWidth * 0.72;
      c.globalAlpha = alpha * 0.82;

      const sides = mc.octagram ? 4 : 3;
      const starR = r * 0.84;
      drawInscribedStar(c, starR, sides, 0);
      drawInscribedStar(c, starR, sides, Math.PI / sides);

      // Inner delicate dashed rune ring
      c.setLineDash([6, 6]);
      c.lineWidth = mc.lineWidth * 0.55;
      c.beginPath();
      c.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }

    c.restore();
  }

  function spawnShootingStar() {
    if (reducedMotion || width < 320) return;
    const fromLeft = Math.random() < 0.65;
    const startX = fromLeft ? Math.random() * width * 0.65 : width * (0.35 + Math.random() * 0.65);
    const startY = Math.random() * height * 0.32;
    const angle = fromLeft ? (0.32 + Math.random() * 0.25) : (Math.PI - 0.32 - Math.random() * 0.25);
    const speed = 7 + Math.random() * 4.5;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 75 + Math.random() * 65,
      alpha: 0,
      life: 0,
      maxLife: 44 + Math.random() * 24,
      color: Math.random() < 0.6 ? '#e8cfa0' : '#d6d1c7'
    });
  }

  function evalQuadBezier(x1, y1, cx, cy, x2, y2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * x1 + 2 * inv * t * cx + t * t * x2,
      y: inv * inv * y1 + 2 * inv * t * cy + t * t * y2,
      tx: 2 * inv * (cx - x1) + 2 * t * (x2 - cx),
      ty: 2 * inv * (cy - y1) + 2 * t * (y2 - cy)
    };
  }

  function tick(ts) {
    if (!running || !ctx) return;
    const dt = lastFrameTs ? Math.min(2.2, (ts - lastFrameTs) / 16.667) : 1;
    lastFrameTs = ts;

    ctx.clearRect(0, 0, width, height);

    // 0. Schedule occasional distant shooting stars
    if (!reducedMotion && ts > nextShootingStarAt) {
      if (nextShootingStarAt > 0) spawnShootingStar();
      nextShootingStarAt = ts + 5200 + Math.random() * 5800;
    }

    // 1. Ambient Dreamy Starfield (normal blend for subtle depth)
    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.swayPhase += p.swaySpeed * dt;
      p.x += (p.vx + Math.sin(p.swayPhase) * 0.08) * dt;
      p.y += p.vy * dt;
      p.twinklePhase += p.twinkleSpeed * dt;

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      const twinkle = 0.45 + 0.55 * Math.sin(p.twinklePhase);
      const a = p.alpha * twinkle;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.isDiamond) {
        drawCurvedStar(ctx, p.x, p.y, p.r * (0.85 + 0.3 * twinkle), p.twinklePhase * 0.15);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Switch to ADDITIVE ('lighter') blending for all radiant arcane magic layers!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 2. Distant Cosmic Shooting Stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life += dt;
      const prog = s.life / s.maxLife;
      if (prog >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      const alpha = prog < 0.2 ? (prog / 0.2) * 0.55 : (1 - (prog - 0.2) / 0.8) * 0.55;
      const mag = Math.hypot(s.vx, s.vy) || 1;
      const tailX = s.x - (s.vx / mag) * s.len;
      const tailY = s.y - (s.vy / mag) * s.len;

      const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.75, s.color);
      grad.addColorStop(1, '#ffffff');

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      drawCurvedStar(ctx, s.x, s.y, 4.2, 0);
      ctx.restore();
    }

    // 3. Living Magic-E Continuous Energy Stream (silent 'e' -> vowel!)
    if (magicEStream && !reducedMotion) {
      magicEStream.t += 0.014 * dt;
      if (magicEStream.t > 1) {
        magicEStream.t -= 1;
        // Gentle arrival pulse on the boosted vowel
        flares.push({
          x: magicEStream.x2,
          y: magicEStream.y2,
          r: 18,
          maxR: 26,
          alpha: 0.65,
          decay: 0.045,
          color: '#e5c88c',
          rot: Math.random() * 0.6
        });
      }
      const pt = evalQuadBezier(
        magicEStream.x1, magicEStream.y1,
        magicEStream.cx, magicEStream.cy,
        magicEStream.x2, magicEStream.y2,
        magicEStream.t
      );

      // Draw luminous moving comet segment along the arc
      const trailSteps = 10;
      for (let k = 0; k < trailSteps; k++) {
        const tt = Math.max(0, magicEStream.t - k * 0.016);
        const tp = evalQuadBezier(
          magicEStream.x1, magicEStream.y1,
          magicEStream.cx, magicEStream.cy,
          magicEStream.x2, magicEStream.y2,
          tt
        );
        const frac = 1 - k / trailSteps;
        ctx.save();
        ctx.globalAlpha = frac * 0.68;
        ctx.fillStyle = k < 3 ? '#fffaf0' : (k < 6 ? '#e5c88c' : '#b8322a');
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 1.5 + frac * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawFlare(ctx, pt.x, pt.y, 13, '#e5c88c', 0.72, magicEStream.t * 4);

      // Shed tiny floating golden fairy dust off the stream
      magicEStream.moteTimer = (magicEStream.moteTimer || 0) + dt;
      if (magicEStream.moteTimer >= 4.5) {
        magicEStream.moteTimer = 0;
        burstParticles.push({
          x: pt.x + (Math.random() - 0.5) * 6,
          y: pt.y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -0.35 - Math.random() * 0.45,
          size: 2.2 + Math.random() * 2.4,
          alpha: 0.85,
          life: 0,
          maxLife: 30 + Math.random() * 18,
          color: Math.random() < 0.65 ? '#e5c88c' : '#c95c50',
          shape: 'diamond',
          gravity: -0.004,
          drag: 0.985,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.08,
          swirlPhase: Math.random() * Math.PI * 2,
          swirlAmp: 0.14
        });
      }
    }

    // 3b. Subtle Ambient Alchemical Rising Motes on Morphed Pronunciation Cards
    if (morphedTargets.length && !reducedMotion && burstParticles.length < 130) {
      morphEmitTimer += dt;
      if (morphEmitTimer >= 22) {
        morphEmitTimer = 0;
        const pick = morphedTargets[Math.floor(Math.random() * morphedTargets.length)];
        if (pick && pick.el && document.body.contains(pick.el)) {
          const rect = pick.el.getBoundingClientRect();
          if (rect.width > 0 && rect.bottom > 0 && rect.top < height) {
            const isSchwa = pick.kind === 'schwa';
            const colors = isSchwa
              ? ['#e4dfd7', '#bfb8ad', '#9a9389']
              : ['#e5c88c', '#f5e7c8', '#c95248', '#d4b578'];
            burstParticles.push({
              x: rect.left + rect.width * (0.16 + Math.random() * 0.68),
              y: rect.top + rect.height * (0.25 + Math.random() * 0.55),
              vx: (Math.random() - 0.5) * 0.32,
              vy: isSchwa ? (-0.28 - Math.random() * 0.3) : (-0.52 - Math.random() * 0.45),
              size: isSchwa ? (2.0 + Math.random() * 1.8) : (2.4 + Math.random() * 2.2),
              alpha: isSchwa ? 0.62 : 0.84,
              life: 0,
              maxLife: 36 + Math.random() * 20,
              color: colors[Math.floor(Math.random() * colors.length)],
              shape: isSchwa ? 'orb' : (Math.random() < 0.72 ? 'diamond' : 'glyph'),
              glyph: RUNE_GLYPHS[Math.floor(Math.random() * RUNE_GLYPHS.length)],
              gravity: -0.004,
              drag: 0.985,
              rot: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 0.08,
              swirlPhase: Math.random() * Math.PI * 2,
              swirlAmp: isSchwa ? 0.16 : 0.22
            });
          }
        }
      }
    }

    // 4. Sacred Geometry Magic Circles
    for (let i = magicCircles.length - 1; i >= 0; i--) {
      const mc = magicCircles[i];
      mc.age += dt;
      mc.rotOuter += mc.rotSpeed * dt;
      mc.rotInner -= mc.rotSpeed * 1.45 * dt;
      if (mc.age >= mc.duration) {
        magicCircles.splice(i, 1);
        continue;
      }
      drawMagicCircle(ctx, mc);
    }

    // 5. Crisp Expanding Light Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.age += dt;
      const prog = rp.age / rp.duration;
      if (prog >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - prog, 3);
      const r = rp.startR + (rp.maxR - rp.startR) * ease;
      const alpha = (1 - prog) * (1 - prog) * rp.alpha;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = Math.max(0.8, rp.lineWidth * (1 - prog * 0.6));
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Silky Dual-Helix Shooting Wand Ribbons
    for (let i = shootingBeams.length - 1; i >= 0; i--) {
      const b = shootingBeams[i];
      b.t += b.speed * dt;

      if (b.t <= 1) {
        const pt = evalQuadBezier(b.x1, b.y1, b.cx, b.cy, b.x2, b.y2, b.t);
        const mag = Math.hypot(pt.tx, pt.ty) || 1;
        const nx = -pt.ty / mag;
        const ny = pt.tx / mag;
        const wave = Math.sin(b.t * Math.PI * 4.5 + b.phase) * (11 * Math.sin(b.t * Math.PI));

        b.trail.push({
          x: pt.x,
          y: pt.y,
          hx: pt.x + nx * wave,
          hy: pt.y + ny * wave
        });
        if (b.trail.length > 20) b.trail.shift();

        // Emit delicate diamond sparks along ribbon
        if (Math.random() < 0.72) {
          burstParticles.push({
            x: pt.x + (Math.random() - 0.5) * 10,
            y: pt.y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 1.1,
            vy: (Math.random() - 0.5) * 1.1 - 0.35,
            size: Math.random() * 3.8 + 2.0,
            alpha: 0.95,
            life: 0,
            maxLife: 24 + Math.random() * 14,
            color: Math.random() < 0.35 ? '#ffffff' : b.color,
            shape: 'diamond',
            gravity: 0.008,
            drag: 0.96,
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.12,
            swirlPhase: Math.random() * Math.PI * 2,
            swirlAmp: 0.18
          });
        }

        // Arrival impact bloom once when crossing t >= 1
        if (b.t >= 1 && !b.impacted) {
          b.impacted = true;
          flares.push({
            x: b.x2,
            y: b.y2,
            r: 10,
            maxR: 42,
            alpha: 0.95,
            decay: 0.055,
            color: b.color,
            rot: Math.random() * Math.PI
          });
          ripples.push({
            x: b.x2,
            y: b.y2,
            startR: 6,
            maxR: 52,
            age: 0,
            duration: 24,
            alpha: 0.75,
            lineWidth: 2,
            color: b.color
          });
        }
      } else {
        // Gracefully retract tail after head arrives
        b.trail.shift();
        if (b.trail.length < 2) {
          shootingBeams.splice(i, 1);
          continue;
        }
      }

      // Render tapered glowing energy ribbon + secondary helix filament
      if (b.trail.length >= 2) {
        for (let k = 1; k < b.trail.length; k++) {
          const p0 = b.trail[k - 1];
          const p1 = b.trail[k];
          const frac = k / b.trail.length;

          // Colored outer glow stroke
          ctx.save();
          ctx.globalAlpha = frac * 0.55;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = frac * 8.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Pure white hot inner core
          ctx.globalAlpha = frac * 0.92;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = frac * 2.6;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Orbiting gold/cyan secondary helix filament
          ctx.globalAlpha = frac * 0.58;
          ctx.strokeStyle = b.helixColor;
          ctx.lineWidth = frac * 2.0;
          ctx.beginPath();
          ctx.moveTo(p0.hx, p0.hy);
          ctx.lineTo(p1.hx, p1.hy);
          ctx.stroke();
          ctx.restore();
        }

        // Head star-flare while traveling
        if (b.t <= 1) {
          const head = b.trail[b.trail.length - 1];
          drawFlare(ctx, head.x, head.y, 18, b.color, 0.95, b.t * 5);
        }
      }
    }

    // 7. Anamorphic Star Flares
    for (let i = flares.length - 1; i >= 0; i--) {
      const f = flares[i];
      f.r += (f.maxR - f.r) * 0.22 * dt;
      f.alpha -= f.decay * dt;
      f.rot += 0.025 * dt;
      if (f.alpha <= 0.01) {
        flares.splice(i, 1);
        continue;
      }
      drawFlare(ctx, f.x, f.y, f.r, f.color, f.alpha, f.rot);
    }

    // 8. Swirling Diamond Stars, Glowing Orbs & Floating Rune Glyphs
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        burstParticles.splice(i, 1);
        continue;
      }

      const prog = p.life / p.maxLife;
      p.swirlPhase += 0.12 * dt;
      p.vx = p.vx * Math.pow(p.drag, dt) + Math.cos(p.swirlPhase) * (p.swirlAmp || 0) * dt;
      p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;

      // Smooth fade-in + shimmering cubic fade-out
      const env = prog < 0.12 ? prog / 0.12 : Math.pow(1 - (prog - 0.12) / 0.88, 1.4);
      const shimmer = 0.72 + 0.28 * Math.sin(p.life * 0.45 + p.swirlPhase);
      const alpha = p.alpha * env * shimmer;
      const scale = prog < 0.15 ? 0.5 + (prog / 0.15) * 0.5 : 1 - (prog - 0.15) * 0.35;
      const sz = p.size * scale;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = p.color;

      if (p.shape === 'diamond') {
        drawCurvedStar(ctx, p.x, p.y, sz * 1.35, p.rot);
        // Tiny white core glint
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.8));
        drawCurvedStar(ctx, p.x, p.y, sz * 0.55, p.rot);
      } else if (p.shape === 'glyph') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * 0.35);
        ctx.font = `${Math.max(9, Math.round(sz * 2.35))}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.glyph, 0, 0);
      } else {
        // Soft glowing orb (no expensive shadowBlur needed with radial gradient!)
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, sz * 1.6);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, p.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore(); // restore normal composite mode

    requestAnimationFrame(tick);
  }

  function getElementCenter(el) {
    if (!el) return { x: width / 2, y: height / 2 };
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      w: rect.width,
      h: rect.height
    };
  }

  function burstAt(x, y, colors, count, spread) {
    if (reducedMotion) return;
    const palette = Array.isArray(colors) ? colors : [colors || '#f6d574'];
    const n = Math.min(64, count || 18);
    const speedMax = spread || 4.0;

    for (let i = 0; i < n; i++) {
      // Distribute angles evenly + slight organic jitter for balanced radial bloom
      const angle = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
      const speed = (0.32 + Math.random() * 0.78) * speedMax;
      const roll = Math.random();
      const shape = roll < 0.16 ? 'glyph' : (roll < 0.68 ? 'diamond' : 'orb');
      burstParticles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.75,
        size: Math.random() * 4.4 + 2.4,
        alpha: 0.95,
        life: 0,
        maxLife: 34 + Math.random() * 24,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape,
        glyph: RUNE_GLYPHS[Math.floor(Math.random() * RUNE_GLYPHS.length)],
        gravity: 0.016,
        drag: 0.955,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.11,
        swirlPhase: Math.random() * Math.PI * 2,
        swirlAmp: 0.16
      });
    }
  }

  function burstAtElement(el, color, count) {
    if (reducedMotion) return;
    const pt = getElementCenter(el);
    const mainColor = '#d8b979';
    burstAt(pt.x, pt.y, [mainColor, '#f6ebd4', '#c95248', '#b8b0a4'], count || 16, 3.6);
    flares.push({
      x: pt.x,
      y: pt.y,
      r: 8,
      maxR: 34,
      alpha: 0.8,
      decay: 0.055,
      color: mainColor,
      rot: Math.random() * 0.5
    });
  }

  // Crisp single-card arcane resonance pulse (tap / flip / speak)
  function runePulse(el, color) {
    if (reducedMotion) return;
    const pt = getElementCenter(el);
    const c = '#d8b979';
    const maxR = Math.min(92, Math.max(54, Math.max(pt.w || 70, pt.h || 70) * 0.68));

    magicCircles.push({
      x: pt.x,
      y: pt.y,
      startR: maxR * 0.38,
      maxR,
      age: 0,
      duration: 34,
      peakAlpha: 0.54,
      lineWidth: 1.35,
      rotOuter: Math.random() * Math.PI,
      rotInner: 0,
      rotSpeed: 0.024,
      color: c,
      secondaryColor: '#f6ebd4',
      coreColor: 'rgba(232, 207, 160, 0.14)',
      softColor: 'rgba(143, 29, 29, 0.06)',
      detailed: false,
      octagram: false
    });

    burstAt(pt.x, pt.y, [c, '#f6ebd4', '#c95248'], 12, 3.2);
    flares.push({
      x: pt.x,
      y: pt.y,
      r: 6,
      maxR: 36,
      alpha: 0.85,
      decay: 0.052,
      color: c,
      rot: Math.random() * Math.PI
    });
  }

  // Signature Alchemical Transmutation burst for context-morphed cards (e.g. ch->/k/, c->/ʃ/, a->/ə/)
  function morphTransmute(el, kind) {
    if (reducedMotion || !el) return;
    const pt = getElementCenter(el);
    const isSchwa = kind === 'schwa';
    const maxR = Math.min(108, Math.max(66, Math.max(pt.w || 80, pt.h || 80) * 0.78));

    // Detailed counter-rotating alchemy circle around the morphed card
    magicCircles.push({
      x: pt.x,
      y: pt.y,
      startR: maxR * 0.34,
      maxR,
      age: 0,
      duration: isSchwa ? 46 : 54,
      peakAlpha: isSchwa ? 0.58 : 0.84,
      lineWidth: 1.65,
      rotOuter: Math.random() * Math.PI,
      rotInner: -Math.random() * Math.PI,
      rotSpeed: isSchwa ? 0.018 : 0.026,
      color: isSchwa ? '#c8c2b8' : '#e5c88c',
      secondaryColor: isSchwa ? '#f0ebe1' : '#c94138',
      coreColor: isSchwa ? 'rgba(200, 194, 184, 0.18)' : 'rgba(229, 200, 140, 0.22)',
      softColor: isSchwa ? 'rgba(154, 147, 137, 0.07)' : 'rgba(143, 29, 29, 0.12)',
      detailed: true,
      octagram: false
    });

    // Ascending helix of transmutation diamond sparks
    const palette = isSchwa
      ? ['#f0ebe1', '#c8c2b8', '#9a9389', '#ffffff']
      : ['#f6ebd4', '#e5c88c', '#c94138', '#d4b578', '#ffffff'];
    const count = isSchwa ? 14 : 20;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const spd = isSchwa ? (1.2 + Math.random() * 1.8) : (1.8 + Math.random() * 2.6);
      burstParticles.push({
        x: pt.x + Math.cos(a) * 14,
        y: pt.y + Math.sin(a) * 14,
        vx: Math.cos(a) * spd * 0.72,
        vy: Math.sin(a) * spd * 0.65 - (isSchwa ? 0.9 : 1.5),
        size: 2.6 + Math.random() * 3.0,
        alpha: 0.94,
        life: 0,
        maxLife: 36 + Math.random() * 20,
        color: palette[i % palette.length],
        shape: isSchwa ? (i % 3 === 0 ? 'diamond' : 'orb') : (i % 4 === 0 ? 'glyph' : 'diamond'),
        glyph: RUNE_GLYPHS[i % RUNE_GLYPHS.length],
        gravity: -0.012,
        drag: 0.96,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.12,
        swirlPhase: a,
        swirlAmp: 0.24
      });
    }

    flares.push({
      x: pt.x,
      y: pt.y,
      r: 8,
      maxR: isSchwa ? 44 : 58,
      alpha: isSchwa ? 0.72 : 0.94,
      decay: 0.042,
      color: isSchwa ? '#d6d1c7' : '#e5c88c',
      rot: Math.random() * Math.PI
    });
  }

  function setMorphedCards(targets) {
    morphedTargets = Array.isArray(targets) ? targets : [];
  }

  // Silky dual-helix Bezier energy ribbon between two elements
  function castBeam(fromEl, toEl, color, arcHeight) {
    if (reducedMotion) return;
    const p1 = getElementCenter(fromEl);
    const p2 = getElementCenter(toEl);
    const arc = arcHeight !== undefined ? arcHeight : 48;
    const cx = (p1.x + p2.x) / 2;
    const cy = Math.min(p1.y, p2.y) - arc;
    const mainColor = '#e5c88c';

    shootingBeams.push({
      x1: p1.x,
      y1: p1.y,
      cx,
      cy,
      x2: p2.x,
      y2: p2.y,
      t: 0,
      speed: 0.058,
      color: mainColor,
      helixColor: '#c94138',
      phase: Math.random() * Math.PI * 2,
      trail: [],
      impacted: false
    });
  }

  // Grand multi-layered Sacred Geometry Magic Circle + Radiant Starburst
  function grandSpellExplosion(el, isRealWord) {
    if (reducedMotion) return;
    const pt = getElementCenter(el);
    const colors = isRealWord
      ? ['#f6ebd4', '#e5c88c', '#c94138', '#d4b578', '#ffffff']
      : ['#d6d1c7', '#b8b0a4', '#e5c88c', '#9a9389', '#ffffff'];

    // 1. Primary Sacred Geometry Alchemy Circle
    magicCircles.push({
      x: pt.x,
      y: pt.y,
      startR: 22,
      maxR: isRealWord ? 185 : 138,
      age: 0,
      duration: isRealWord ? 78 : 58,
      peakAlpha: isRealWord ? 0.85 : 0.64,
      lineWidth: 1.9,
      rotOuter: Math.random() * Math.PI,
      rotInner: Math.random() * Math.PI,
      rotSpeed: 0.015,
      color: isRealWord ? '#e5c88c' : '#b8b0a4',
      secondaryColor: isRealWord ? '#c94138' : '#e5c88c',
      coreColor: isRealWord ? 'rgba(229, 200, 140, 0.22)' : 'rgba(214, 209, 199, 0.16)',
      softColor: isRealWord ? 'rgba(143, 29, 29, 0.10)' : 'rgba(154, 147, 137, 0.07)',
      detailed: true,
      octagram: Boolean(isRealWord)
    });

    // 2. Radiant central cross flare + ripple
    flares.push({
      x: pt.x,
      y: pt.y,
      r: 14,
      maxR: isRealWord ? 94 : 66,
      alpha: 0.96,
      decay: 0.032,
      color: isRealWord ? '#e5c88c' : '#d6d1c7',
      rot: 0
    });

    ripples.push({
      x: pt.x,
      y: pt.y,
      startR: 16,
      maxR: isRealWord ? 220 : 160,
      age: 0,
      duration: 42,
      alpha: 0.68,
      lineWidth: 2.2,
      color: isRealWord ? '#f6ebd4' : '#c8c2b8'
    });

    // 3. Swirling diamond stars & arcane glyphs
    burstAt(pt.x, pt.y, colors, isRealWord ? 44 : 26, isRealWord ? 6.0 : 4.4);

    // 4. Secondary delayed crimson-gold harmonic ring for real words
    if (isRealWord) {
      setTimeout(() => {
        if (!running) return;
        magicCircles.push({
          x: pt.x,
          y: pt.y,
          startR: 14,
          maxR: 135,
          age: 0,
          duration: 62,
          peakAlpha: 0.6,
          lineWidth: 1.5,
          rotOuter: Math.PI / 6,
          rotInner: -Math.PI / 6,
          rotSpeed: -0.02,
          color: '#c94138',
          secondaryColor: '#e5c88c',
          coreColor: 'rgba(184, 50, 42, 0.14)',
          softColor: 'rgba(229, 200, 140, 0.06)',
          detailed: true,
          octagram: false
        });
      }, 130);
    }
  }

  // Cascade golden rune pulses + ribbons across an array of elements (word decompose / shuffle)
  function cascadeElements(els, color) {
    if (reducedMotion || !els || !els.length) return;
    const list = Array.from(els).filter(Boolean);
    const mainColor = color || '#f6d574';
    list.forEach((el, idx) => {
      setTimeout(() => {
        if (!running) return;
        runePulse(el, idx % 2 === 0 ? mainColor : '#38bdf8');
        if (idx > 0) {
          castBeam(list[idx - 1], el, mainColor, 34);
        }
      }, idx * 75);
    });
  }

  // Living Magic-E stream control (viewport coordinates)
  function setMagicEArc(x1, y1, cx, cy, x2, y2) {
    if (!magicEStream) {
      magicEStream = { x1, y1, cx, cy, x2, y2, t: 0, moteTimer: 0 };
    } else {
      magicEStream.x1 = x1;
      magicEStream.y1 = y1;
      magicEStream.cx = cx;
      magicEStream.cy = cy;
      magicEStream.x2 = x2;
      magicEStream.y2 = y2;
    }
  }

  function clearMagicEArc() {
    magicEStream = null;
  }

  // Subtle interactive pointer fairy-dust trail
  function bindPointerTrail() {
    let lastX = -999;
    let lastY = -999;
    let lastTs = 0;

    window.addEventListener('pointermove', (e) => {
      if (reducedMotion || !running) return;
      if (e.pointerType === 'touch' && e.pressure === 0) return;
      const now = performance.now();
      if (now - lastTs < 36) return;
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dist < 26) return;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTs = now;

      // Only spawn graceful faint fairy dust (capped to stay ultra-smooth)
      if (burstParticles.length > 140) return;
      const colors = ['#e5c88c', '#d6d1c7', '#c95248'];
      burstParticles.push({
        x: e.clientX + (Math.random() - 0.5) * 6,
        y: e.clientY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.35 - Math.random() * 0.45,
        size: 1.9 + Math.random() * 2.1,
        alpha: 0.62,
        life: 0,
        maxLife: 24 + Math.random() * 14,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() < 0.65 ? 'diamond' : 'orb',
        gravity: -0.005,
        drag: 0.97,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.09,
        swirlPhase: Math.random() * Math.PI * 2,
        swirlAmp: 0.12
      });
    }, { passive: true });
  }

  function init(canvasId) {
    canvas = document.getElementById(canvasId);
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    const mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = Boolean(mq && mq.matches);
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', (ev) => {
        reducedMotion = ev.matches;
        seedAmbient();
      });
    }

    resize();
    seedAmbient();
    bindPointerTrail();

    window.addEventListener('resize', () => {
      resize();
      seedAmbient();
    });

    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  ns.VFX = {
    init,
    burstAt,
    burstAtElement,
    runePulse,
    morphTransmute,
    setMorphedCards,
    castBeam,
    grandSpellExplosion,
    cascadeElements,
    setMagicEArc,
    clearMagicEArc
  };
})(window.ArcanePhonics);
