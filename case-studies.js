(() => {
  const reader = document.getElementById('case-study');
  if (!reader.showModal) return;

  // Each chapter pairs the story with a still from the project's demo timeline.
  const studies = {
    fitmart: [
      ['When chat updates go unheard', 'FitMart’s fitness assistant could show a reply without announcing it to a screen reader. Closing the chat also left keyboard users without a clear place to continue.', 0],
      ['Making the assistant keyboard accessible', 'My contribution focused on how people hear new messages and move through the chat with a keyboard.', null, [
        ['React hooks', 'I used useEffect to detect new replies and useState to hold the announcement. I stripped Markdown markers before sending the text to the screen reader.'],
        ['WAI-ARIA', 'I gave the dialog an accessible name and linked its launcher with aria-controls and aria-expanded so users can tell whether the chat is open.'],
        ['JavaScript focus', 'I handled Escape in the chat and used a React ref to return focus to the launcher on the next animation frame.']
      ]],
      ['Two fixes merged into FitMart', 'The maintainers merged my chat accessibility changes in pull request #450. They also merged #294, where I made the navigation logo readable on first load while preserving the existing scroll effect.']
    ],
    resumerewriter: [
      ['A skill hidden in a vague bullet', '“Worked on reports” leaves a hiring manager guessing. If the applicant automated weekly reports with Python, the wording hides both the skill and the task.', 0],
      ['Comparing a PDF with a job description', 'I kept the original inputs visible while the app prepared a rewrite, so the applicant could compare both versions.', .16, [
        ['Python & Flask', 'I built a /rewrite endpoint that accepts the PDF and job description together and checks the inputs before processing them.'],
        ['PyPDF2 & Gemini', 'I used PdfReader to extract text from each page, then passed that text and the job requirements to Gemini to draft stronger bullets and flag gaps.'],
        ['JavaScript', 'I used fetch to submit the form and show the response beside the original inputs without reloading the page.']
      ]],
      ['A rewrite the applicant can review', 'The original inputs and the suggested wording sit side by side. In this example, the draft names the tool, the task and the frequency. The applicant can check each detail before using it.', .9]
    ],
    flowtrack: [
      ['What happened on that day?', 'A start date tells part of the story. I wanted a way to revisit symptoms and notes in the context of a cycle, without piecing them together from separate calendars and journals.', 0],
      ['Keeping the journal on the device', 'I designed the journal to work without an account. The trade-off is that clearing the browser’s site data removes the saved entries.', .44, [
        ['JavaScript', 'I used the recorded start date and cycle length to calculate estimated dates, then generated the calendar for four months.'],
        ['HTML & CSS', 'I built the calendar and daily log with native elements and styled recorded days separately from estimated dates.'],
        ['localStorage', 'I serialized setup details and daily logs as JSON under separate keys and restored them when the journal reopened.']
      ]],
      ['A four-month view', 'The calendar brings logged dates and estimated future cycles together. Selecting a day gives the notes and symptoms a place on the timeline. The 28-day example shown here illustrates how the tracker works.', .94]
    ],
    'expense-tracker': [
      ['Where did the money go?', 'A balance alone can’t explain what changed. I wanted to see how much was left, which categories accounted for the spending and when the purchases happened.', .12],
      ['One expense, two views', 'A ₹220 meal appears in the daily trend and the food breakdown. Both views come from the same transaction.', .45, [
        ['React & TypeScript', 'I built the transaction form and dashboard around a shared transaction type. I grouped the same entries by day for the trend and by category for the breakdown.'],
        ['Supabase', 'I stored transactions in Postgres through the Supabase client. When editing a record, I checked its revision so an older edit wouldn’t overwrite a newer one.'],
        ['Recharts', 'I passed daily totals to a line chart and category totals to a pie chart with a hollow center.']
      ]],
      ['A balance you can check', 'In this example, ₹220 for dining and ₹34 for travel leave ₹1,546 from ₹1,800. The two entries update both the balance and the split between categories.', .8]
    ],
    growthos: [
      ['What is a visitor signing up for?', 'A landing page for a growth platform needs to explain the product before asking for an email address. The challenge was deciding what someone should see first.', 0],
      ['From product introduction to demo request', 'I built a static landing page with a short form for visitors who want to see GrowthOS in action.', .63, [
        ['HTML & CSS', 'I put the product overview and demo form on the same page. The form requires a name and email address and leaves the phone number optional.'],
        ['JavaScript', 'I used IntersectionObserver to reveal sections as they entered the viewport and a click handler to toggle the mobile menu.'],
        ['FormSubmit', 'I sent the form with fetch and FormData. The page checks the response before replacing the form with a confirmation.']
      ]],
      ['A clear final step', 'The landing page gives visitors one route from reading about GrowthOS to signing up. This walkthrough shows the confirmation state without submitting an address.', .85]
    ],
    marketing: [
      ['Choosing who to contact', 'A pitch for a software product can become so broad that no one recognizes their own problem. I started with the audience and the work they needed to do.', 0],
      ['Matching the message to the channel', 'I reviewed how SaaS products such as Canny and Augment Code describe their value, then used gaps in the messaging to shape outreach ideas.', .54, [
        ['Notion', 'I collected the product audits and outreach plans in one portfolio so readers could follow the reasoning behind each message.'],
        ['Email & LinkedIn', 'I adapted the opening message to the buyer and the channel. For example, a first email to an agency founder could offer a workflow audit.'],
        ['Outreach toolkit', 'Apollo supports prospect research, HubSpot keeps contact details and conversation history together, and Lemlist organizes follow-up emails into a sequence.']
      ]],
      ['From research to a first message', 'The resulting portfolio pairs each audience with a channel and a concrete offer. Here, the first message offers a workflow audit that an agency founder can evaluate.', .85]
    ],
    'clothing-store': [
      ['Giving the collection an identity', 'The brief behind YOLO ORGNLS was to introduce a Pune streetwear brand and make the collection easy to explore from the first screen.', 0],
      ['Letting the clothes lead', 'I paired oversized typography with compact category labels and built the landing page with HTML and CSS.', .18, [
        ['HTML anchors', 'I linked “Shop the latest drop” to the collections section with a page anchor, so the browser can jump there without JavaScript.'],
        ['CSS Grid & Flexbox', 'I used Grid for the two-column hero and three-column layouts, then Flexbox for smaller groups of buttons and labels.'],
        ['Media queries', 'I switched wider grids to a single column at smaller screen sizes so the headline and collections stay readable on phones.']
      ]],
      ['A collection at a glance', 'Visitors can see the range of styles in the hero, from oversized tees to baggy jeans. The main button takes them directly to the collections section.', .8]
    ],
    'fitness-tracker': [
      ['Seeing a trend in individual entries', 'A list of weigh-ins makes it hard to see how a measurement changes over time. I explored how a training dashboard could make that pattern easier to read.', 0],
      ['Plotting the log', 'I used the same weigh-ins for the history and the chart, so a visitor can trace each point back to its entry.', .42, [
        ['React & TypeScript', 'I connected the form to the weight log through custom hooks. Zod converts the input to a number and rejects nonpositive weights.'],
        ['Express & PostgreSQL', 'I built endpoints to save and retrieve entries. Drizzle maps the database records and lets the server filter the log by date.'],
        ['Recharts', 'I formatted the dates, converted weights to numbers and plotted them in a responsive area chart once there were at least two entries.']
      ]],
      ['The chart and the numbers together', 'The example moves from 59.8 kg to 60.0 kg. The curve makes the direction visible, while the history keeps the exact measurements available for comparison.', .88]
    ],
    kaagaz: [
      ['Where to start an SEO review', 'Search visibility can depend on the topics a site covers and on whether search engines can reach the pages. I organized the Kaagaz audit around those separate questions.', 0],
      ['Matching product language to search intent', 'I compared how Kaagaz describes its product with the tasks people want to complete on their phones.', .53, [
        ['Notion', 'I structured the audit around the product, its audiences and the document tasks each group needs to complete.'],
        ['Keyword mapping', 'I translated broad positioning like “mobile-first office suite” into task-specific search phrases such as “document scanner app” and “PDF scanner mobile.”'],
        ['Content review', 'I used those phrases to identify where page copy could lead with scanning or managing PDFs instead of a broad product label.']
      ]],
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
    const [heading, text, progress, tools] = studies[project.id][chapter];
    chapters.forEach((button, i) => button.setAttribute('aria-pressed', String(i === chapter)));
    find('#case-copy h3').textContent = heading;
    find('#case-copy p').textContent = text;
    const breakdown = find('.case-tools');
    breakdown.hidden = !tools;
    breakdown.replaceChildren();
    for (const [name, usage] of tools || []) {
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = name;
      description.textContent = usage;
      breakdown.append(term, description);
    }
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
    if (bounds.top < document.querySelector('.masthead').offsetHeight || bounds.bottom > innerHeight) {
      opener.scrollIntoView({ block: 'center' });
    }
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
