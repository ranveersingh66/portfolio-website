(() => {
  // Start the terminal while deferred animation libraries load.
  const ready = new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = navigator.connection?.saveData || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4;
  const reader = document.getElementById('case-study');
  const boot = startBoot();

  function startBoot() {
    const dialog = document.querySelector('.boot');
    if (!dialog.showModal || reduced.matches || (location.hash && location.hash !== '#home')) return null;
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation?.type === 'back_forward') return null;
    const root = document.documentElement;
    root.style.setProperty('--boot-gutter', (innerWidth - root.clientWidth) + 'px');

    const [prompt, launch] = dialog.querySelectorAll('.command');
    const name = dialog.querySelector('.terminal strong');
    const terminal = dialog.querySelector('.terminal');
    const [status, percent] = dialog.querySelectorAll('.boot-status span');
    const duration = 4200;
    const state = { dialog, slot: dialog.querySelector('.boot-slot'), progress: 0, assembly: 0, reveal: 0 };
    const events = new AbortController();
    const options = { signal: events.signal };
    let frame, timeout, resolveBoot;
    state.finished = new Promise(resolve => { resolveBoot = resolve; });
    function finish() {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      events.abort();
      state.progress = state.assembly = state.reveal = 1;
      dialog.close();
      root.style.removeProperty('--boot-gutter');
      if (!location.hash || location.hash === '#home') window.scrollTo(0, 0);
      resolveBoot();
    }
    dialog.querySelector('button').addEventListener('click', finish, options);
    dialog.addEventListener('cancel', finish, options);
    reduced.addEventListener('change', finish, options);
    window.addEventListener('hashchange', finish, options);
    window.addEventListener('pagehide', finish, options);

    function ease(value) {
      const t = Math.min(1, Math.max(0, value));
      return t * t * (3 - 2 * t);
    }
    function type(line, text, elapsed, interval) {
      const typed = text.slice(0, Math.max(0, Math.floor(elapsed / interval)));
      if (line.lastElementChild.textContent !== typed) line.lastElementChild.textContent = typed;
    }
    function tick() {
      // Browsers can restore a previous scroll position after the dialog opens.
      if (scrollY) window.scrollTo(0, 0);
      const time = performance.now() - start;
      if (time >= duration) return finish();
      const progress = state.progress = time / duration;
      state.reveal = ease((progress - .7) / .3);
      type(prompt, 'whoami', time, 86);
      prompt.classList.toggle('typing', time < 605);
      const identity = ease((time - 560) / 370);
      name.style.opacity = identity;
      name.style.transform = `translateY(${(1 - identity) * 10}px)`;
      launch.style.visibility = time >= 1190 ? 'visible' : 'hidden';
      launch.classList.toggle('typing', time >= 1190);
      type(launch, './portfolio', time - 1190, 79);
      // Clear the terminal before the page text comes through the backdrop.
      const exit = ease((progress - .7) / .115);
      terminal.style.transform = `translateY(${-20 * exit}px)`;
      dialog.style.setProperty('--progress', progress);
      dialog.style.setProperty('--exit', exit);
      dialog.style.setProperty('--reveal', ease((progress - .815) / .185));
      state.assembly = ease((progress - .49) / .34);
      dialog.style.setProperty('--assembly', state.assembly);
      const label = progress < .5 ? 'Terminal' : progress < .68 ? 'Assembling processor' : 'Opening portfolio';
      if (status.textContent !== label) status.textContent = label;
      const value = Math.floor(progress * 100) + '%';
      if (percent.textContent !== value) percent.textContent = value;
      frame = requestAnimationFrame(tick);
    }
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    const start = performance.now();
    timeout = setTimeout(finish, duration);
    tick();
    return state;
  }

  function setupBackground() {
    const video = document.querySelector('.code-backdrop');
    const control = document.querySelector('.motion-control');
    if (compact || matchMedia('(max-width: 740px)').matches) video.src = 'pictures/code-scroll-small.mp4';
    let playing = !reduced.matches;
    let warmingUp = !!boot;

    function sync() {
      control.textContent = playing ? 'Pause background' : 'Play background';
      if (warmingUp || !playing || document.hidden || reader.open) {
        video.pause();
        return;
      }
      video.play().catch(error => {
        if (error.name === 'AbortError') return;
        playing = false;
        control.textContent = 'Play background';
      });
    }
    control.hidden = false;
    control.addEventListener('click', () => { playing = !playing; sync(); });
    reduced.addEventListener('change', () => { playing = !reduced.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(reader, { attributes: true, attributeFilter: ['open'] });
    // Give fonts, the first project and Three.js a head start under the opaque intro.
    if (boot) {
      const start = () => {
        clearTimeout(timer);
        warmingUp = false;
        sync();
      };
      const timer = setTimeout(start, 1600);
      boot.finished.then(() => { if (warmingUp) start(); });
    }
    sync();
  }
  setupBackground();

  async function buildSculpture(stage) {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.175.0/build/three.module.min.js');
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 30);
    camera.position.set(4, 3.3, 6);
    camera.lookAt(0, 0.08, 0);

    const style = getComputedStyle(stage);
    const material = token => new THREE.MeshStandardMaterial({
      color: style.getPropertyValue(token).trim(), roughness: 0.42
    });
    const white = material('--cloud'), red = material('--red'), blue = material('--sky');
    const chip = new THREE.Group();
    function plate(width, thickness, surface) {
      const outline = new THREE.Shape();
      const r = width / 2 - 0.025;
      outline.moveTo(-r, -r);
      outline.lineTo(r, -r);
      outline.lineTo(r, r);
      outline.lineTo(-r, r);
      outline.closePath();
      const geometry = new THREE.ExtrudeGeometry(outline, {
        depth: thickness - 0.05, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3
      });
      geometry.rotateX(-Math.PI / 2);
      geometry.translate(0, 0.025, 0);
      const mesh = new THREE.Mesh(geometry, surface);
      chip.add(mesh);
      return mesh;
    }
    plate(2.65, 0.28, blue);
    const layerThickness = 0.44;
    const spreaderWidth = 2.03;
    const spreader = plate(spreaderWidth, layerThickness, white);
    const die = plate(0.98, layerThickness, red);

    // The same outward-facing inscription is centered on each vertical face.
    const lettering = document.createElement('canvas');
    lettering.width = 1024;
    lettering.height = 160;
    const ink = lettering.getContext('2d');
    ink.font = 'bold 115px monospace';
    ink.textAlign = 'center';
    ink.textBaseline = 'alphabetic';
    ink.fillStyle = '#ffffff';
    ink.strokeStyle = ink.fillStyle;
    ink.lineWidth = 2.5;
    ink.lineJoin = 'round';
    const word = 'PORTFOLIO';
    const metrics = ink.measureText(word);
    const baseline = (lettering.height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
    for (let i = 0; i < word.length; i++) {
      const x = (i + 0.5) * lettering.width / word.length;
      ink.strokeText(word[i], x, baseline);
      ink.fillText(word[i], x, baseline);
    }
    const texture = new THREE.CanvasTexture(lettering);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const labelMaterial = new THREE.MeshBasicMaterial({ map: texture, color: 0x172a3d, transparent: true, depthWrite: false });
    const labelWidth = spreaderWidth * 0.9;
    const labelGeometry = new THREE.PlaneGeometry(labelWidth, labelWidth * lettering.height / lettering.width);
    for (let face = 0; face < 4; face++) {
      const label = new THREE.Mesh(labelGeometry, labelMaterial);
      label.rotation.y = face * Math.PI / 2;
      label.position.y = layerThickness / 2;
      label.translateZ(spreaderWidth / 2 + 0.002);
      spreader.add(label);
    }

    // Six contacts per edge. Trace geometry stays fixed to the substrate.
    const contacts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.19, 0.13), white, 24);
    const pin = new THREE.Object3D();
    const traces = [];
    const pads = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 12), white, 24);
    for (let edge = 0; edge < 4; edge++) {
      const turn = new THREE.Matrix4().makeRotationY(edge * Math.PI / 2);
      for (let i = 0; i < 6; i++) {
        const lane = (i - 2.5) * 0.36;
        const path = [[0.55, lane], [0.8, lane], [0.9, lane + 0.1], [1.14, lane + 0.1]]
          .map(([x, z]) => new THREE.Vector3(x, 0.292, z).applyMatrix4(turn));
        for (let j = 1; j < path.length; j++) traces.push(path[j - 1], path[j]);
        pads.setMatrixAt(edge * 6 + i, new THREE.Matrix4().makeTranslation(...path[3].toArray()));
      }
    }
    contacts.frustumCulled = false;
    chip.add(contacts, pads, new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(traces), new THREE.LineBasicMaterial({ color: 0xd7edff })
    ));
    scene.add(chip, new THREE.HemisphereLight(0xffffff, 0x8193ac, 2));
    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(-3, 6, 4);
    scene.add(key);

    const pose = { progress: 0 };
    const facing = Math.atan2(camera.position.x, camera.position.z);
    chip.rotation.y = facing;
    let aspect, layout;
    function updatePose() {
      const t = pose.progress;
      const ease = THREE.MathUtils.smoothstep;
      const open = boot ? 1 - boot.assembly : 0;
      chip.position.y = -0.23 - 0.86 * ease(t, 0, .9) - 0.49 * open;
      spreader.position.y = 0.29 + 0.76 * ease(t, 0.18, 1) + 0.52 * open;
      die.position.y = spreader.position.y + layerThickness + 0.01 + 0.85 * ease(t, 0, 0.84) + 0.55 * open;
      // Frame the assembled chip tightly, leaving room for the lifted die and outer pins.
      const halfHeight = Math.max(1.48 + 0.4 * open + 0.9 * ease(t, 0, .85),
        (1.94 + 0.46 * ease(t, .28, .965)) / aspect);
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      for (let edge = 0; edge < 4; edge++) {
        pin.rotation.y = edge * Math.PI / 2;
        for (let i = 0; i < 6; i++) {
          const start = 0.28 + i * 0.035;
          const reach = 1.33 + 0.65 * ease(t, start, start + 0.51) + 0.26 * open;
          pin.position.set(reach, 0.13, (i - 2.5) * 0.36).applyEuler(pin.rotation);
          pin.updateMatrix();
          contacts.setMatrixAt(edge * 6 + i, pin.matrix);
        }
      }
      contacts.instanceMatrix.needsUpdate = true;
    }
    // Keep the hero slot in the layout and move the same canvas into the viewport margin.
    const canvas = renderer.domElement;
    canvas.className = 'floating-sculpture';
    canvas.setAttribute('aria-hidden', 'true');
    const work = document.getElementById('projects');
    const masthead = document.querySelector('.masthead');
    const indicator = document.querySelector('.processor-progress');
    const circuit = indicator.querySelector('path');
    const length = circuit.getTotalLength();
    const fill = indicator.querySelector('use[stroke-dasharray]');
    const dot = indicator.querySelector('circle');
    const percentage = indicator.querySelector('span');

    function updateIndicator(x, y, opacity) {
      indicator.hidden = opacity <= 0;
      if (indicator.hidden) return;
      const progress = THREE.MathUtils.clamp(scrollY / layout.range, 0, 1);
      const point = circuit.getPointAtLength(length * progress);
      indicator.style.transform = `translate3d(${x - 20}px, ${y}px, 0)`;
      indicator.style.opacity = opacity;
      fill.setAttribute('stroke-dashoffset', 1 - progress);
      dot.setAttribute('cx', point.x);
      dot.setAttribute('cy', point.y);
      const value = Math.round(progress * 100) + '%';
      if (percentage.textContent !== value) percentage.textContent = value;
    }
    function measure() {
      const rect = stage.getBoundingClientRect();
      const bounds = work.getBoundingClientRect();
      const root = document.documentElement;
      layout = {
        rect, top: rect.top + scrollY, workTop: bounds.top + scrollY,
        headerHeight: masthead.offsetHeight,
        width: root.clientWidth, range: Math.max(1, root.scrollHeight - innerHeight),
        gutter: root.clientWidth - bounds.right + parseFloat(getComputedStyle(work).paddingRight),
        slot: boot?.dialog.open ? boot.slot.getBoundingClientRect() : null
      };
      aspect = rect.width / rect.height;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    }
    function positionCanvas() {
      const { rect, width, gutter, slot } = layout;
      const top = layout.top - scrollY;
      const inset = 8;
      const dockTop = layout.headerHeight + inset;
      const fullWidth = Math.min(220, Math.max(96, width * 0.18), (innerHeight - dockTop) * 0.4);
      let dockWidth = fullWidth;
      const distance = layout.workTop - scrollY - dockTop - 2 * fullWidth;
      if (distance < fullWidth) {
        const fit = Math.max(1, gutter - 2 * inset);
        const ease = THREE.MathUtils.smoothstep(distance, 0, fullWidth);
        dockWidth = Math.min(dockWidth, THREE.MathUtils.lerp(fit, fullWidth, ease));
      }
      const dockHeight = dockWidth * rect.height / rect.width;
      const below = (top + dockHeight + inset - innerHeight) / dockHeight;
      const progress = Math.min(1, Math.max(0, below, (dockTop - top) / rect.height));
      const blend = reduced.matches ? Number(progress >= 0.5) : progress * progress * (3 - 2 * progress);
      let scale = 1 + (dockWidth / rect.width - 1) * blend;
      let x = rect.left + (width - inset - dockWidth - rect.left) * blend;
      let y = Math.min(Math.max(top, dockTop), innerHeight - dockHeight - inset);
      if (slot) {
        const amount = 1 - boot.reveal;
        const fit = Math.min(slot.width / rect.width, slot.height / rect.height);
        x += (slot.x + (slot.width - rect.width * fit) / 2 - x) * amount;
        y += (slot.y + (slot.height - rect.height * fit) / 2 - y) * amount;
        scale += (fit - scale) * amount;
      }
      canvas.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      // Only switch buffers at the endpoints. Reallocating on every scroll step stalls WebGL.
      const docked = !slot && blend === 1 && distance <= 0;
      const ratio = Math.min(devicePixelRatio, compact ? 1.5 : 2);
      const pixels = Math.max(64, Math.round((docked ? dockWidth : rect.width) * ratio));
      const rows = Math.round(pixels / aspect);
      if (canvas.width !== pixels || canvas.height !== rows) renderer.setSize(pixels, rows, false);
      const visible = !slot && top < dockTop && scrollY > 0;
      updateIndicator(x + rect.width * scale / 2, y + rect.height * scale * .95,
        visible ? THREE.MathUtils.smoothstep(blend, .8, 1) : 0);
    }
    // One render per tick, after Lenis and ScrollTrigger have updated the scene.
    // Use native frames during boot, without GSAP, and for reduced-motion stills.
    let ticker, frame = 0, lastTurn = 0, lastScroll = -1;
    let dirty = true;
    function invalidate() {
      dirty = true;
      if (!frame && !document.hidden && !reader.open && (!ticker || reduced.matches)) {
        frame = requestAnimationFrame(render);
      }
    }
    function resize() {
      layout = null;
      invalidate();
    }
    function render() {
      frame = 0;
      if (document.hidden || reader.open) return;
      const now = performance.now();
      const opening = boot?.dialog.open;
      const moving = lastScroll !== scrollY || !layout || opening;
      if (!layout) measure();
      if (moving) {
        positionCanvas();
        lastScroll = scrollY;
      }
      if (!ticker && !reduced.matches) frame = requestAnimationFrame(render);
      // Keep scroll and assembly at full speed. Only throttle idle rotation.
      if (!dirty && !moving && compact && now - lastTurn < 32) return;
      if (opening) {
        chip.rotation.y = facing - 0.8 + 0.26 * boot.progress;
      } else if (lastTurn && !reduced.matches) {
        chip.rotation.y += Math.min(now - lastTurn, 100) * Math.PI * 2 / 48000;
      }
      lastTurn = now;
      if (dirty || opening) updatePose();
      dirty = false;
      renderer.render(scene, camera);
    }
    function syncRotation() {
      ticker?.remove(render);
      cancelAnimationFrame(frame);
      frame = lastTurn = 0;
      if (!document.hidden && !reader.open && !reduced.matches) ticker?.add(render);
      resize();
    }
    new MutationObserver(() => {
      red.color.set(style.getPropertyValue('--red').trim());
      invalidate();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (boot?.dialog.open) {
      boot.dialog.append(canvas);
      boot.finished.then(() => {
        document.body.append(canvas);
        resize();
      });
    } else {
      document.body.append(canvas);
    }
    stage.classList.add('has-sculpture');
    window.addEventListener('scroll', () => { if (reduced.matches) invalidate(); }, { passive: true });
    window.addEventListener('resize', resize);
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    observer.observe(masthead);
    observer.observe(stage.closest('.hero'));
    observer.observe(document.body);
    new MutationObserver(syncRotation).observe(reader, { attributes: true, attributeFilter: ['open'] });
    reduced.addEventListener('change', syncRotation);
    document.addEventListener('visibilitychange', syncRotation);
    syncRotation();
    await ready;
    await boot?.finished;
    const { gsap, ScrollTrigger } = window;
    ticker = gsap?.ticker;
    syncRotation();
    if (gsap && ScrollTrigger) {
      whileMatching('(prefers-reduced-motion: no-preference)', () => {
        const tween = gsap.to(pose, {
          progress: 1, ease: 'none', onUpdate: invalidate,
          scrollTrigger: { id: 'sculpture', start: 0, end: 'max', scrub: true }
        });
        return () => {
          tween.scrollTrigger.kill();
          tween.kill();
          pose.progress = 0;
          invalidate();
        };
      });
    }
  }

  const skillKeys = document.querySelectorAll('.skill-key');
  const skillDetail = document.getElementById('skill-detail');
  for (const key of skillKeys) {
    key.addEventListener('click', () => {
      if (key.getAttribute('aria-pressed') === 'true') return;
      for (const item of skillKeys) item.setAttribute('aria-pressed', String(item === key));
      skillDetail.querySelector('strong').textContent = key.querySelector('span').textContent;
      skillDetail.querySelector('span').textContent = key.dataset.description;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        skillDetail.animate([{ opacity: 0.3, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
          { duration: 220, easing: 'ease-out' });
      }
    });
  }

  const photos = document.querySelectorAll('.filmstrip button');
  const caption = document.getElementById('photo-caption');
  for (const photo of photos) {
    function selectPhoto() {
      if (photo.getAttribute('aria-pressed') === 'true') return;
      for (const item of photos) item.setAttribute('aria-pressed', String(item === photo));
      caption.textContent = photo.dataset.caption;
    }
    photo.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') selectPhoto();
    });
    photo.addEventListener('focus', selectPhoto);
    photo.addEventListener('click', selectPhoto);
  }

  function whileMatching(query, setup) {
    const media = matchMedia(query);
    let cleanup;
    function update() {
      cleanup?.();
      cleanup = media.matches ? setup() : undefined;
    }
    update();
    media.addEventListener('change', update);
  }

  buildSculpture(document.querySelector('.stage')).catch(error => {
    console.warn('3D preview unavailable. Showing the portfolio monogram.', error);
  });
  ready.then(async () => {
    const { gsap, ScrollTrigger } = window;
    if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    await boot?.finished;
    whileMatching('(prefers-reduced-motion: no-preference)', () => {
      const animations = gsap?.context(() => {
        if (!boot) gsap.from('.mask > span', {
          yPercent: 105,
          duration: 0.8,
          stagger: 0.13,
          ease: 'power3.out',
          clearProps: 'transform'
        });
        if (ScrollTrigger) {
          gsap.from(skillKeys, {
            y: 16, opacity: 0.4, stagger: 0.045, duration: 0.38, clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.skill-keys', start: 'top 95%', once: true }
          });
        }
      });
      return () => animations?.revert();
    });
  });
})();
