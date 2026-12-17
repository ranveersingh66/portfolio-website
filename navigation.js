(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lenis;

  function startScrolling() {
    const { gsap, ScrollTrigger, Lenis } = window;
    if (!Lenis) return;
    lenis = new Lenis({ autoRaf: !gsap });
    const tick = seconds => lenis.raf(seconds * 1000);
    if (gsap) {
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick, false, true);
      if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    }
    return () => {
      gsap?.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  }

  function decodeHeading(heading) {
    // Keep the real letters in the text flow and leave the accent period untouched.
    const title = heading.firstChild;
    const run = document.createElement('span');
    const letters = [];
    for (const char of title.data) {
      if (char === ' ') {
        run.append(char);
        continue;
      }
      const letter = document.createElement('span');
      letter.textContent = char;
      const narrow = 'iltI'.includes(char);
      if (narrow || 'rf'.includes(char)) letter.className = narrow ? 'narrow' : 'short';
      run.append(letter);
      letters.push({ letter, symbols: narrow ? '!|:;' : '{}<>/$#+=%?:' });
    }
    title.replaceWith(run);
    const start = performance.now();
    function sweep() {
      const progress = (performance.now() - start) / 720;
      if (reduced.matches || progress >= 1) {
        run.replaceWith(title);
        return;
      }
      const cursor = Math.floor(Math.max(0, (progress - .08) / .89) * letters.length);
      const step = Math.floor(progress * 9);
      letters.forEach(({ letter, symbols }, i) => {
        letter.classList.toggle('cursor', i === cursor);
        if (i < cursor) {
          letter.removeAttribute('data-code');
        } else {
          const code = symbols[(step * 5 + i * 7 + Math.floor(step * i / 3)) % symbols.length];
          if (letter.dataset.code !== code) letter.dataset.code = code;
        }
      });
      requestAnimationFrame(sweep);
    }
    sweep();
  }

  // Pause the observer during the wipe so the new heading decodes in view.
  const headings = new Set(document.querySelectorAll('main > section h2'));
  const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .15 || !headings.delete(entry.target)) continue;
      observer.unobserve(entry.target);
      if (!reduced.matches) decodeHeading(entry.target);
    }
  }, { threshold: .15 });

  function observeHeadings() {
    headings.forEach(heading => observer?.observe(heading));
  }

  function moveTo(target) {
    // Reveal a project before measuring its position, while the wipe covers the page.
    if (target.matches('.project')) target.dispatchEvent(new Event('show-project'));
    const hash = '#' + target.id;
    if (location.hash !== hash) history.pushState(null, '', hash);
    const destination = target.closest('.project-detail') || target;
    if (lenis && !reduced.matches) lenis.scrollTo(destination, { immediate: true });
    else destination.scrollIntoView({ behavior: 'instant' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }

  function navigate(target) {
    if (document.querySelector('.page-stroke')) return;
    if (reduced.matches) return moveTo(target);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 1000 620');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('page-stroke');
    path.setAttribute('d', [
      'M-130 124 C150 -37 740 -93 954 59 S1006 543 673 605',
      'C270 680 -63 583 -37 392 C-14 220 335 104 624 118',
      'C932 135 875 360 627 433 C377 510 110 428 232 324',
      'C361 216 733 231 887 427 C960 517 1067 701 1127 781'
    ].join(' '));
    path.setAttribute('pathLength', '1');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('stroke-dasharray', '1 1');
    path.setAttribute('fill', 'none');
    svg.append(path);
    document.body.append(svg);
    observer?.disconnect();
    const start = performance.now();
    let moved = false;
    function draw(now) {
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 1300));
      const revealing = progress >= .5;
      const turn = 2 * Math.min(progress, 1 - progress);
      const run = Math.min(1, turn * 1.055);
      const length = run * run * (2.28 - 1.28 * run);
      path.setAttribute('stroke-dashoffset', (revealing ? -1 : 1) * (1 - length));
      path.setAttribute('stroke-width', 42 + 450 * turn ** 2.5);

      if (revealing && !moved) {
        moved = true;
        moveTo(target);
      }
      if (progress < 1) {
        requestAnimationFrame(draw);
      } else {
        svg.remove();
        observeHeadings();
      }
    }
    requestAnimationFrame(draw);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('.masthead a, .hero .button, footer a');
    if (!link || !link.getAttribute('href').startsWith('#') || reduced.matches ||
        event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.shiftKey || event.metaKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    navigate(target);
  });

  function setupPalette() {
    const dialog = document.getElementById('commands');
    const trigger = document.querySelector('.palette-trigger');
    if (!dialog.showModal) return;
    const input = dialog.querySelector('input');
    const list = dialog.querySelector('[role=listbox]');
    const empty = dialog.querySelector('.palette-empty');
    const count = dialog.querySelector('[role=status]');
    const theme = document.querySelector('.theme-toggle');
    const commands = [
      ['01', 'Explore selected work', 'projects'],
      ['02', 'View tech skills', 'skills'],
      ['03', 'GitHub activity', 'github-activity'],
      ['04', 'About me', 'about'],
      ['05', 'Get in touch', 'contact'],
      ['◐', 'Switch theme'],
      ['06', 'Beyond the screen', 'fitness'],
      ['↖', 'Return home', 'home'],
      ...Array.from(document.querySelectorAll('.project'), project =>
        ['↳', project.querySelector('h3').textContent, project.id])
    ];
    let active, results;

    function highlight(option, scroll = true) {
      active?.setAttribute('aria-selected', 'false');
      active = option;
      if (!active) return input.removeAttribute('aria-activedescendant');
      active.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', active.id);
      if (scroll) active.scrollIntoView({ block: 'nearest' });
    }

    const options = commands.map(([key, name, id], index) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.tabIndex = -1;
      option.id = 'command-' + index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.key = key;
      option.textContent = name;
      option.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse' && active !== option) highlight(option, false);
      });
      option.addEventListener('click', () => {
        if (!id) {
          theme.click();
          input.focus();
          return;
        }
        dialog.close();
        navigate(document.getElementById(id));
      });
      list.append(option);
      return option;
    });

    function filter() {
      const query = input.value.toLowerCase().trim();
      results = options.filter((option, index) => {
        const [, name, id] = commands[index];
        const terms = [name, id, option.textContent].join(' ').toLowerCase();
        option.hidden = !query.split(/\s+/).every(term => terms.includes(term));
        return !option.hidden;
      });
      empty.hidden = results.length > 0;
      count.textContent = results.length + (results.length === 1 ? ' match' : ' matches');
      list.scrollTop = 0;
      highlight(results[0], false);
    }

    function syncTheme() {
      const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      options.find((_, i) => !commands[i][2]).textContent = 'Switch to ' + mode + ' mode';
      filter();
    }
    new MutationObserver(syncTheme).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });

    function toggle() {
      if (dialog.open) return dialog.close();
      if (document.querySelector('.page-stroke, dialog[open]')) return;
      input.value = '';
      syncTheme();
      lenis?.stop();
      dialog.showModal();
      input.focus();
    }
    trigger.hidden = false;
    if (/Mac|iPhone|iPad/.test(navigator.platform)) trigger.querySelector('kbd').textContent = '⌘ K';
    trigger.addEventListener('click', toggle);
    dialog.querySelector('.palette-search button').addEventListener('click', toggle);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => lenis?.start());
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.altKey) {
        event.preventDefault();
        if (!event.repeat) toggle();
      }
    });
    input.addEventListener('input', filter);
    input.addEventListener('keydown', event => {
      if (!active || event.isComposing) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        active.click();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = results.indexOf(active) + (event.key === 'ArrowDown' ? 1 : -1);
        highlight(results[(next + results.length) % results.length]);
      }
    });
  }

  setupPalette();

  function start() {
    observeHeadings();
    let stopScrolling;
    function syncMotion() {
      stopScrolling?.();
      stopScrolling = reduced.matches ? null : startScrolling();
    }
    syncMotion();
    reduced.addEventListener('change', syncMotion);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.querySelector('.boot[open]');
    if (dialog) dialog.addEventListener('close', start, { once: true });
    else start();
  });
})();
