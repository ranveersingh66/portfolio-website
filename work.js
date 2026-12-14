(() => {
  const list = document.querySelector('.project-list');
  const detail = document.querySelector('.project-detail');
  const projects = [...detail.querySelectorAll('article')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 740px)');

  // Derive the index from the articles so every project also works without JS.
  const buttons = projects.map((project, index) => {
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
      if (mobile.matches && detail.getBoundingClientRect().top < 0) {
        detail.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
      }
    });
    list.append(button);
    return button;
  });

  function select(active) {
    projects.forEach((project, index) => {
      project.hidden = project !== active;
      buttons[index].setAttribute('aria-pressed', String(project === active));
    });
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
