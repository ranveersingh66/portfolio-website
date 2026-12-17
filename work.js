(() => {
  const list = document.querySelector('.project-list');
  const detail = document.querySelector('.project-detail');
  const projects = [...detail.querySelectorAll('article')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 740px)');
  const duration = 6000;
  const clamp = n => Math.max(0, Math.min(1, n));
  let activeDemo;
  const visibility = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.target === activeDemo?.player) stopDemo();
    }
  });

  function stopDemo() {
    if (!activeDemo) return;
    cancelAnimationFrame(activeDemo.frame);
    activeDemo.render(1);
    activeDemo = null;
  }

  function createDemo(project) {
    const art = project.querySelector('.project-art');
    const stage = art.querySelector('.demo-stage');
    if (!stage && project.id !== 'flowtrack') return;
    art.dataset.art = project.id;
    const player = document.createElement('div');
    player.className = 'demo-player';
    art.before(player);
    player.append(art);
    const draw = scene(project.id, art);

    function render(t) {
      if (stage) {
        const opacity = clamp(Math.min(t, 1 - t) * 12);
        stage.style.opacity = opacity;
        stage.firstElementChild.style.transform = 'translateY(' + (1 - opacity) * 10 + '%)';
      }
      draw(t);
    }

    function play(loop) {
      if (reduced.matches || document.hidden || document.querySelector('dialog[open]')) return;
      if (activeDemo?.player === player) return;
      stopDemo();
      const start = performance.now();
      function tick(now) {
        const elapsed = Math.max(0, now - start);
        if (!loop && elapsed >= duration) return stopDemo();
        render((elapsed % duration) / duration);
        activeDemo.frame = requestAnimationFrame(tick);
      }
      activeDemo = { player, render, frame: requestAnimationFrame(tick) };
    }

    function leave() {
      if (activeDemo?.player === player) stopDemo();
    }
    player.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') play(true);
    });
    player.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') leave();
    });
    // Touch devices can play one pass without a persistent control.
    art.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch' || event.pointerType === 'pen') play(false);
    });
    player.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) play(true);
    });
    player.addEventListener('focusout', leave);

    // The reader reuses a still from this preview, without seeking the live player.
    project.addEventListener('case-frame', event => {
      leave();
      const { image, progress } = event.detail;
      const layer = image.querySelector('.demo-stage');
      if (layer) {
        layer.style.opacity = progress ? 1 : 0;
        layer.firstElementChild.style.transform = 'none';
      }
      if (progress || !layer) scene(project.id, image)(progress);
    });
    visibility?.observe(player);
  }

  function scene(id, art) {
    const nodes = new Map();
    function find(selector) {
      if (!nodes.has(selector)) nodes.set(selector, art.querySelector(selector));
      return nodes.get(selector);
    }
    function text(selector, value) {
      const node = find(selector);
      if (node.textContent !== value) node.textContent = value;
    }
    // Only change discrete states when the timeline crosses their boundary.
    let previous;
    switch (id) {
      case 'fitmart':
        return t => {
          const reps = clamp((t - .12) / .72) * 3;
          find('g').setAttribute('transform', 'translate(0 ' + 9 * Math.cos(reps * Math.PI * 2) + ')');
          text('.demo-row span', Math.floor(reps) + ' / 3 sets');
        };
      case 'resumerewriter':
        return t => {
          const rewrite = 'Built a Python tool to automate weekly sales reports.';
          text('strong', t < .22 ? 'Matching role…' : rewrite.slice(0, Math.ceil((t - .22) * 90)));
        };
      case 'flowtrack':
        return t => {
          const day = 1 + Math.floor(clamp(t / .9) * 27);
          if (previous === day) return;
          previous = day;
          find('text').textContent = day;
          find('.cycle-marker').setAttribute('transform', 'rotate(' + (day - 28) * 360 / 28 + ' 237 150)');
        };
      case 'expense-tracker':
        return t => {
          const step = t >= .62 ? 2 : t >= .27 ? 1 : 0;
          const receipt = find('.demo-receipt');
          if (previous !== step) {
            previous = step;
            const amount = [0, 220, 254][step];
            text('.demo-balance strong', '₹' + (1800 - amount).toLocaleString('en-IN'));
            text('.demo-balance span', 'Expenses ₹' + amount);
            find('.demo-ring').style.backgroundImage = step ? 'conic-gradient(#e58270 ' + 220 / amount * 100 + '%, #73aba5 0)' : 'none';
            receipt.textContent = step === 1 ? '✓ Dining  −₹220' : '✓ Travel  −₹34';
          }
          receipt.style.opacity = step ? clamp((t - (step === 1 ? .27 : .62)) * 20) : 0;
        };
      case 'growthos':
        return t => {
          text('.demo-email', 'alex@example.com'.slice(0, Math.floor(clamp((t - .12) * 2) * 16)));
          text('.demo-submit', t < .65 ? 'Book demo →' : '✓ Request sent');
        };
      case 'clothing-store':
        return t => {
          const [name, color] = t < .36 ? ['Ink', '#111'] : t < .64 ? ['Sand', '#dbc7a6'] : ['Rust', '#aa4124'];
          if (previous === name) return;
          previous = name;
          find('svg').style.color = color;
          find('text').setAttribute('fill', name === 'Sand' ? '#111' : '#fff');
          find('.demo-shirt span').textContent = name + ' / XL';
        };
      case 'fitness-tracker':
        return t => {
          const progress = clamp((t - .1) / .7);
          find('path:last-child').style.strokeDashoffset = 1 - progress;
          text('.demo-row span', (59.8 + .2 * Math.min(1, progress * 1.6)).toFixed(1) + ' kg');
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

  projects.forEach(createDemo);
  reduced.addEventListener('change', stopDemo);
  document.addEventListener('visibilitychange', stopDemo);
  window.addEventListener('blur', stopDemo);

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
          project.animate([{ opacity: .25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
            { duration: 265, easing: 'ease-out' });
        }
      }
      if (mobile.matches && detail.getBoundingClientRect().top < document.querySelector('.masthead').offsetHeight) {
        detail.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
      }
    });
    list.append(button);
    return button;
  });

  function select(active) {
    projects.forEach((project, index) => {
      if (project !== active && !project.hidden) stopDemo();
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
