(() => {
  const section = document.getElementById('github-activity');
  const find = selector => section.querySelector(selector);
  const canvas = find('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const play = find('.activity-play');
  const [prev, next] = section.querySelectorAll('[data-step]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const day = 86400000;
  const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
  const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
  const monthYear = date => month.format(date) + ' ' + date.getUTCFullYear();
  const clamp = value => Math.max(0, Math.min(1, value));

  // Local copy of the public GitHub calendar, one count per day starting on Sunday.
  const snapshot = [
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 6, 0, 0, 0, 0, 0, 0, 0,
    0, 2, 0, 0, 2, 0, 0, 0, 1, 5, 0, 1, 1, 0, 4, 1, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
    6, 3, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0, 3, 7, 5, 3, 2, 2, 0, 0, 1, 1, 2, 0, 0, 0, 0, 2,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 1, 6, 1, 0, 3, 1, 5, 4, 0, 3, 2, 4, 2, 0, 0, 1, 2,
    0, 4, 2, 0, 2, 1, 0, 0, 7, 1, 1, 0, 0, 2, 1, 6, 0, 0, 1, 1, 0, 0, 0, 1, 2, 2, 5, 0,
    0, 4, 1, 0, 1, 0, 0, 0, 3, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 1, 4, 7, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 4, 1, 2, 2, 12, 0, 2, 3, 11, 1, 1, 0, 2, 4, 16, 4, 5, 2,
    0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0, 1,
    0, 3, 6,
  ];

  let days, peak, selected, colors;
  let hover = -1;
  let pinned = false;
  let progress = !motion.matches && 'IntersectionObserver' in window ? 0 : 1;
  let frame = 0;
  let zones = [];

  function setCalendar(start, counts) {
    const previous = days?.[selected]?.date;
    peak = Math.max(1, ...counts);
    days = counts.map((count, i) => ({
      date: new Date(start + i * day), count, level: Math.ceil(4 * count / peak)
    }));
    const index = pinned ? (previous - start) / day : -1;
    selected = index >= 0 && index < days.length ? index : Math.max(0, counts.indexOf(peak));
    hover = -1;

    const total = counts.reduce((sum, n) => sum + n, 0);
    const end = days.at(-1).date;
    find('#contributions').textContent = total.toLocaleString('en-US');
    find('#active-days').textContent = counts.filter(Boolean).length;
    find('.activity-range').textContent = monthYear(days[0].date) + ' – ' + monthYear(end);
    canvas.setAttribute('aria-label', `Daily GitHub contributions from ${fullDate.format(start)} to ${fullDate.format(end)}. Taller columns mean more contributions. Use the previous and next day buttons to explore.`);
    showDay();
  }

  async function refresh() {
    try {
      const response = await fetch('https://github-contributions-api.jogruber.de/v4/ranveersingh66?y=last', {
        referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) return;
      const { contributions, total } = await response.json();
      if (!Array.isArray(contributions) || contributions.length < 365 || contributions.length > 372) return;
      const start = Date.parse(contributions[0].date);
      if (new Date(start).getUTCDay() !== 0 || start + (contributions.length - 1) * day < days.at(-1).date) return;
      if (!contributions.every(({ date, count }, i) =>
        Date.parse(date) === start + i * day && Number.isSafeInteger(count) && count >= 0)) return;

      const counts = contributions.map(entry => entry.count);
      if (counts.reduce((sum, n) => sum + n, 0) !== total.lastYear) return;
      if (start === +days[0].date && counts.length === days.length && counts.every((n, i) => n === days[i].count)) return;
      setCalendar(start, counts);
      draw();
    } catch {
      // Keep the dated local calendar if the feed is offline or malformed.
    }
  }

  function theme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    colors = dark
      ? { top: ['#25313f', '#095286', '#047ad1', '#0099ff', '#9bd7ff'], empty: '#1c2836', edge: '#16212c', pin: '#ff765e', text: '#b4c2d0' }
      : { top: ['#e8edf2', '#a6dbff', '#57bcff', '#0099ff', '#005ea4'], empty: '#d0dae4', edge: '#b8c5d2', pin: '#fc2608', text: '#485460' };
    section.querySelectorAll('.activity-legend i').forEach((square, i) => square.style.background = colors.top[i]);
    draw();
  }

  function showDay() {
    const { date, count } = days[hover < 0 ? selected : hover];
    find('.activity-day').setAttribute('aria-live', hover < 0 ? 'polite' : 'off');
    find('time').dateTime = date.toISOString().slice(0, 10);
    find('time').textContent = fullDate.format(date);
    find('.activity-day strong').textContent = count + (count === 1 ? ' contribution' : ' contributions');
    prev.disabled = selected === 0;
    next.disabled = selected === days.length - 1;
  }

  function face(points, color) {
    const path = new Path2D();
    for (const [x, y] of points) path.lineTo(x, y);
    path.closePath();
    ctx.fillStyle = color;
    ctx.fill(path);
    return path;
  }

  let prepared = !('IntersectionObserver' in window);
  function draw() {
    const width = canvas.clientWidth;
    if (!width) return;
    const weeks = Math.ceil(days.length / 7);
    const split = width < 535 ? Math.ceil(weeks / 2) : weeks;
    const heightPerRow = Math.ceil((width - 6) / (split + 3.2) * 10 + 42);
    const height = heightPerRow * Math.ceil(weeks / split);
    // Reserve the final height immediately, but wait to paint the skyline.
    canvas.style.height = height + 'px';
    if (!prepared) return;
    const scale = Math.min(3, Math.max(2, devicePixelRatio));
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = (width > 800 ? 12 : 11) + 'px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    zones = [];
    let marker;

    for (let start = 0; start < weeks; start += split) {
      const columns = Math.min(split, weeks - start);
      const pitch = (width - 6) / (columns + 3.2);
      const base = (start / split + 1) * heightPerRow - 27;
      const slope = pitch * 1.25 / columns;
      const size = pitch * .83, dx = pitch * .39, dy = pitch * .565;
      let lastLabel = -40;
      ctx.fillStyle = colors.text;
      for (let col = 0; col < columns; col++) {
        const i = (start + col) * 7;
        // On compact charts reserve the first label for the first full month.
        if (i === 0 && width < 700 && days[0].date.getUTCDate() > 7) continue;
        const x = Math.min(width - 23, 3 + (col + 2.9) * pitch);
        if (i && days[i].date.getUTCMonth() === days[i - 7].date.getUTCMonth()) continue;
        if (x - lastLabel < 29) continue;
        ctx.fillText(month.format(days[i].date), x, base + 15 - col * slope);
        lastLabel = x;
      }

      // Draw the back row first. Each week runs from Sunday to Saturday.
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < columns; col++) {
          const week = start + col;
          const i = week * 7 + row;
          if (i >= days.length) continue;
          const t = clamp((progress * 1.24 - week / weeks - row * .009) / .19);
          const level = t ? days[i].level : 0;
          const x = 3 + (col + row * .46) * pitch;
          const y = base - (7 - row) * pitch * .68 - col * slope;
          const top = y - pitch * (.19 + Math.sqrt(days[i].count / peak) * 3.68 * (1 - (1 - t) ** 3));
          const a = [x, top], b = [x + size, top - slope * .83];
          const c = [b[0] + dx, b[1] + dy], d = [x + dx, top + dy];
          const foot = [c[0], y + dy - slope * .83];
          const side = face([b, [b[0], y - slope * .83], foot, c], level ? '#074877' : colors.edge);
          const front = face([d, c, foot, [d[0], y + dy]], level ? colors.top[level] : colors.empty);
          if (level) {
            ctx.fillStyle = 'rgba(16, 22, 30, .2)';
            ctx.fill(front);
          }
          const cap = face([a, b, c, d], colors.top[level]);
          if (progress === 1) {
            zones.push({ i, x, right: c[0], faces: [cap, front, side] });
            if (i === (hover < 0 ? selected : hover)) marker = { cap, x: (x + c[0]) / 2, top };
          }
        }
      }
    }
    if (marker) {
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = ctx.fillStyle = colors.pin;
      ctx.stroke(marker.cap);
      ctx.beginPath();
      ctx.moveTo(marker.x, marker.top);
      ctx.lineTo(marker.x, marker.top - 9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(marker.x, marker.top - 10, 3.1, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    // Test visible faces in reverse paint order so taller buildings occlude lower ones.
    for (let j = zones.length - 1; j >= 0; j--) {
      const zone = zones[j];
      if (x < zone.x || x > zone.right) continue;
      if (zone.faces.some(path => ctx.isPointInPath(path, x * canvas.width / rect.width, y * canvas.height / rect.height))) return zone.i;
    }
    return -1;
  }

  function preview(i) {
    if (hover === i) return;
    hover = i;
    showDay();
    draw();
  }

  function select(i) {
    pinned = true;
    selected = Math.max(0, Math.min(i, days.length - 1));
    hover = -1;
    showDay();
    finish();
  }

  function finish() {
    cancelAnimationFrame(frame);
    frame = 0;
    progress = 1;
    play.textContent = 'Play reveal';
    play.classList.remove('running');
    draw();
  }

  function reveal() {
    preview(-1);
    play.textContent = 'Skip reveal';
    play.classList.add('running');
    const start = performance.now();
    function tick(now) {
      progress = clamp((now - start) / 1250);
      if (progress === 1) return finish();
      draw();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  canvas.addEventListener('pointermove', event => {
    if (!frame && event.pointerType === 'mouse') preview(hit(event));
  });
  canvas.addEventListener('pointerleave', () => preview(-1));
  canvas.addEventListener('click', event => {
    const i = hit(event);
    if (i >= 0) select(i);
  });
  for (const button of [prev, next]) {
    button.addEventListener('click', () => select(selected + Number(button.dataset.step)));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      select(selected + (event.key === 'ArrowRight' ? 1 : -1));
      if (button.disabled) (button === prev ? next : prev).focus();
    });
  }
  play.addEventListener('click', () => frame ? finish() : reveal());
  motion.addEventListener('change', finish);

  setCalendar(Date.UTC(2025, 11, 14), snapshot);
  find('.activity-stats').hidden = find('figure').hidden = false;
  theme();
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(draw).observe(canvas);
  document.fonts.ready.then(draw);
  if (progress === 0) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .2) return;
      observer.disconnect();
      if (progress === 0 && !frame) reveal();
    }, { threshold: .2 });
    observer.observe(canvas);
  }
  if (prepared) refresh();
  else {
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      prepared = true;
      draw();
      refresh();
    }, { rootMargin: '900px 0px' });
    nearby.observe(section);
  }
})();
