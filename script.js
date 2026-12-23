'use strict';

/* ---------- Configuration ----------
   endpoint: a URL that accepts a JSON POST. While it is empty, forms run as a demo and send nothing.
   whatsapp: a real number in international format, digits only. While it is empty, WhatsApp links stay hidden. */
const CONFIG = { endpoint: '', whatsapp: '' };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Header and mobile menu ---------- */
const header = $('[data-header]');
const menuBtn = $('.menu-btn');
const nav = $('#nav');
const mobileNav = matchMedia('(max-width: 1099px)');

function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', open);
  $('.menu-label', menuBtn).textContent = open ? 'Close' : 'Menu';
  document.body.classList.toggle('menu-open', open);
  $('main').inert = open;
  $('.footer').inert = open;
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
$$('.site-header .brand, .site-header .tel').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
});
mobileNav.addEventListener('change', () => setMenu(false));

/* ---------- Scroll state: header, back to top, mobile dock ---------- */
const toTop = $('[data-top]');
const dock = $('[data-dock]');
const quiet = new Set();
let ticking = false;

function onScroll() {
  ticking = false;
  const y = scrollY;
  header.classList.toggle('stuck', y > 20);
  const past = y > innerHeight * 0.9;
  toTop.classList.toggle('show', past && !(innerWidth < 760 && [...quiet].some(s => ['book', 'quote'].includes(s.id))));
  dock.classList.toggle('show', past && !quiet.size);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* Hide the dock while a form or the footer is on screen, so it never covers a field. */
const dockIO = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? quiet.add(e.target) : quiet.delete(e.target));
  onScroll();
});
['#book', '#quote', '.final', '.footer'].forEach(s => dockIO.observe($(s)));

/* ---------- Reveals ---------- */
const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach(el => revealIO.observe(el));

/* Browsers skip lazy images that are clipped, so start loading each one shortly before its reveal. */
const nearIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { $('img', e.target).loading = 'eager'; nearIO.unobserve(e.target); }
}), { rootMargin: '1000px 0px' });
$$('.reveal').forEach(el => nearIO.observe(el));

/* A photo that fails to load leaves a tinted panel instead of a broken icon. */
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.classList.add('img-failed'); }, true);

/* Process: each pane is wiped clear in turn. */
const panes = $$('[data-panes] > li');
const paneIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.intersectionRatio < 0.45 && e.boundingClientRect.top > 0) return;
  const i = panes.indexOf(e.target);
  const stacked = getComputedStyle(e.target.parentElement).gridTemplateColumns.split(' ').length === 1;
  setTimeout(() => e.target.classList.add('clear'), stacked || calm.matches ? 150 : 250 + i * 420);
  paneIO.unobserve(e.target);
}), { threshold: [0, 0.45] });
panes.forEach(p => paneIO.observe(p));

/* ---------- Service filter ---------- */
const svcGrid = $('[data-svc-grid]');
const filterBtns = $$('[data-filter]');

function filterServices(cat) {
  filterBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === cat));
  svcGrid.classList.toggle('filtered', cat !== 'all');
  let n = 0;
  $$('.svc', svcGrid).forEach(card => {
    const show = cat === 'all' || card.dataset.cat.split(' ').includes(cat);
    card.hidden = !show;
    if (show) { n++; $$('.reveal', card).forEach(r => r.classList.add('in')); }
  });
  $('[data-filter-status]').textContent = `Showing ${n} services`;
}
filterBtns.forEach(b => b.addEventListener('click', () => filterServices(b.dataset.filter)));
$$('[data-filter-link]').forEach(a => a.addEventListener('click', () => filterServices(a.dataset.filterLink)));

/* ---------- Before and after ---------- */
const stage = $('[data-stage]');
const range = $('input', stage);
const tabs = $$('[data-scene]');
const [imgAfter, imgBefore] = [$('.stage-after'), $('.stage-before')];

function setCut(v) {
  stage.style.setProperty('--cut', v + '%');
  range.setAttribute('aria-valuetext', `${v}% before, ${100 - v}% after`);
}
range.addEventListener('input', () => setCut(+range.value));
/* Dragging works anywhere on the photo; the range input keeps it usable by keyboard and screen reader. */
const cutFrom = e => { const r = stage.getBoundingClientRect(); range.value = ((e.clientX - r.left) / r.width) * 100; setCut(+range.value); };
stage.addEventListener('pointerdown', e => { stage.setPointerCapture(e.pointerId); cutFrom(e); });
stage.addEventListener('pointermove', e => { if (stage.hasPointerCapture(e.pointerId)) cutFrom(e); });

function showScene(tab) {
  const key = tab.dataset.scene, label = tab.textContent;
  tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
  stage.setAttribute('aria-labelledby', tab.id);
  for (const [img, side, alt] of [[imgAfter, 'after', `${label}, clean`], [imgBefore, 'before', `${label} with illustrated dust and marks`]]) {
    const base = `assets/img/ba-${key}-${side}`;
    img.srcset = `${base}-800.webp 800w, ${base}-1600.webp 1600w`;
    img.src = `${base}-1600.webp`;
    img.alt = alt;
  }
  range.value = 50;
  setCut(50);
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => showScene(t));
  t.addEventListener('keydown', e => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const next = move ? tabs[(i + move + tabs.length) % tabs.length] : e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs.at(-1) : null;
    if (next) { e.preventDefault(); showScene(next); next.focus(); }
  });
});

/* ---------- Form helpers ---------- */
const localISO = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$$('input[type=date]').forEach(i => { i.min = localISO(); });

const MESSAGES = {
  property: 'Choose the type of space.',
  service: 'Choose a service.',
  name: 'Enter your full name.',
  email: 'Enter an email address like name@example.com.',
  phone: 'Enter a phone number with at least 7 digits.',
  location: 'Enter the street or area to be cleaned.',
  date: 'Choose a date from today onwards.',
  time: 'Choose a time of day.',
  company: 'Enter your company name.',
  contact: 'Enter the name of the person to contact.',
  type: 'Choose the property type.',
  size: 'Choose the closest size.',
  frequency: 'Choose how often you need cleaning.',
  start: 'Choose a start date from today onwards.'
};
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function fieldProblem(el) {
  const v = el.value.trim();
  if (el.type === 'number') {
    if (el.validity.badInput) return 'Enter a number.';
    if (!v) return '';
    const n = +v;
    if (!Number.isInteger(n) || n < +el.min || n > +el.max) return `Enter a whole number from ${(+el.min).toLocaleString('en')} to ${(+el.max).toLocaleString('en')}.`;
    return '';
  }
  if (!v) return el.required ? MESSAGES[el.name] : '';
  if (el.type === 'email' && !validEmail(v)) return MESSAGES.email;
  if (el.type === 'tel' && (v.replace(/\D/g, '').length < 7 || /[^\d\s()+.\-]/.test(v))) return MESSAGES.phone;
  if (el.type === 'date' && v < el.min) return MESSAGES[el.name];
  return '';
}

function showProblem(form, name, msg) {
  const out = $(`[data-err="${name}"]`, form);
  if (!out) return;
  out.id ||= `${form.id}-err-${name}`;
  out.textContent = msg;
  $$(`[name="${name}"]`, form).forEach(el => {
    msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    el.setAttribute('aria-describedby', out.id);
  });
}

/* Checks every visible field in a container. Returns the first field with a problem. */
function check(form, box, radioNames = []) {
  let first = null;
  for (const name of radioNames) {
    const group = $$(`[name="${name}"]`, box);
    if (!group.length) continue;
    const bad = !group.some(r => r.checked);
    showProblem(form, name, bad ? MESSAGES[name] : '');
    if (bad) first ||= group.find(r => !r.closest('label').hidden);
  }
  for (const el of $$('input, select, textarea', box)) {
    if (['radio', 'checkbox'].includes(el.type) || el.closest('[hidden]:not(.step)')) continue;
    const msg = fieldProblem(el);
    showProblem(form, el.name, msg);
    if (msg) first ||= el;
  }
  return first;
}

/* Clear or refresh an error as soon as the visitor fixes it. */
function liveErrors(form) {
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) showProblem(form, e.target.name, e.target.type === 'radio' ? '' : fieldProblem(e.target)); });
}

function resultPanel(panel, { sent, text, onEdit, onReset }) {
  panel.replaceChildren();
  const add = (tag, props = {}, parent = panel) => parent.appendChild(Object.assign(document.createElement(tag), props));
  add('h3', { textContent: sent ? 'Your request has been sent.' : 'Your request is ready, but it hasn’t been sent.' });
  add('p', { textContent: sent
    ? 'This isn’t a confirmed booking yet. We’ll review the details and contact you to agree the date, scope and price.'
    : 'This is a demonstration site with no inbox behind it. Nothing has left your browser and no booking has been made. Here is what the team would receive:' });
  add('pre', { textContent: text });
  const row = add('div', { className: 'btns' });
  const copy = add('button', { type: 'button', className: 'btn btn-main', textContent: 'Copy the details' }, row);
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($('pre', panel)); copy.textContent = 'Selected. Press Ctrl or Cmd + C'; }
    setTimeout(() => { copy.textContent = 'Copy the details'; }, 2500);
  });
  if (!sent) add('button', { type: 'button', className: 'btn btn-outline', textContent: 'Edit request' }, row).addEventListener('click', onEdit);
  add('button', { type: 'button', className: 'btn btn-outline', textContent: 'Start again' }, row).addEventListener('click', onReset);
}

/* Sends to CONFIG.endpoint when there is one. Reports success only after the server accepts it. */
async function deliver(form, kind, data) {
  if (!CONFIG.endpoint) return false;
  const btn = $('[data-submit]', form), label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Sending…'; form.setAttribute('aria-busy', 'true');
  try {
    const res = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, ...data }), signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  } finally { btn.disabled = false; btn.textContent = label; form.removeAttribute('aria-busy'); }
}

async function finish(form, panel, kind, lines, onReset) {
  const err = $('[data-form-error]', form);
  err.textContent = '';
  let sent;
  try { sent = await deliver(form, kind, Object.fromEntries(lines)); }
  catch { err.textContent = 'Your request didn’t go through. Check your connection and try again, or call +1 (202) 555-0148.'; return; }
  const swap = showForm => { form.hidden = !showForm; panel.hidden = showForm; };
  resultPanel(panel, {
    sent, text: lines.map(([k, v]) => `${k}: ${v}`).join('\n'),
    onEdit: () => { swap(true); $('[data-submit]', form).focus(); },
    onReset: () => { form.reset(); swap(true); onReset(); }
  });
  swap(false);
  panel.focus({ preventScroll: true });
  panel.scrollIntoView({ block: 'center' });
}

/* ---------- Booking ---------- */
const booking = $('[data-booking]');
const steps = $$('[data-step]', booking);
const KIND = { House: 'home', Apartment: 'home', Villa: 'home', Office: 'office', Hotel: 'hotel', 'Retail / Commercial': 'retail', Other: 'other' };
const HIDE = {                       // services that make no sense for a kind of space
  home: ['Office Cleaning'],
  office: ['Regular Cleaning'],
  hotel: ['Office Cleaning', 'Move-In / Move-Out'],
  retail: ['Office Cleaning'],
  other: []
};
const SPECIAL = ['Post-Construction', 'Carpet Cleaning', 'Window Cleaning'];
let step = 1, reached = 1;

const val = name => (new FormData(booking).get(name) || '').toString().trim();
const pickRadio = (name, value) => { const r = $$(`[name="${name}"]`, booking).find(i => i.value === value); if (r) r.checked = true; };

function goTo(n, focus = true) {
  step = n; reached = Math.max(reached, n);
  steps.forEach(s => { s.hidden = +s.dataset.step !== n; });
  $$('[data-go]', booking).forEach(b => {
    const k = +b.dataset.go;
    b.disabled = k > reached;
    b.classList.toggle('done', k < n);
    k === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
  });
  $('[data-back]', booking).hidden = n === 1;
  $('[data-next]', booking).hidden = n === 4;
  $('[data-submit]', booking).hidden = n !== 4;
  if (focus) {
    $('legend', steps[n - 1]).focus({ preventScroll: true });
    if (booking.getBoundingClientRect().top < 70 || booking.getBoundingClientRect().top > innerHeight * 0.6) booking.scrollIntoView({ block: 'start' });
  }
}

/* Shows only the fields and services that suit the chosen space. */
function syncBooking() {
  const property = val('property'), kind = KIND[property] || 'home';
  $$('[data-for]', booking).forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(kind); });
  $$('[name=service]', booking).forEach(r => {
    const off = !!property && HIDE[kind].includes(r.value);
    r.closest('label').hidden = off;
    if (off) r.checked = false;
  });
  $('[data-biz-hint]').hidden = !property || kind === 'home' || kind === 'other';
  $('[data-special-hint]').hidden = !SPECIAL.includes(val('service'));
  $('[data-summary]').textContent = summary();
}

const visibleVal = name => { const el = $(`[name="${name}"]`, booking); return el.closest('[hidden]:not(.step)') ? '' : el.value.trim(); };
const extras = () => $$('[name=extras]:checked', booking).filter(i => !i.closest('.extras').hidden).map(i => i.value);
const plural = (n, w) => `${n} ${w}${+n === 1 ? '' : 's'}`;
const longDate = iso => new Date(iso + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function summary() {
  const property = val('property'), service = val('service');
  if (!property && !service) return 'Choose a space and we’ll write this up as you go.';
  const what = { 'Regular Cleaning': 'Regular cleaning', 'Deep Cleaning': 'A deep clean', 'Move-In / Move-Out': 'A move-in or move-out clean', 'Office Cleaning': 'Office cleaning', 'Post-Construction': 'A post-construction clean', 'Carpet Cleaning': 'Carpet cleaning', 'Window Cleaning': 'Window cleaning', Other: 'Something particular' }[service] || 'Cleaning';
  const where = { House: 'a house', Apartment: 'an apartment', Villa: 'a villa', Office: 'an office', Hotel: 'a hotel', 'Retail / Commercial': 'a retail or commercial space', Other: 'your space' }[property] || 'your space';
  let s = `${what} for ${where}`;
  if (reached >= 3) {
    const bits = [];
    const add = (n, w) => { const v = visibleVal(n); if (v !== '' && +v >= 0) bits.push(plural(v, w)); };
    add('bedrooms', 'bedroom'); add('bathrooms', 'bathroom'); add('guestrooms', 'guest room'); add('desks', 'desk'); add('washrooms', 'washroom');
    const size = visibleVal('size'); if (size) bits.push(`about ${(+size).toLocaleString('en')} ${val('unit')}`);
    if (bits.length) s += ` with ${new Intl.ListFormat('en').format(bits)}`;
  }
  if (val('location')) s += `, at ${val('location')}`;
  const d = val('date');
  if (d) s += `, on ${longDate(d)}`;
  s += '.';
  const ex = extras();
  if (ex.length) s += ` Also: ${ex.join(', ').toLowerCase()}.`;
  return s;
}

function checkStep(n) {
  const bad = check(booking, steps[n - 1], n === 1 ? ['property'] : n === 2 ? ['service'] : []);
  if (bad) bad.focus();
  return !bad;
}

$('[data-next]', booking).addEventListener('click', () => { if (checkStep(step)) goTo(step + 1); syncBooking(); });
$('[data-back]', booking).addEventListener('click', () => goTo(step - 1));
$$('[data-go]', booking).forEach(b => b.addEventListener('click', () => {
  const n = +b.dataset.go;
  if (n < step || checkStep(step)) goTo(n);
}));
booking.addEventListener('input', syncBooking);
booking.addEventListener('change', e => { if (['property', 'service'].includes(e.target.name)) showProblem(booking, e.target.name, ''); });
liveErrors(booking);

$$('.stepper button', booking).forEach(b => b.addEventListener('click', () => {
  const input = $('input', b.parentElement);
  const next = (parseInt(input.value, 10) || 0) + +b.dataset.stepBy;
  input.value = Math.min(+input.max, Math.max(+input.min, next));
  input.dispatchEvent(new Event('input', { bubbles: true }));
}));

booking.addEventListener('submit', e => {
  e.preventDefault();
  if (step < 4) { $('[data-next]', booking).click(); return; }
  for (const n of [1, 2, 3, 4]) {     // a changed property type can clear an earlier answer
    if (check(booking, steps[n - 1], n === 1 ? ['property'] : n === 2 ? ['service'] : [])) { goTo(n, false); checkStep(n); return; }
  }
  const lines = [['Property', val('property')], ['Service', val('service')]];
  const add = (label, v) => { if (v) lines.push([label, v]); };
  add('Bedrooms', visibleVal('bedrooms')); add('Bathrooms', visibleVal('bathrooms'));
  add('Guest rooms', visibleVal('guestrooms')); add('Desks', visibleVal('desks')); add('Washrooms', visibleVal('washrooms'));
  add('Size', visibleVal('size') && `${visibleVal('size')} ${val('unit')}`);
  add('Extras', extras().join(', ')); add('Requirements', val('requirements'));
  add('Name', val('name')); add('Email', val('email')); add('Phone', val('phone')); add('Location', val('location'));
  add('Preferred date', longDate(val('date'))); add('Preferred time', val('time')); add('Notes', val('notes'));
  finish(booking, $('[data-result=booking]'), 'booking', lines, () => { reached = 1; syncBooking(); goTo(1); });
});

/* Links around the page carry their service into the form. */
function openBooking(service, property) {
  booking.hidden = false; $('[data-result=booking]').hidden = true;
  if (property) pickRadio('property', property);
  if (service) {
    const kind = KIND[val('property')];
    if (kind && HIDE[kind].includes(service)) $$('[name=property]', booking).forEach(r => { r.checked = false; });
    pickRadio('service', service);
  }
  syncBooking();
  const hasBoth = val('property') && val('service');
  if (hasBoth) reached = Math.max(reached, 3);
  goTo(hasBoth ? 3 : val('property') ? 2 : 1, false);
  syncBooking();
}
$$('[data-service]').forEach(a => a.addEventListener('click', () => openBooking(a.dataset.service)));

$('[data-starter]').addEventListener('submit', e => {
  e.preventDefault();
  const property = $('#st-property').value;
  let service = $('#st-service').value;
  if (KIND[property] === 'office' && service === 'Regular Cleaning') service = 'Office Cleaning';
  if (KIND[property] !== 'office' && service === 'Office Cleaning') service = 'Regular Cleaning';
  openBooking(HIDE[KIND[property]].includes(service) ? '' : service, property);
  booking.scrollIntoView({ block: 'start' });
  $('legend', steps[step - 1]).focus({ preventScroll: true });
});

goTo(1, false);
syncBooking();

/* ---------- Commercial quote ---------- */
const biz = $('[data-biz-form]');
const bizType = $('#b-type');
const ROLES = {
  office: ['Office', ['How many people are in on a normal day', 'When the office is empty enough to clean', 'Kitchens, washrooms and meeting rooms to cover']],
  hotel: ['Hotel or hospitality', ['Number of guest rooms and usual occupancy', 'Check-out and check-in times', 'Public areas, restaurant or spa to include']],
  property: ['Common areas', ['How many buildings, floors and entrances', 'Lifts, stairwells, bin stores or car parks', 'Who gives access, and when']],
  owner: ['Retail or shopping space', ['Opening hours and quiet times', 'What customers see first when they walk in', 'Whether you need daily or occasional visits']]
};
function setRole(role, setType = true) {
  $$('[data-role]').forEach(b => b.setAttribute('aria-pressed', b.dataset.role === role));
  $('[data-role-tips]').replaceChildren(...ROLES[role][1].map(t => Object.assign(document.createElement('li'), { textContent: t })));
  if (setType) { bizType.value = ROLES[role][0]; showProblem(biz, 'type', ''); }
}
$$('[data-role]').forEach(b => b.addEventListener('click', () => setRole(b.dataset.role)));
$$('[data-biz]').forEach(a => a.addEventListener('click', () => {
  biz.hidden = false; $('[data-result=biz]').hidden = true;
  const role = Object.keys(ROLES).find(k => ROLES[k][0] === a.dataset.biz);
  if (role) setRole(role, false);
  bizType.value = a.dataset.biz;
}));
liveErrors(biz);
biz.addEventListener('submit', e => {
  e.preventDefault();
  const bad = check(biz, biz, ['frequency']);
  const first = bad && ($('[aria-invalid]', biz) || bad);
  if (first) { first.focus(); return; }
  const f = new FormData(biz), lines = [];
  const add = (label, k, fmt = x => x) => { const v = (f.get(k) || '').toString().trim(); if (v) lines.push([label, fmt(v)]); };
  add('Company', 'company'); add('Contact person', 'contact'); add('Business email', 'email'); add('Phone', 'phone');
  add('Property type', 'type'); add('Property size', 'size'); add('Location', 'location'); add('Frequency', 'frequency');
  add('Preferred start', 'start', longDate); add('Requirements', 'notes');
  finish(biz, $('[data-result=biz]'), 'commercial-quote', lines, () => $('#b-company').focus());
});

/* ---------- Newsletter ---------- */
const news = $('[data-news]');
news.addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#news-email'), msg = $('[data-news-msg]'), v = input.value.trim();
  const bad = !validEmail(v);
  msg.classList.toggle('bad', bad);
  bad ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid');
  if (bad) { msg.textContent = MESSAGES.email; input.focus(); return; }
  if (!CONFIG.endpoint) { msg.textContent = 'That address looks right, but sign-up isn’t connected on this demonstration site. Nothing was saved.'; return; }
  try {
    const res = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'newsletter', email: v }) });
    if (!res.ok) throw new Error(res.status);
    msg.textContent = 'You’re signed up.'; news.reset();
  } catch { msg.classList.add('bad'); msg.textContent = 'Sign-up didn’t go through. Try again in a moment.'; }
});

/* ---------- WhatsApp ---------- */
if (/^\d{8,15}$/.test(CONFIG.whatsapp)) $$('[data-whatsapp]').forEach(a => { a.href = `https://wa.me/${CONFIG.whatsapp}`; a.hidden = false; });

onScroll();
