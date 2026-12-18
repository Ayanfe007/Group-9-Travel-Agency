(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const menuButton = $('.menu-toggle');
  const nav = $('#main-nav');
  if (menuButton && nav) {
    const closeMenu = () => { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Open navigation'); };
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!open));
      menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('open', !open);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuButton.focus(); } });
  }
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(a => { if (a.getAttribute('href') === currentPage) a.setAttribute('aria-current','page'); });
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  const dateField = $('#travel_date');
  if (dateField) {
    const d = new Date();
    dateField.min = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  }
  const destinationField = $('#destination');
  if (destinationField) {
    const requested = new URLSearchParams(location.search).get('destination');
    if (requested) {
      const option = Array.from(destinationField.options).find(o => o.textContent.toLowerCase() === requested.toLowerCase());
      if (option) destinationField.value = option.value;
    }
  }

  const deck = $('#destination-cards');
  if (!deck) return;
  const places = [
    {name:'Obudu Mountain Resort',country:'NIGERIA',place:'CROSS RIVER STATE · NIGERIA',kind:'Highlands & cloud forest',description:'Wake up above the clouds. Follow green mountain roads, cool highland air and rainforest trails into a slower kind of escape.',image:'images/obudu.jpg',thumb:'images/thumbs/obudu.jpg',alt:'Obudu Mountain Resort landscape'},
    {name:'Ghana Heritage Trail',country:'GHANA',place:'CAPE COAST · GHANA',kind:'History & Atlantic coast',description:'A thoughtful journey along the coast, through living culture, historic places and stories that deserve to be remembered.',image:'images/ghana.jpg',thumb:'images/thumbs/ghana.jpg',alt:'Coastal Ghana destination landscape'},
    {name:'Yankari Wilderness',country:'NIGERIA',place:'BAUCHI STATE · NIGERIA',kind:'Wildlife & warm springs',description:'Trade the rush for open savannah, natural springs and the quiet thrill of discovering Nigeria’s wild side.',image:'images/yankari.jpg',thumb:'images/thumbs/yankari.jpg',alt:'Yankari wilderness landscape'},
    {name:'Zanzibar Island Escape',country:'TANZANIA',place:'ZANZIBAR · TANZANIA',kind:'Island time & Swahili culture',description:'Drift between turquoise water, spice-scented streets and the layered heritage of the Swahili coast.',image:'images/zanzibar.jpg',thumb:'images/thumbs/zanzibar.jpg',alt:'Zanzibar island landscape'},
    {name:'Dubai, Beyond the Skyline',country:'UAE',place:'DUBAI · UNITED ARAB EMIRATES',kind:'City lights & desert horizons',description:'A city of bold architecture and desert horizons, best explored with curiosity for the culture beyond the postcard.',image:'images/dubai.jpg',thumb:'images/thumbs/dubai.jpg',alt:'Dubai city landscape'},
    {name:'Cape Town Coastal Escape',country:'SOUTH AFRICA',place:'WESTERN CAPE · SOUTH AFRICA',kind:'Mountain, city & sea',description:'Let the mountain set the pace. Find ocean air, colourful neighbourhoods and wide-open views at the edge of the continent.',image:'images/capetown.jpg',thumb:'images/thumbs/capetown.jpg',alt:'Cape Town mountain and coastline'}
  ];
  const photo = $('#hero-photo'), story = $('#hero-story'), place = $('#hero-place'), title = $('#hero-title'), category = $('#hero-category'), description = $('#hero-description'), number = $('#slide-number'), link = $('#hero-link'), fill = $('#progress-fill');
  const previous = $('#previous-slide'), next = $('#next-slide'), pauseButton = $('#pause-slides');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const delay = 7000;
  let active = 0, timer = null, paused = false;

  function renderCards() {
    deck.replaceChildren();
    for (let offset = 0; offset < 5; offset++) {
      const index = (active + offset) % places.length;
      const item = places[index];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'destination-card' + (index === active ? ' active' : '');
      card.setAttribute('aria-label', `Feature ${item.name}`);
      card.setAttribute('aria-pressed', String(index === active));
      const image = document.createElement('img'); image.src = item.thumb; image.alt = ''; image.loading = 'lazy';
      const count = document.createElement('span'); count.className = 'card-index'; count.textContent = String(index + 1).padStart(2,'0');
      const caption = document.createElement('span'); caption.className = 'card-caption';
      const country = document.createElement('small'); country.textContent = item.country;
      const name = document.createElement('strong'); name.textContent = item.name;
      caption.append(country, name); card.append(image, count, caption);
      card.addEventListener('click', () => setSlide(index)); deck.append(card);
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (paused || reducedMotion.matches || document.hidden) { fill?.classList.remove('go'); return; }
    if (fill) { fill.classList.remove('go'); void fill.offsetWidth; fill.classList.add('go'); }
    timer = setTimeout(() => setSlide((active + 1) % places.length), delay);
  }
  function setSlide(index) {
    active = (index + places.length) % places.length;
    const item = places[active];
    photo.classList.add('changing'); story.classList.add('changing');
    window.setTimeout(() => {
      photo.src = item.image; photo.alt = item.alt;
      place.textContent = item.place; title.textContent = item.name; category.textContent = item.kind; description.textContent = item.description;
      number.innerHTML = `${String(active + 1).padStart(2,'0')} <b>/ 06</b>`;
      link.href = `enquiry.html?destination=${encodeURIComponent(item.name)}`;
      renderCards(); photo.classList.remove('changing'); story.classList.remove('changing'); schedule();
    }, 180);
  }
  previous?.addEventListener('click', () => setSlide(active - 1));
  next?.addEventListener('click', () => setSlide(active + 1));
  pauseButton?.addEventListener('click', () => {
    paused = !paused; pauseButton.textContent = paused ? '▶' : 'Ⅱ';
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseButton.setAttribute('aria-label', paused ? 'Resume automatic rotation' : 'Pause automatic rotation'); schedule();
  });
  const pauseOnInteraction = () => { clearTimeout(timer); fill?.classList.add('hold'); };
  const resumeAfterInteraction = () => { fill?.classList.remove('hold'); schedule(); };
  deck.addEventListener('pointerenter', pauseOnInteraction);
  deck.addEventListener('pointerleave', resumeAfterInteraction);
  deck.addEventListener('focusin', pauseOnInteraction);
  deck.addEventListener('focusout', e => { if (!deck.contains(e.relatedTarget)) resumeAfterInteraction(); });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener?.('change', schedule);
  renderCards(); schedule();
})();