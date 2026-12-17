(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const reader = document.getElementById('case-study');
  const selector = [
    '.masthead a', '.masthead button', '.button', '.project-actions a', '.case-launch',
    '.activity-summary a', '#contact nav a', 'footer a', '.case-links a', '.case-bar button'
  ].join(', ');
  const cursor = document.createElement('div');
  cursor.className = 'magnetic-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const root = document.documentElement;
  const returns = new WeakMap();
  const reach = 32;
  let target, pointer, bounds, frame = 0;
  let x = 0, y = 0, vx = 0, vy = 0;

  function release() {
    if (target) {
      if (enabled.matches && Math.abs(x) + Math.abs(y) > .5) {
        const spring = target.animate([
          { translate: target.style.translate },
          { translate: '0px 0px' }
        ], { duration: 330, easing: 'cubic-bezier(.2,1.6,.35,1)' });
        returns.set(target, spring);
      }
      target.style.removeProperty('translate');
      target.classList.remove('pulled');
    }
    target = null;
    x = y = vx = vy = 0;
  }

  function reset() {
    if (!pointer && !target) return;
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    release();
    cursor.remove();
    root.classList.remove('has-magnet');
  }

  function update() {
    frame = 0;
    const host = reader.open ? reader : document.body;
    const hit = document.elementFromPoint(pointer.x, pointer.y);
    if (!hit || (hit.closest('button, a, input, summary, textarea, canvas') && !hit.closest(selector))) {
      reset();
      return;
    }

    // Cache resting positions across pointer moves and spring animation frames.
    if (!bounds) {
      bounds = [];
      for (const el of host.querySelectorAll(selector)) {
        if (!reader.open && reader.contains(el)) continue;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        bounds.push({
          el, width: rect.width, height: rect.height,
          cx: rect.left + rect.width / 2 - (target === el ? x : 0),
          cy: rect.top + rect.height / 2 - (target === el ? y : 0)
        });
      }
    }
    let nearest, distance = reach;
    for (const { el, cx, cy, width, height } of bounds) {
      const dx = pointer.x - cx;
      const dy = pointer.y - cy;
      const gap = Math.hypot(Math.max(0, Math.abs(dx) - width / 2),
        Math.max(0, Math.abs(dy) - height / 2));
      if (gap < distance) {
        nearest = { el, dx, dy, width };
        distance = gap;
      }
    }
    if (!nearest) return reset();
    const { el, dx, dy, width } = nearest;
    if (target !== el) {
      release();
      target = el;
      returns.get(el)?.cancel();
      target.classList.add('pulled');
      host.append(cursor);
      root.classList.add('has-magnet');
    }

    const pull = 10 * (1 - distance / reach);
    const goalX = Math.tanh(dx / (width * .42)) * pull;
    const goalY = Math.tanh(dy / 22) * pull * .8;
    vx = (vx + (goalX - x) * .23) * .68;
    vy = (vy + (goalY - y) * .23) * .68;
    x += vx;
    y += vy;
    target.style.translate = x + 'px ' + y + 'px';
    cursor.style.transform = 'translate3d(' + pointer.x + 'px,' + pointer.y + 'px,0)';
    if (Math.abs(vx) + Math.abs(vy) + Math.abs(goalX - x) + Math.abs(goalY - y) > .05) {
      frame = requestAnimationFrame(update);
    }
  }

  function follow(event) {
    if (!enabled.matches || event.pointerType !== 'mouse' || event.buttons ||
        document.querySelector('.page-stroke, .boot[open], #commands[open]')) return reset();
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(update);
  }
  document.addEventListener('pointermove', follow, { passive: true });
  document.addEventListener('pointerleave', reset);
  function invalidate() {
    bounds = null;
    reset();
  }
  const changes = new ResizeObserver(invalidate);
  changes.observe(document.body);
  changes.observe(document.querySelector('.project-detail'));
  new MutationObserver(invalidate).observe(reader, { attributes: true, attributeFilter: ['open'] });
  document.fonts.ready.then(invalidate);
  document.addEventListener('scroll', invalidate, true);
  document.addEventListener('keydown', invalidate);
  document.addEventListener('click', invalidate);
  window.addEventListener('blur', reset);
  window.addEventListener('resize', invalidate);
  window.addEventListener('hashchange', invalidate);
  enabled.addEventListener('change', invalidate);
})();
