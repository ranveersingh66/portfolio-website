(() => {
  // Start the terminal while deferred animation libraries load.
  const ready = new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
      percent.textContent = Math.floor(progress * 100) + '%';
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
    let playing = !reduced.matches;

    function sync() {
      control.textContent = playing ? 'Pause background' : 'Play background';
      if (!playing || document.hidden) {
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
    sync();
  }
  setupBackground();

  async function buildSculpture(stage) {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.175.0/build/three.module.min.js');
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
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
    const glyphWidth = labelWidth / word.length;
    const glyphHeight = labelWidth * lettering.height / lettering.width;
    const glyphs = Array.from(word, (_, index) => {
      const geometry = new THREE.PlaneGeometry(glyphWidth, glyphHeight);
      const uv = geometry.attributes.uv;
      for (let v = 0; v < uv.count; v++) uv.setX(v, (index + uv.getX(v)) / word.length);
      const faces = [];
      for (let face = 0; face < 4; face++) {
        const label = new THREE.Mesh(geometry, labelMaterial);
        label.rotation.y = face * Math.PI / 2;
        label.position.y = layerThickness / 2;
        label.translateZ(spreaderWidth / 2 + 0.002);
        label.translateX((index + 0.5) * glyphWidth - labelWidth / 2);
        spreader.add(label);
        faces.push(label);
      }
      const falling = new THREE.Mesh(geometry, labelMaterial.clone());
      falling.quaternion.copy(camera.quaternion);
      falling.material.depthTest = false;
      falling.renderOrder = 1;
      scene.add(falling);
      return { faces, falling, release: 0 };
    });
    const cameraUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const startPoint = new THREE.Vector3();
    const endPoint = new THREE.Vector3();
    function placeLetters() {
      for (const [index, glyph] of glyphs.entries()) {
        const start = 0.08 + (word.length - index - 1) * 0.075;
        const release = THREE.MathUtils.smoothstep(pose.progress, start, start + 0.30);
        if (!release && !glyph.release) {
          glyph.falling.visible = false;
          continue;
        }
        if (!glyph.release || !glyph.origin) {
          chip.updateWorldMatrix(true, true);
          const facing = Math.atan2(camera.position.x, camera.position.z) - chip.rotation.y;
          const side = THREE.MathUtils.euclideanModulo(Math.round(facing / (Math.PI / 2)), 4);
          glyph.origin = glyph.faces[side];
        }
        for (const face of glyph.faces) face.visible = release === 0;
        glyph.falling.visible = release > 0;
        glyph.release = release;
        glyph.origin.getWorldPosition(startPoint);
        endPoint.copy(cameraUp).multiplyScalar(chip.position.y * cameraUp.y - 1.48 - index * 0.86);
        glyph.falling.position.lerpVectors(startPoint, endPoint, release);
        glyph.falling.scale.setScalar(1 + 3.4 * release);
      }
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
    function draw() {
      const t = pose.progress;
      const ease = THREE.MathUtils.smoothstep;
      // Assembly leaves the lettering attached. Only scrolling releases the letters.
      const open = boot ? 1 - boot.assembly : 0;
      chip.position.y = -0.23 + 0.96 * ease(t, 0, 1) - 0.49 * open;
      spreader.position.y = 0.29 + 0.76 * ease(t, 0.18, 1) + 0.52 * open;
      die.position.y = spreader.position.y + layerThickness + 0.01 + 0.85 * ease(t, 0, 0.84) + 0.55 * open;
      // Frame the assembled chip tightly, leaving room for the lifted die and outer pins.
      const aspect = stage.clientWidth / stage.clientHeight;
      placeLetters();
      const wordDepth = glyphs.reduce((depth, { falling }) => falling.visible
        ? Math.max(depth, camera.position.dot(cameraUp) - falling.position.dot(cameraUp) + glyphHeight * falling.scale.y / 2)
        : depth, 0);
      const halfHeight = Math.max(wordDepth / 3, 1.48 + 0.4 * open + 2.05 * ease(t, 0, 0.85),
        (1.94 + 0.46 * ease(t, 0.28, 0.965)) / aspect);
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
      camera.top = halfHeight;
      // Reserve a second stage-height below the chip for the vertical word.
      camera.bottom = -3 * halfHeight;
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
      renderer.render(scene, camera);
    }
    // Keep the hero slot in the layout and move the same canvas into the viewport margin.
    const canvas = renderer.domElement;
    canvas.className = 'floating-sculpture';
    canvas.setAttribute('aria-hidden', 'true');
    let positionFrame = 0;
    function positionCanvas() {
      positionFrame = 0;
      const rect = stage.getBoundingClientRect();
      const inset = 8;
      const dockWidth = Math.min(220, Math.max(96, document.documentElement.clientWidth * 0.18), innerHeight * 0.4);
      const dockHeight = dockWidth * rect.height / rect.width;
      const below = (rect.top + dockHeight + inset - innerHeight) / dockHeight;
      const progress = Math.min(1, Math.max(0, below, (inset - rect.top) / rect.height));
      const blend = reduced.matches ? Number(progress >= 0.5) : progress * progress * (3 - 2 * progress);
      let scale = 1 + (dockWidth / rect.width - 1) * blend;
      let x = rect.left + (document.documentElement.clientWidth - inset - dockWidth - rect.left) * blend;
      let y = Math.min(Math.max(rect.top, inset), innerHeight - dockHeight - inset);
      if (boot?.dialog.open) {
        const slot = boot.slot.getBoundingClientRect();
        const amount = 1 - boot.reveal;
        const fit = Math.min(slot.width / rect.width, slot.height / rect.height);
        x += (slot.x + (slot.width - rect.width * fit) / 2 - x) * amount;
        y += (slot.y + (slot.height - rect.height * fit) / 2 - y) * amount;
        scale += (fit - scale) * amount;
      }
      canvas.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    }
    function schedulePosition() {
      if (!positionFrame) positionFrame = requestAnimationFrame(positionCanvas);
    }
    function resize() {
      renderer.setSize(stage.clientWidth, stage.clientHeight * 2, false);
      canvas.style.width = stage.clientWidth + 'px';
      canvas.style.height = stage.clientHeight * 2 + 'px';
      positionCanvas();
      draw();
    }
    function updateLetterInk() {
      for (const { falling } of glyphs) falling.material.color.set(style.getPropertyValue('--text').trim());
    }
    updateLetterInk();
    resize();
    new MutationObserver(() => {
      red.color.set(style.getPropertyValue('--red').trim());
      updateLetterInk();
      draw();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (boot?.dialog.open) {
      boot.dialog.append(canvas);
      boot.finished.then(() => {
        document.body.append(canvas);
        positionCanvas();
        draw();
      });
    } else {
      document.body.append(canvas);
    }
    stage.classList.add('has-sculpture');
    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    reduced.addEventListener('change', schedulePosition);
    new ResizeObserver(resize).observe(stage);
    let lastTurnTime;
    function turn(time) {
      if (boot?.dialog.open) {
        chip.rotation.y = facing - 0.8 + 0.26 * boot.progress;
        positionCanvas();
        draw();
      } else if (lastTurnTime !== undefined) {
        chip.rotation.y += Math.min(time - lastTurnTime, 100) * Math.PI * 2 / 48000;
        placeLetters();
        renderer.render(scene, camera);
      }
      lastTurnTime = time;
    }
    function syncRotation() {
      lastTurnTime = undefined;
      renderer.setAnimationLoop(reduced.matches || document.hidden ? null : turn);
    }
    reduced.addEventListener('change', syncRotation);
    document.addEventListener('visibilitychange', syncRotation);
    syncRotation();
    await ready;
    await boot?.finished;
    const { gsap, ScrollTrigger } = window;
    if (gsap && ScrollTrigger) {
      whileMatching('(prefers-reduced-motion: no-preference)', () => {
        const tween = gsap.to(pose, {
          progress: 1, ease: 'none', onUpdate: draw,
          scrollTrigger: { id: 'sculpture', start: 0, end: 'max', scrub: true }
        });
        return () => {
          tween.scrollTrigger.kill();
          tween.kill();
          pose.progress = 0;
          draw();
        };
      });
    }
  }

  function startScrolling() {
    const { gsap, ScrollTrigger, Lenis } = window;
    if (!Lenis) return;
    const lenis = new Lenis({ autoRaf: !gsap });
    const tick = seconds => lenis.raf(seconds * 1000);
    if (gsap) {
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick);
      if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    }
    return () => {
      gsap?.ticker.remove(tick);
      lenis.destroy();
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

  function observeHeadings() {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .15) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches) decodeHeading(entry.target);
      }
    }, { threshold: .15 });
    document.querySelectorAll('main h2').forEach(heading => observer.observe(heading));
  }

  function animateWork() {
    const { gsap, ScrollTrigger } = window;
    if (!ScrollTrigger) return;
    const grid = document.querySelector('#projects .bento');
    gsap.from(grid, {
      scale: 0.86,
      transformOrigin: 'center top',
      ease: 'none',
      scrollTrigger: { trigger: '#projects', start: 'top 95%', end: 'top 35%', scrub: 0.35 }
    });

    // Move each item against its own viewport crossing, including stacked mobile cards.
    for (const item of document.querySelectorAll('#projects .project')) {
      gsap.fromTo(item, { y: 32 }, {
        y: 0,
        ease: 'none',
        scrollTrigger: { trigger: item, start: 'top bottom', end: 'center 30%', scrub: 0.35 }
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

  function trackBorders() {
    const controller = new AbortController();
    for (const project of document.querySelectorAll('.project')) {
      project.addEventListener('pointermove', event => {
        const bounds = project.getBoundingClientRect();
        project.style.setProperty('--x', (event.clientX - bounds.left) + 'px');
        project.style.setProperty('--y', (event.clientY - bounds.top) + 'px');
      }, { signal: controller.signal });
    }
    return () => controller.abort();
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

  // Escape dismisses a side panel without moving keyboard focus out of its card.
  for (const card of document.querySelectorAll('.project')) {
    const allowPreview = () => card.removeAttribute('data-dismissed');
    card.addEventListener('pointerenter', allowPreview);
    card.addEventListener('focusin', allowPreview);
  }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !matchMedia('(min-width: 741px) and (hover: hover) and (pointer: fine)').matches) return;
    for (const card of document.querySelectorAll('.project:is(:hover, :focus-within)')) {
      if (card.querySelector('.project-panel').contains(document.activeElement)) {
        card.querySelector('h3 a').focus({ preventScroll: true });
      }
      card.setAttribute('data-dismissed', '');
    }
  });
  buildSculpture(document.querySelector('.stage')).catch(error => {
    console.warn('3D preview unavailable. Showing the portfolio monogram.', error);
  });
  ready.then(async () => {
    const { gsap, ScrollTrigger } = window;
    if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    await boot?.finished;
    observeHeadings();
    whileMatching('(prefers-reduced-motion: no-preference)', () => {
      const stopScrolling = startScrolling();
      const animations = gsap?.context(() => {
        if (!boot) gsap.from('.mask > span', {
          yPercent: 105,
          duration: 0.8,
          stagger: 0.13,
          ease: 'power3.out',
          clearProps: 'transform'
        });
        animateWork();
        if (ScrollTrigger) {
          gsap.from(skillKeys, {
            y: 16, opacity: 0.4, stagger: 0.045, duration: 0.38, clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.skill-keys', start: 'top 95%', once: true }
          });
        }
      });
      return () => {
        animations?.revert();
        stopScrolling?.();
      };
    });
  });
  whileMatching('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', trackBorders);
})();
