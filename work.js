(() => {
  const list = document.querySelector('.project-list');
  const detail = document.querySelector('.project-detail');
  const projects = [...detail.querySelectorAll('article')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 740px)');
  const duration = 6000;
  const clamp = n => Math.max(0, Math.min(1, n));
  const demos = new Map();
  const visibility = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) demos.get(entry.target.closest('.project'))?.pause();
    }
  });

  // Each preview has one six-second timeline. Only the visible player runs.
  function createDemo(project) {
    const art = project.querySelector('.project-art');
    const stage = art.querySelector('.demo-stage');
    if (!stage && project.id !== 'flowtrack') return;
    art.dataset.art = project.id;
    const player = document.createElement('div');
    player.className = 'demo-player';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'demo-toggle';
    toggle.innerHTML = '<span></span><span class="demo-track"><i></i></span><span></span>';
    const [label, track, clock] = toggle.children;
    const title = project.querySelector('h3').textContent;
    art.before(player);
    player.append(art, toggle);
    const draw = scene(project.id, art);
    let elapsed = 0, frame = 0, hovering = false;

    function render() {
      const t = elapsed / duration;
      track.firstChild.style.transform = 'scaleX(' + t + ')';
      const time = '0:0' + Math.floor(elapsed / 1000) + ' / 0:06';
      if (clock.textContent !== time) clock.textContent = time;
      if (stage) {
        const opacity = clamp(Math.min(t, 1 - t) * 12);
        stage.style.opacity = opacity;
        stage.firstElementChild.style.transform = 'translateY(' + (1 - opacity) * 10 + '%)';
      }
      if (elapsed) draw(t);
    }
    function status() {
      const action = frame ? 'Ⅱ Pause' : elapsed === duration ? '↻ Replay' : elapsed ? '▶ Resume' : '▶ Play demo';
      label.textContent = action;
      toggle.setAttribute('aria-label', action.slice(2) + ' — ' + title);
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      hovering = false;
      status();
    }
    function play() {
      if (frame) return;
      if (elapsed >= duration) elapsed = 0;
      const start = performance.now() - elapsed;
      function tick(now) {
        elapsed = Math.min(duration, Math.max(0, now - start));
        render();
        if (elapsed === duration) pause();
        else frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
      status();
    }
    player.addEventListener('pointerenter', event => {
      if (!frame && event.pointerType === 'mouse' && !reduced.matches && !document.querySelector('dialog[open]')) {
        hovering = true;
        play();
      }
    });
    player.addEventListener('pointerleave', () => { if (hovering) pause(); });
    toggle.addEventListener('click', () => frame ? pause() : play());
    // The reader reuses a still from this preview, without seeking the live player.
    project.addEventListener('case-frame', event => {
      pause();
      const { image, progress } = event.detail;
      const layer = image.querySelector('.demo-stage');
      if (layer) {
        layer.style.opacity = progress ? 1 : 0;
        layer.firstElementChild.style.transform = 'none';
      }
      if (progress || !layer) scene(project.id, image)(progress);
    });
    demos.set(project, { play, pause });
    visibility?.observe(player);
    render();
    status();
  }

  function scene(id, art) {
    const find = selector => art.querySelector(selector);
    switch (id) {
      case 'fitmart':
        return t => {
          const reps = clamp((t - .12) / .72) * 3;
          find('g').setAttribute('transform', 'translate(0 ' + 9 * Math.cos(reps * Math.PI * 2) + ')');
          find('.demo-row span').textContent = Math.floor(reps) + ' / 3 sets';
        };
      case 'resumerewriter':
        return t => {
          const rewrite = 'Built a Python tool to automate weekly sales reports.';
          find('strong').textContent = t < .22 ? 'Matching role…' : rewrite.slice(0, Math.ceil((t - .22) * 90));
        };
      case 'flowtrack':
        return t => {
          const day = 1 + Math.floor(clamp(t / .9) * 27);
          find('text').textContent = day;
          find('.cycle-marker').setAttribute('transform', 'rotate(' + (day - 28) * 360 / 28 + ' 237 150)');
        };
      case 'expense-tracker':
        return t => {
          const step = t >= .62 ? 2 : t >= .27 ? 1 : 0;
          const amount = [0, 220, 254][step];
          find('.demo-balance strong').textContent = '₹' + (1800 - amount).toLocaleString('en-IN');
          find('.demo-balance span').textContent = 'Expenses ₹' + amount;
          find('.demo-ring').style.backgroundImage = step ? 'conic-gradient(#e58270 ' + 220 / amount * 100 + '%, #73aba5 0)' : 'none';
          const receipt = find('.demo-receipt');
          receipt.textContent = step === 1 ? '✓ Dining  −₹220' : '✓ Travel  −₹34';
          receipt.style.opacity = step ? clamp((t - (step === 1 ? .27 : .62)) * 20) : 0;
        };
      case 'growthos':
        return t => {
          find('.demo-email').textContent = 'alex@example.com'.slice(0, Math.floor(clamp((t - .12) * 2) * 16));
          find('.demo-submit').textContent = t < .65 ? 'Sign up →' : '✓ On the list';
        };
      case 'clothing-store':
        return t => {
          const [name, color] = t < .36 ? ['Ink', '#111'] : t < .64 ? ['Sand', '#dbc7a6'] : ['Rust', '#aa4124'];
          find('svg').style.color = color;
          find('text').setAttribute('fill', name === 'Sand' ? '#111' : '#fff');
          find('.demo-shirt span').textContent = name + ' / XL';
        };
      case 'fitness-tracker':
        return t => {
          const progress = clamp((t - .1) / .7);
          find('path:last-child').style.strokeDashoffset = 1 - progress;
          find('.demo-row span').textContent = (59.8 + .2 * Math.min(1, progress * 1.6)).toFixed(1) + ' kg';
        };
      default: {
        const rows = art.querySelectorAll('.demo-row');
        return t => rows.forEach((row, i) => {
          const reveal = clamp((t - .14 - .22 * i) * 7);
          row.style.opacity = reveal;
          row.style.transform = 'translateX(' + (1 - reveal) * -8 + '%)';
        });
      }
    }
  }

  function pauseAll() {
    demos.forEach(demo => demo.pause());
  }
  projects.forEach(createDemo);
  reduced.addEventListener('change', pauseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });

  // Derive the index from the articles so every project also works without JS.
  const buttons = projects.map((project, index) => {
    project.addEventListener('show-project', () => select(project));
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', project.id);
    const number = document.createElement('span');
    number.setAttribute('aria-hidden', 'true');
    number.textContent = String(index + 1).padStart(2, '0');
    button.append(number, project.querySelector('h3').textContent);
    button.addEventListener('click', () => {
      if (project.hidden) {
        select(project);
        history.replaceState(null, '', '#' + project.id);
        if (!reduced.matches) {
          demos.get(project)?.play();
          project.animate([{ opacity: .25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
            { duration: 265, easing: 'ease-out' });
        }
      }
      if (mobile.matches && detail.getBoundingClientRect().top < 0) {
        detail.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
      }
    });
    list.append(button);
    return button;
  });

  function select(active) {
    projects.forEach((project, index) => {
      if (project !== active && !project.hidden) demos.get(project)?.pause();
      project.hidden = project !== active;
      buttons[index].setAttribute('aria-pressed', String(project === active));
    });
    list.setAttribute('aria-label', 'Choose a project. Selected ' + active.querySelector('h3').textContent);
  }

  function selectFromHash() {
    const project = projects.find(item => '#' + item.id === location.hash);
    if (project) select(project);
  }
  select(projects[0]);
  selectFromHash();
  list.hidden = false;
  window.addEventListener('hashchange', selectFromHash);
})();
