(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let preference;
  try { preference = localStorage.getItem('portfolio-theme'); } catch {}
  function apply(theme) {
    root.dataset.theme = theme;
    themeColor.content = theme === 'dark' ? '#10161e' : '#FDFDFE';
    document.querySelector('.theme-toggle')?.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  apply(preference || (system.matches ? 'dark' : 'light'));
  system.addEventListener('change', () => {
    if (!preference) apply(system.matches ? 'dark' : 'light');
  });
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    let transition;
    toggle.addEventListener('click', () => {
      preference = (preference || root.dataset.theme) === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('portfolio-theme', preference); } catch {}
      transition?.skipTransition();
      if (document.startViewTransition && !reduced.matches) {
        transition = document.startViewTransition(() => apply(preference));
      } else {
        apply(preference);
      }
    });
  });
})();
