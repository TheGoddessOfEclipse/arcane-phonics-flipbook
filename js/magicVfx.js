/**
 * Arcane Phonics Grimoire - Magical Particle & Spell VFX Canvas Engine
 * Renders ambient starry stardust, drifting runes, localized card-flip sparkles,
 * blending wand trails, and grand spellcasting bursts.
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let running = false;

  const ambientParticles = [];
  const burstParticles = [];
  const shockwaves = [];
  const shootingBeams = [];

  const RUNE_GLYPHS = ['✦', '✧', '⋆', '✺', '✵', '⊹'];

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
    const count = Math.min(68, Math.floor((window.innerWidth * window.innerHeight) / 22000) + 28);
    const palette = ['#fde047', '#c084fc', '#60a5fa', '#38bdf8', '#f472b6', '#ffffff'];
    for (let i = 0; i < count; i++) {
      ambientParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.1 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(Math.random() * 0.35 + 0.08),
        alpha: Math.random() * 0.55 + 0.2,
        twinkleSpeed: Math.random() * 0.025 + 0.008,
        twinklePhase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function drawStar(c, x, y, outerR, innerR, points) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }

  function tick() {
    if (!running || !ctx) return;
    ctx.clearRect(0, 0, width, height);

    // 1. Ambient stardust & fireflies
    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.twinklePhase += p.twinkleSpeed;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      const a = p.alpha * (0.55 + 0.45 * Math.sin(p.twinklePhase));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = p.r * 5;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Shockwave Arcane Rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += sw.speed;
      sw.alpha *= 0.945;
      sw.rotation += 0.025;

      if (sw.alpha < 0.015 || sw.r > sw.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(sw.x, sw.y);
      ctx.rotate(sw.rotation);
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth;
      ctx.shadowBlur = 18;
      ctx.shadowColor = sw.color;

      // Outer dashed arcane ring
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, sw.r, 0, Math.PI * 2);
      ctx.stroke();

      // Inner solid ring
      ctx.setLineDash([]);
      ctx.lineWidth = sw.lineWidth * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, sw.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Shooting Wand Beams
    for (let i = shootingBeams.length - 1; i >= 0; i--) {
      const b = shootingBeams[i];
      b.t += b.speed;
      if (b.t >= 1) {
        shootingBeams.splice(i, 1);
        continue;
      }
      const cx = b.x1 + (b.x2 - b.x1) * b.t;
      const cy = b.y1 + (b.y2 - b.y1) * b.t - Math.sin(b.t * Math.PI) * b.arcHeight;

      // Spawn trail sparks along beam
      for (let k = 0; k < 2; k++) {
        burstParticles.push({
          x: cx + (Math.random() - 0.5) * 8,
          y: cy + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 - 0.3,
          size: Math.random() * 4 + 2,
          alpha: 0.95,
          decay: 0.045,
          color: b.color,
          shape: 'star',
          gravity: 0.02
        });
      }

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 22;
      ctx.shadowColor = b.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Burst sparkles & floating glyphs
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0.01) {
        burstParticles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;

      if (p.shape === 'star') {
        drawStar(ctx, p.x, p.y, p.size, p.size * 0.42, 4);
      } else if (p.shape === 'glyph') {
        ctx.font = `${Math.round(p.size * 2.4)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  function getElementCenter(el) {
    if (!el) return { x: width / 2, y: height / 2 };
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    };
  }

  function burstAt(x, y, colors, count, spread) {
    const palette = Array.isArray(colors) ? colors : [colors || '#fde047'];
    const n = count || 18;
    const speedMax = spread || 4.2;

    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * speedMax + 0.8;
      const isGlyph = Math.random() < 0.22;
      burstParticles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.9,
        size: Math.random() * 5 + 2.5,
        alpha: 1,
        decay: Math.random() * 0.018 + 0.016,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: isGlyph ? 'glyph' : (Math.random() < 0.65 ? 'star' : 'dot'),
        glyph: RUNE_GLYPHS[Math.floor(Math.random() * RUNE_GLYPHS.length)],
        gravity: 0.045
      });
    }
  }

  function burstAtElement(el, color, count) {
    const pt = getElementCenter(el);
    burstAt(pt.x, pt.y, [color || '#fde047', '#ffffff', '#c084fc'], count || 16, 3.8);
  }

  function castBeam(fromEl, toEl, color, arcHeight) {
    const p1 = getElementCenter(fromEl);
    const p2 = getElementCenter(toEl);
    shootingBeams.push({
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      t: 0,
      speed: 0.055,
      color: color || '#fde047',
      arcHeight: arcHeight !== undefined ? arcHeight : 45
    });
  }

  function grandSpellExplosion(el, isRealWord) {
    const pt = getElementCenter(el);
    const colors = isRealWord
      ? ['#fde047', '#fbbf24', '#ffffff', '#38bdf8', '#f472b6']
      : ['#c084fc', '#a78bfa', '#38bdf8', '#e879f9', '#ffffff'];

    burstAt(pt.x, pt.y, colors, isRealWord ? 48 : 32, isRealWord ? 6.8 : 5.0);

    shockwaves.push({
      x: pt.x,
      y: pt.y,
      r: 20,
      maxR: isRealWord ? 210 : 155,
      speed: isRealWord ? 4.8 : 3.6,
      alpha: 0.88,
      lineWidth: 2.5,
      rotation: 0,
      color: isRealWord ? '#fde047' : '#c084fc'
    });

    if (isRealWord) {
      setTimeout(() => {
        shockwaves.push({
          x: pt.x,
          y: pt.y,
          r: 12,
          maxR: 165,
          speed: 3.8,
          alpha: 0.7,
          lineWidth: 1.8,
          rotation: Math.PI / 4,
          color: '#38bdf8'
        });
      }, 110);
    }
  }

  function init(canvasId) {
    canvas = document.getElementById(canvasId);
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    seedAmbient();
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
    castBeam,
    grandSpellExplosion
  };
})(window.ArcanePhonics);
