(() => {
  const reader = document.getElementById('case-study');
  if (!reader.showModal) return;

  // Each chapter pairs the story with a still from the project's demo timeline.
  const studies = {
    fitmart: [
      ['When chat updates go unheard', 'FitMart’s fitness assistant could show a reply without announcing it to a screen reader. Closing the chat also left keyboard users without a clear place to continue.', 0],
      ['Making the assistant keyboard accessible', 'I updated the React component to announce new replies, label the dialog and expose its open or closed state. Escape now closes the chat and returns focus to the button that opened it.'],
      ['Two fixes merged into FitMart', 'The maintainers merged my chat accessibility changes in pull request #450. They also merged #294, where I made the navigation logo readable on first load while preserving the existing scroll effect.']
    ],
    resumerewriter: [
      ['A skill hidden in a vague bullet', '“Worked on reports” leaves a hiring manager guessing. If the applicant automated weekly reports with Python, the wording hides both the skill and the task.', 0],
      ['Comparing a PDF with a job description', 'I built a Flask app that extracts résumé text with PyPDF2. Gemini compares it with the job description, suggests rewrites based on the applicant’s experience and flags skills that are still missing.', .16],
      ['A rewrite the applicant can review', 'The original inputs and the suggested wording sit side by side. In this example, the draft names the tool, the task and the frequency. The applicant can check each detail before using it.', .9]
    ],
    flowtrack: [
      ['What happened on that day?', 'A start date tells part of the story. I wanted a way to revisit symptoms and notes in the context of a cycle, without piecing them together from separate calendars and journals.', 0],
      ['Keeping the journal on the device', 'I built the calendar and daily log in HTML, CSS and JavaScript. The browser stores entries locally, so the journal works without an account. Clearing that browser’s site data also clears the entries.', .44],
      ['A four-month view', 'The calendar brings logged dates and estimated future cycles together. Selecting a day gives the notes and symptoms a place on the timeline. The 28-day example shown here illustrates how the tracker works.', .94]
    ],
    'expense-tracker': [
      ['Where did the money go?', 'A balance alone can’t explain what changed. I wanted to see how much was left, which categories accounted for the spending and when the purchases happened.', .12],
      ['One expense, two views', 'I grouped transactions by date and category. A ₹220 meal appears in the daily spending chart and in the food breakdown, so the same entry answers two different questions.', .45],
      ['A balance you can check', 'In this example, ₹220 for dining and ₹34 for travel leave ₹1,546 from ₹1,800. The two entries update both the balance and the split between categories.', .8]
    ],
    growthos: [
      ['What is a visitor signing up for?', 'A landing page for a growth platform needs to explain the product before asking for an email address. The challenge was deciding what someone should see first.', 0],
      ['From introduction to signup', 'I organized the page around a short product introduction and a direct path to signup. The preview illustrates that transition with a sample email address.', .63],
      ['A clear final step', 'The landing page gives visitors one route from reading about GrowthOS to signing up. This walkthrough shows the confirmation state without submitting an address.', .85]
    ],
    marketing: [
      ['Choosing who to contact', 'A pitch for a software product can become so broad that no one recognizes their own problem. I started with the audience and the work they needed to do.', 0],
      ['Matching the message to the channel', 'I connected positioning, audience research and outreach planning. In the example, agency founders are the audience and email is the channel.', .54],
      ['From research to a first message', 'The resulting portfolio pairs each audience with a channel and a concrete offer. Here, the first message offers a workflow audit that an agency founder can evaluate.', .85]
    ],
    'clothing-store': [
      ['Giving the collection an identity', 'The brief behind YOLO ORGNLS was to introduce a Pune streetwear brand and make the collection easy to explore from the first screen.', 0],
      ['Letting the clothes lead', 'I paired oversized typography with a compact list of featured categories. The product preview shows how a single silhouette can carry several colorways.', .18],
      ['Two ways to explore', 'The page offers a direct route to the latest drop and a separate route to the store. Visitors can start with a specific collection or browse more widely.', .8]
    ],
    'fitness-tracker': [
      ['Seeing a trend in individual entries', 'A list of weigh-ins makes it hard to see how a measurement changes over time. I explored how a training dashboard could make that pattern easier to read.', 0],
      ['Plotting the log', 'I paired a dated history with a trend chart. Dates run along the horizontal axis and weight is shown in kilograms, so each point can be traced to a log entry.', .42],
      ['The chart and the numbers together', 'The example moves from 59.8 kg to 60.0 kg. The curve makes the direction visible, while the history keeps the exact measurements available for comparison.', .88]
    ],
    kaagaz: [
      ['Where to start an SEO review', 'Search visibility can depend on the topics a site covers and on whether search engines can reach the pages. I organized the Kaagaz audit around those separate questions.', 0],
      ['Separating content from technical issues', 'I examined search visibility, looked for topics the existing content could cover more clearly and grouped technical checks separately from editorial recommendations.', .53],
      ['A review organized by action', 'The audit gives the reader three places to start. Check rankings for visibility, review keyword gaps for content ideas or investigate indexing for technical follow-up.', .88]
    ]
  };

  const projects = [...document.querySelectorAll('.project')].filter(project => studies[project.id]);
  const find = selector => reader.querySelector(selector);
  const chapters = [...reader.querySelectorAll('.case-chapters button')];
  const next = find('.case-next');
  const art = find('.case-art');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index, chapter, opener;

  function showArt(project, progress) {
    const image = project.querySelector('.project-art').cloneNode(true);
    // Keep the mail illustration's SVG references local to the copy.
    if (image.querySelector('#letter')) {
      image.querySelector('#letter').id = 'case-letter';
      image.querySelectorAll('use').forEach(use => use.setAttribute('href', '#case-letter'));
    }
    project.dispatchEvent(new CustomEvent('case-frame', { detail: { image, progress } }));
    if (project.id === 'fitmart' && chapter > 0) {
      image.classList.add('case-fitmart');
      image.innerHTML = chapter === 1
        ? '<div class="demo-sheet"><small>FITMART / FITNESS ASSISTANT</small><strong>New reply announced</strong><div class="demo-row"><kbd>Esc</kbd> Close chat</div><div class="demo-row">Focus returns to launcher ↩</div></div>'
        : '<div class="demo-sheet"><small>FITMART / MERGED</small><div class="demo-row">Chat accessibility <span>#450</span></div><div class="demo-row">Navbar contrast <span>#294</span></div></div>';
    }
    art.replaceChildren(image);
  }

  function displayChapter(number) {
    chapter = number;
    const project = projects[index];
    const [heading, text, progress] = studies[project.id][chapter];
    chapters.forEach((button, i) => button.setAttribute('aria-pressed', String(i === chapter)));
    find('#case-copy h3').textContent = heading;
    find('#case-copy p').textContent = text;
    next.textContent = chapter === 2 ? 'Next project →' : 'Next chapter →';
    showArt(project, progress);
    if (reader.open && !reduced.matches) {
      for (const element of [art, find('#case-copy')]) {
        element.animate([{ opacity: .25, translate: '0 9px' }, { opacity: 1, translate: 'none' }],
          { duration: 330, easing: 'ease-out' });
      }
    }
  }

  function displayProject(number) {
    index = number;
    const project = projects[index];
    find('#case-number').textContent = 'Case / ' + String(index + 1).padStart(2, '0');
    find('.case-intro .meta').textContent = project.querySelector('.meta').textContent;
    const title = find('#case-title');
    title.textContent = project.querySelector('h3').textContent;
    title.classList.toggle('long-name', project.id === 'resumerewriter');
    find('.case-summary').textContent = project.querySelector('p:not(.meta)').textContent;
    const links = find('.case-links');
    links.replaceChildren(project.querySelector('.project-actions a').cloneNode(true));
    if (project.id === 'fitmart') {
      for (const pr of [450, 294]) {
        const link = document.createElement('a');
        link.href = 'https://github.com/parthbuilds-community/FitMart/pull/' + pr;
        link.textContent = 'PR #' + pr + ' ↗';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        links.append(link);
      }
    }
    displayChapter(0);
    if (reader.open) {
      reader.scrollTop = 0;
      find('[data-close]').focus({ preventScroll: true });
    }
  }

  function openStudy(number, button) {
    opener = button;
    const source = projects[number].querySelector('.project-art').getBoundingClientRect();
    displayProject(number);
    reader.showModal();
    reader.scrollTop = 0;
    if (reduced.matches) return;
    const destination = art.getBoundingClientRect();
    const x = source.left - destination.left, y = source.top - destination.top;
    const scale = source.width / destination.width;
    art.animate([
      { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')' },
      { transform: 'none' }
    ], { duration: 520, easing: 'cubic-bezier(.2,.8,.25,1)' });
    find('.case-intro').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
  }

  function closeStudy() {
    const active = projects[index];
    if (active.hidden) {
      active.dispatchEvent(new Event('show-project'));
      history.replaceState(null, '', '#' + active.id);
      opener = active.querySelector('.case-launch');
    }
    reader.close();
    opener.focus({ preventScroll: true });
    const bounds = opener.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) opener.scrollIntoView({ block: 'center' });
  }

  projects.forEach((project, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-launch';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', reader.id);
    button.innerHTML = 'View case study <span aria-hidden="true">↗</span>';
    button.addEventListener('click', () => openStudy(i, button));
    project.querySelector('.project-actions').prepend(button);

    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'case-expand';
    expand.textContent = '↗';
    expand.setAttribute('aria-label', 'Open case study — ' + project.querySelector('h3').textContent);
    expand.setAttribute('aria-haspopup', 'dialog');
    expand.addEventListener('click', () => openStudy(i, expand));
    project.querySelector('.demo-player').append(expand);
  });

  chapters.forEach((button, i) => button.addEventListener('click', () => displayChapter(i)));
  next.addEventListener('click', () => {
    if (chapter === 2) displayProject((index + 1) % projects.length);
    else displayChapter(chapter + 1);
  });
  reader.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', closeStudy));
  reader.addEventListener('cancel', event => {
    event.preventDefault();
    closeStudy();
  });
  reader.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    displayChapter((chapter + (event.key === 'ArrowRight' ? 1 : 2)) % 3);
    chapters[chapter].focus();
  });
})();
