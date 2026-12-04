// Jemoya Studio · landing (sin dependencias)
(() => {
  'use strict';
  const WA = 'https://wa.me/573054394635?text=Hola%20Jemoya%2C%20quiero%20informaci%C3%B3n%20sobre%20sus%20servicios';
  document.querySelectorAll('a.wa').forEach(a => { a.href = WA; });

  // Menú móvil
  const btn = document.getElementById('menuBtn'), menu = document.getElementById('menuMovil');
  const setMenu = open => { menu.hidden = !open; btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); };
  btn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  // Espiral dorada decorativa
  const PHI = (1 + Math.sqrt(5)) / 2, B = Math.log(PHI) / (Math.PI / 2);
  const pts = []; for (let t = 0; t <= 4.5 * Math.PI * 2; t += 0.05) { const r = 0.6 * Math.exp(B * t); pts.push((500 + r * Math.cos(t)).toFixed(1) + ' ' + (500 + r * Math.sin(t)).toFixed(1)); }
  const spiral = '<defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c9d1da"/><stop offset="1" stop-color="#ffd23f"/></linearGradient></defs><path d="M' + pts.join(' L') + '" fill="none" stroke="url(#sg)" stroke-width="1.2"/><circle cx="500" cy="500" r="460" fill="none" stroke="#2a2a33"/>';
  document.querySelectorAll('svg.spiral').forEach(s => { s.innerHTML = spiral; });

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Intro de marca (una vez por sesión)
  const intro = document.getElementById('intro');
  let visto = false; try { visto = !!sessionStorage.getItem('jemoya-intro'); sessionStorage.setItem('jemoya-intro', '1'); } catch (_) {}
  if (!visto) {
    const quitar = () => { intro.hidden = true; window.removeEventListener('keydown', quitar); };
    if (motion.matches) intro.classList.add('intro-still');
    intro.hidden = false; intro.focus({preventScroll: true});
    intro.addEventListener('click', quitar); window.addEventListener('keydown', quitar);
    setTimeout(quitar, motion.matches ? 1200 : 2900);
  }

  // Galaxia de partículas (espiral logarítmica de 5 brazos)
  const canvas = document.getElementById('galaxia'), host = canvas.parentElement, ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const parts = Array.from({length: mobile ? 330 : 760}, (_, i) => {
    const d = Math.pow(Math.random(), 0.72);
    const a = Math.log(0.025 + d * 0.975) / (Math.log(PHI) / (Math.PI / 2));
    return {a: a + (i % 5) * Math.PI * 2 / 5 + (Math.random() - 0.5) * 0.38, r: d, s: 0.45 + Math.random() * 1.5, g: i % 3 !== 0, al: 0.25 + Math.random() * 0.65};
  });
  let w = 0, h = 0, frame = 0, visible = true, rot = 0, last = 0, tx = 0, ty = 0, ox = 0, oy = 0;
  function draw(now) {
    const dt = last ? Math.min(now - last, 50) : 0; last = now;
    if (!motion.matches) rot += dt * 0.000012;
    ox += (tx - ox) * 0.045; oy += (ty - oy) * 0.045;
    ctx.clearRect(0, 0, w, h);
    const sc = Math.min(w * 0.5, h * 0.67), cx = w * (mobile ? 0.56 : 0.73), cy = h * 0.5;
    for (const p of parts) {
      const ang = p.a + rot, rad = p.r * sc;
      ctx.globalAlpha = p.al; ctx.fillStyle = p.g ? '#ffd23f' : '#c9d1da';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = p.g ? 7 : 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rad + ox, cy + Math.sin(ang) * rad * 0.68 + oy, p.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }
  function tick(now) { draw(now); frame = visible && !document.hidden && !motion.matches ? requestAnimationFrame(tick) : 0; }
  function resume() { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; if (visible && !document.hidden) { draw(performance.now()); if (!motion.matches) frame = requestAnimationFrame(tick); } }
  new ResizeObserver(() => { w = host.clientWidth; h = host.clientHeight; const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now()); }).observe(host);
  new IntersectionObserver(([e]) => { visible = e ? e.isIntersecting : true; resume(); }).observe(host);
  host.addEventListener('pointermove', e => { if (motion.matches) return; const r = host.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 24; ty = ((e.clientY - r.top) / r.height - 0.5) * 20; });
  host.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  document.addEventListener('visibilitychange', resume); motion.addEventListener('change', resume);
  resume();
})();
