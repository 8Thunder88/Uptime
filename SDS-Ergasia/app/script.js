/* =========================================================
   Uptime · script.js
   Εργασία «Σχεδίαση Διαδραστικών Συστημάτων» 2026–27 · Αλέξανδρος Αβραμίδης

   Περιεχόμενα:
   1. Δεδομένα (υπηρεσίες, σημεία εξυπηρέτησης, προτεραιότητες)
   2. Βοηθητικές συναρτήσεις
   3. Δημιουργία περιεχομένου από τα δεδομένα
   4. Router: πλοήγηση μεταξύ οθονών με hash (#/...)
   5. Οθόνη Υπηρεσιών: κάρτες που ανοίγουν/κλείνουν
   6. Φόρμα αιτήματος: έλεγχος πεδίων και προσομοίωση υποβολής
   7. Επιβεβαίωση υποβολής
   8. Διαδραστικός χάρτης (Leaflet + OpenStreetMap)
   9. Εκκίνηση

   Δεν χρησιμοποιείται server ή βάση δεδομένων: όλα τρέχουν στον browser.
   ========================================================= */
'use strict';

/* ---------------------------------------------------------
   1. ΔΕΔΟΜΕΝΑ
   --------------------------------------------------------- */

const SERVICES = [
  {
    id: 'preventive',
    title: 'Προληπτική συντήρηση',
    rowText: 'Προγραμματισμένοι έλεγχοι',
    short: 'Προγραμματισμένοι έλεγχοι που προλαμβάνουν βλάβες και διακοπές παραγωγής.',
    icon: 'shield-check',
    includes: [
      'Οπτικός και λειτουργικός έλεγχος',
      'Λίπανση και αλλαγή αναλωσίμων',
      'Έλεγχος ηλεκτρικών συνδέσεων και ρυθμίσεων',
      'Αναφορά κατάστασης με προτάσεις'
    ],
    info: { icon: 'calendar-clock', text: 'Συχνότητα: μηνιαία, τριμηνιαία ή ετήσια σύμβαση.' }
  },
  {
    id: 'repair',
    title: 'Επισκευές',
    rowText: 'Αποκατάσταση βλαβών',
    short: 'Αποκατάσταση βλαβών σε μηχανικά, ηλεκτρικά και υδραυλικά συστήματα.',
    icon: 'wrench',
    includes: [
      'Επιτόπια αποκατάσταση βλάβης',
      'Αντικατάσταση φθαρμένων εξαρτημάτων',
      'Επισκευή στο συνεργείο όταν απαιτείται',
      'Δοκιμή λειτουργίας πριν από την παράδοση'
    ],
    info: { icon: 'timer', text: 'Ο χρόνος απόκρισης εξαρτάται από την προτεραιότητα του αιτήματος.' }
  },
  {
    id: 'diagnosis',
    title: 'Τεχνική διάγνωση',
    rowText: 'Μετρήσεις και ανάλυση',
    short: 'Εντοπισμός της αιτίας μιας δυσλειτουργίας με μετρήσεις και ανάλυση.',
    icon: 'activity',
    includes: [
      'Ανάλυση κραδασμών',
      'Θερμογραφικός έλεγχος',
      'Ηλεκτρικές μετρήσεις (μόνωση, ρεύματα, τάσεις)',
      'Έλεγχος PLC και αισθητήρων',
      'Τεχνική έκθεση ευρημάτων'
    ],
    info: { icon: 'info', text: 'Κατάλληλη όταν η αιτία της βλάβης δεν είναι γνωστή.' }
  }
];

/* Φανταστικά σημεία εξυπηρέτησης σε βιομηχανικές περιοχές της Αττικής.
   Τα email χρησιμοποιούν το δεσμευμένο domain .example (RFC 2606). */
const POINTS = [
  {
    id: 'aspropyrgos',
    name: 'Uptime Ασπρόπυργος',
    specialty: 'Περιστρεφόμενα μηχανήματα',
    area: 'Βιομηχανική Περιοχή Ασπροπύργου',
    lat: 38.0485, lng: 23.6020,
    hours: 'Δευ–Παρ 07:00–19:00 · Σάβ 08:00–14:00',
    phone: '210 0000 101',
    email: 'aspropyrgos@uptime.example'
  },
  {
    id: 'metamorfosi',
    name: 'Uptime Μεταμόρφωση',
    specialty: 'Ηλεκτρολογικά · PLC',
    area: 'Βιομηχανική Περιοχή Μεταμόρφωσης',
    lat: 38.0715, lng: 23.7618,
    hours: 'Δευ–Παρ 07:00–19:00',
    phone: '210 0000 201',
    email: 'metamorfosi@uptime.example'
  },
  {
    id: 'schisto',
    name: 'Uptime Σχιστό',
    specialty: 'Υδραυλικά · Πνευματικά',
    area: 'Βιομηχανικό Πάρκο Σχιστού, Πέραμα',
    lat: 37.9716, lng: 23.6013,
    hours: 'Δευ–Παρ 08:00–17:00',
    phone: '210 0000 301',
    email: 'schisto@uptime.example'
  }
];

const PRIORITIES = {
  low:    { label: 'Χαμηλή',    sla: 'εντός 3 εργάσιμων ημερών' },
  medium: { label: 'Μεσαία',    sla: 'εντός 1 εργάσιμης ημέρας' },
  high:   { label: 'Υψηλή',     sla: 'εντός 4 ωρών' },
  urgent: { label: 'Επείγουσα', sla: 'εντός 2 ωρών' }
};

const CHECKS = {
  ndt: 'Μη καταστροφικός έλεγχος (NDT)',
  thermo: 'Θερμογραφία',
  vibration: 'Ανάλυση κραδασμών',
  electrical: 'Ηλεκτρικές μετρήσεις'
};

const VIEWS = ['home', 'services', 'request', 'confirmation', 'map'];
const VIEW_TITLES = {
  home: 'Uptime',
  services: 'Υπηρεσίες συντήρησης',
  request: 'Αίτημα υποστήριξης',
  confirmation: 'Επιβεβαίωση',
  map: 'Σημεία εξυπηρέτησης'
};

/* ---------------------------------------------------------
   2. ΒΟΗΘΗΤΙΚΕΣ ΣΥΝΑΡΤΗΣΕΙΣ
   --------------------------------------------------------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Εικονίδιο από το SVG sprite του index.html */
function icon(name, extraClass = '') {
  return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

/** Προστασία από HTML σε κείμενο που έγραψε ο χρήστης */
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const findService = id => SERVICES.find(s => s.id === id);
const findPoint = id => POINTS.find(p => p.id === id);

/* ---------------------------------------------------------
   3. ΔΗΜΙΟΥΡΓΙΑ ΠΕΡΙΕΧΟΜΕΝΟΥ ΑΠΟ ΤΑ ΔΕΔΟΜΕΝΑ
   Μία πηγή δεδομένων για Αρχική, Υπηρεσίες, φόρμα, χάρτη και επιβεβαίωση.
   --------------------------------------------------------- */

function renderHomeServices() {
  $('#home-services').innerHTML = SERVICES.map(s => `
    <a class="card service-row" href="#/services/${s.id}">
      <span class="icon-tile">${icon(s.icon)}</span>
      <span class="service-row__text">
        <span class="service-row__title">${s.title}</span><br>
        <span class="service-row__desc">${s.rowText}</span>
      </span>
      ${icon('chevron-right')}
    </a>`).join('');
}

function renderServiceCards() {
  $('#service-cards').innerHTML = SERVICES.map(s => `
    <article class="card service-card" id="service-${s.id}" data-service="${s.id}">
      <div class="service-card__head">
        <span class="icon-tile">${icon(s.icon)}</span>
        <div>
          <h2 class="service-card__title" tabindex="-1">${s.title}</h2>
          <p class="service-card__desc">${s.short}</p>
        </div>
      </div>
      <button class="service-card__toggle" type="button" aria-expanded="false" aria-controls="service-${s.id}-body">
        <span>Περισσότερα</span>${icon('chevron-down')}
      </button>
      <div class="service-card__body" id="service-${s.id}-body" hidden>
        <h3 class="service-card__subtitle">Τι περιλαμβάνει</h3>
        <ul class="checklist">${s.includes.map(item => `<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>
        <p class="info-line">${icon(s.info.icon)}<span>${s.info.text}</span></p>
        <a class="btn btn--primary btn--block" href="#/request?service=${s.id}">Αίτημα για αυτή την υπηρεσία${icon('arrow-right')}</a>
      </div>
    </article>`).join('');
}

function renderPointOptions() {
  $('#point').insertAdjacentHTML('beforeend',
    POINTS.map(p => `<option value="${p.id}">${p.name}</option>`).join(''));
}

function renderPointList() {
  $('#point-list').innerHTML = POINTS.map(p => `
    <li>
      <button class="card point-card" type="button" data-point="${p.id}" aria-pressed="false">
        <span class="point-card__title">${p.name}</span>
        <span class="tag">${p.specialty}</span>
        <span class="meta-line">${icon('map-pin')}<span>${p.area}</span></span>
        <span class="meta-line">${icon('clock')}<span>${p.hours}</span></span>
      </button>
    </li>`).join('');
}

/* ---------------------------------------------------------
   4. ROUTER
   Κάθε οθόνη έχει διεύθυνση μετά το # (π.χ. #/services/repair).
   Έτσι λειτουργεί το «πίσω» του browser/κινητού χωρίς server.
   --------------------------------------------------------- */

let currentView = null;
let isReplacing = false;          // true όταν αντικαθιστούμε την τρέχουσα εγγραφή ιστορικού
const navStack = [location.hash || '#/']; // ιστορικό μέσα στην εφαρμογή, για το κουμπί ←

function parseHash() {
  const raw = (location.hash || '#/').slice(1);
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  return { view: parts[0] || 'home', param: parts[1] || null, params: new URLSearchParams(query) };
}

/** Αλλάζει τη διεύθυνση χωρίς νέα εγγραφή στο ιστορικό (π.χ. άνοιγμα κάρτας, επιλογή σημείου) */
function replaceHash(hash) {
  if (location.hash === hash) return;
  history.replaceState(null, '', hash);
  navStack[navStack.length - 1] = hash;
}

/** Μετάβαση που αντικαθιστά την τρέχουσα οθόνη (π.χ. φόρμα → επιβεβαίωση) */
function goReplace(hash) {
  isReplacing = true;
  location.replace(hash);
}

function onHashChange() {
  const hash = location.hash || '#/';
  if (isReplacing) {
    navStack[navStack.length - 1] = hash;
    isReplacing = false;
  } else if (navStack.length > 1 && navStack[navStack.length - 2] === hash) {
    navStack.pop();              // ο χρήστης πήγε πίσω
  } else {
    navStack.push(hash);         // νέα οθόνη
  }
  render();
}

function render() {
  const { view, param, params } = parseHash();

  // Άγνωστη διεύθυνση → Αρχική
  if (!VIEWS.includes(view)) { goReplace('#/'); return; }
  // Η επιβεβαίωση ανοίγει μόνο μετά από υποβολή
  if (view === 'confirmation' && !lastSubmission) { goReplace('#/request'); return; }

  const viewChanged = view !== currentView;
  currentView = view;
  document.body.dataset.view = view;

  // Εμφάνιση μόνο της ενεργής οθόνης
  $$('.view').forEach(section => { section.hidden = section.dataset.view !== view; });

  // App bar: στην Αρχική λογότυπο, αλλού ← και τίτλος
  $('#back-button').hidden = view === 'home';
  $('#appbar-title').textContent = view === 'home' ? '' : VIEW_TITLES[view];
  document.title = view === 'home'
    ? 'Uptime · Τεχνική υποστήριξη βιομηχανικού εξοπλισμού'
    : `${VIEW_TITLES[view]} · Uptime`;

  // Ενεργή καρτέλα (η επιβεβαίωση ανήκει στη ροή του αιτήματος)
  const navKey = view === 'confirmation' ? 'request' : view;
  $$('[data-nav]').forEach(link => {
    if (link.dataset.nav === navKey) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  // Ενέργειες ανά οθόνη
  let focusTarget = $(`#view-${view} h1`);
  if (view === 'services') {
    const card = openServiceFromRoute(param);
    if (card) focusTarget = null; // η κάρτα παίρνει την εστίαση
  }
  if (view === 'request') prefillForm(params);
  if (view === 'confirmation') renderConfirmation();
  if (view === 'map') requestAnimationFrame(() => enterMap(param));

  // Νέα οθόνη: κορυφή σελίδας και εστίαση στον τίτλο (για πληκτρολόγιο και αναγνώστες οθόνης)
  if (viewChanged && focusTarget) {
    window.scrollTo(0, 0);
    focusTarget.focus({ preventScroll: true });
  }
}

function onBackClick() {
  // Από την επιβεβαίωση, το ← οδηγεί στην Αρχική (όχι πίσω στη φόρμα που υποβλήθηκε)
  if (currentView === 'confirmation') { location.hash = '#/'; return; }
  if (navStack.length > 1) history.back();
  else location.hash = '#/';
}

/* ---------------------------------------------------------
   5. ΟΘΟΝΗ ΥΠΗΡΕΣΙΩΝ: κάρτες accordion
   --------------------------------------------------------- */

function setCardOpen(card, open) {
  const toggle = $('.service-card__toggle', card);
  card.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  $('span', toggle).textContent = open ? 'Λιγότερα' : 'Περισσότερα';
  $('.service-card__body', card).hidden = !open;
}

/** Από την Αρχική (#/services/repair): ανοίγει την κάρτα και την φέρνει στην οθόνη */
function openServiceFromRoute(id) {
  if (!id || !findService(id)) return null;
  const target = $(`#service-${id}`);
  $$('.service-card').forEach(card => setCardOpen(card, card === target));
  requestAnimationFrame(() => {
    target.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
    $('.service-card__title', target).focus({ preventScroll: true });
  });
  return target;
}

function bindServiceCards() {
  $('#service-cards').addEventListener('click', event => {
    const toggle = event.target.closest('.service-card__toggle');
    if (!toggle) return;
    const card = toggle.closest('.service-card');
    const open = !card.classList.contains('is-open');
    setCardOpen(card, open);
    // Η διεύθυνση ακολουθεί την ανοιχτή κάρτα, ώστε το link να ανοίγει την ίδια εικόνα
    replaceHash(open ? `#/services/${card.dataset.service}` : '#/services');
  });
}

/* ---------------------------------------------------------
   6. ΦΟΡΜΑ ΑΙΤΗΜΑΤΟΣ
   Κανόνες (βλ. docs/prompt3-forma.md):
   - Έλεγχος όταν ο χρήστης φεύγει από ένα πεδίο που έχει συμπληρώσει.
   - Μετά από σφάλμα, επανέλεγχος σε κάθε πληκτρολόγηση (το μήνυμα φεύγει μόλις διορθωθεί).
   - Στην υποβολή: έλεγχος όλων, σύνοψη λαθών, εστίαση στο πρώτο λάθος πεδίο.
   --------------------------------------------------------- */

const form = $('#request-form');
const field = name => form.elements.namedItem(name);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let lastSubmission = null;
let submitting = false;

/** Ελληνικό τηλέφωνο: 10 ψηφία, σταθερό (2…) ή κινητό (69…), προαιρετικά +30 / 0030 */
function normalizePhone(value) {
  let digits = value.replace(/[\s\-().]/g, '');
  if (digits.startsWith('+30')) digits = digits.slice(3);
  else if (digits.startsWith('0030')) digits = digits.slice(4);
  return digits;
}
const isValidPhone = value => /^(2\d{9}|69\d{8})$/.test(normalizePhone(value));

/* Σειρά ελέγχου = σειρά εμφάνισης στη φόρμα */
const RULES = {
  service: {
    label: 'Κατηγορία υπηρεσίας',
    check: () => field('service').value ? '' : 'Επιλέξτε κατηγορία υπηρεσίας.'
  },
  equipment: {
    label: 'Τύπος εξοπλισμού',
    check: () => field('equipment').value ? '' : 'Επιλέξτε τύπο εξοπλισμού.'
  },
  equipmentOther: {
    label: 'Προσδιορισμός εξοπλισμού',
    when: () => field('equipment').value === 'other',
    check: () => field('equipmentOther').value.trim().length >= 3
      ? '' : 'Γράψτε ποιος είναι ο εξοπλισμός (τουλάχιστον 3 χαρακτήρες).'
  },
  description: {
    label: 'Περιγραφή προβλήματος',
    check: () => {
      const length = field('description').value.trim().length;
      if (length === 0) return 'Περιγράψτε το πρόβλημα.';
      if (length < 20) return `Γράψτε τουλάχιστον 20 χαρακτήρες, ώστε ο τεχνικός να καταλάβει το πρόβλημα (τώρα: ${length}).`;
      return '';
    }
  },
  priority: {
    label: 'Προτεραιότητα',
    check: () => field('priority').value ? '' : 'Επιλέξτε προτεραιότητα.'
  },
  fullName: {
    label: 'Ονοματεπώνυμο',
    check: () => {
      const value = field('fullName').value.trim();
      if (!value) return 'Γράψτε το ονοματεπώνυμό σας.';
      if (value.length < 3 || /\d/.test(value)) return 'Γράψτε ονοματεπώνυμο χωρίς αριθμούς, π.χ. Γιώργος Παπαδόπουλος.';
      return '';
    }
  },
  email: {
    label: 'Email',
    check: () => {
      const value = field('email').value.trim();
      if (!value) return 'Γράψτε το email σας.';
      return EMAIL_RE.test(value) ? '' : 'Γράψτε email της μορφής name@company.gr.';
    }
  },
  phone: {
    label: 'Τηλέφωνο',
    check: () => {
      const value = field('phone').value.trim();
      if (!value) return 'Γράψτε τηλέφωνο επικοινωνίας.';
      return isValidPhone(value) ? '' : 'Γράψτε τηλέφωνο 10 ψηφίων, π.χ. 6912345678 ή 2101234567.';
    }
  }
};
const FIELD_ORDER = Object.keys(RULES);

/** Εμφανίζει ή καθαρίζει το μήνυμα σφάλματος ενός πεδίου */
function setFieldError(name, message) {
  const wrapper = $(`#field-${name}`);
  wrapper.classList.toggle('has-error', Boolean(message));
  $(`#err-${name} span`).textContent = message;
  // aria-invalid στα στοιχεία που συμπληρώνει ο χρήστης (σε ομάδες radio: σε κάθε επιλογή)
  const control = field(name);
  const controls = control instanceof RadioNodeList ? Array.from(control) : [control];
  controls.forEach(el => message ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'));
}

/** Ελέγχει ένα πεδίο. Επιστρέφει true αν είναι σωστό. */
function validateField(name) {
  const rule = RULES[name];
  if (rule.when && !rule.when()) { setFieldError(name, ''); return true; }
  const message = rule.check();
  setFieldError(name, message);
  return !message;
}

const hasError = name => $(`#field-${name}`).classList.contains('has-error');
const fieldHasValue = name => {
  const control = field(name);
  return control.value.trim() !== '';
};

/** Σύνοψη λαθών στην κορυφή, με links που πηγαίνουν στο πεδίο */
function updateErrorSummary(invalidNames) {
  const summary = $('#error-summary');
  if (!invalidNames.length) { summary.hidden = true; return; }
  const count = invalidNames.length;
  $('#error-summary-title').textContent = count === 1
    ? 'Ελέγξτε το πεδίο με κόκκινο: 1 πεδίο χρειάζεται διόρθωση.'
    : `Ελέγξτε τα πεδία με κόκκινο: ${count} πεδία χρειάζονται διόρθωση.`;
  $('#error-summary-list').innerHTML = invalidNames
    .map(name => `<li><a href="#field-${name}" data-field="${name}">${RULES[name].label}</a></li>`).join('');
  summary.hidden = false;
}
const currentInvalid = () => FIELD_ORDER.filter(name => hasError(name));

/** Εστίαση στο πρώτο στοιχείο ενός πεδίου (σε radio: στην πρώτη επιλογή) */
function focusField(name) {
  const control = field(name);
  const element = control instanceof RadioNodeList ? control[0] : control;
  $(`#field-${name}`).scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
  element.focus({ preventScroll: true });
}

function updateDescriptionCount() {
  $('#description-count').textContent = `${field('description').value.length} / 1000`;
}

function toggleOtherEquipment() {
  const show = field('equipment').value === 'other';
  $('#field-equipmentOther').hidden = !show;
  if (!show) { field('equipmentOther').value = ''; setFieldError('equipmentOther', ''); }
}

/** Προσυμπλήρωση από άλλες οθόνες: ?service=repair&point=metamorfosi */
function prefillForm(params) {
  const service = params.get('service');
  const point = params.get('point');
  if (service && findService(service)) {
    $(`input[name="service"][value="${service}"]`, form).checked = true;
    setFieldError('service', '');
  }
  if (point && findPoint(point)) field('point').value = point;
  if (!$('#error-summary').hidden) updateErrorSummary(currentInvalid());
}

function setSubmitting(state) {
  submitting = state;
  const button = $('#submit-button');
  button.classList.toggle('is-loading', state);
  button.setAttribute('aria-busy', String(state));
  $('.btn__text', button).textContent = state ? 'Αποστολή…' : 'Υποβολή αιτήματος';
  const iconEl = $('svg, .spinner', button);
  iconEl.outerHTML = state ? '<span class="spinner" aria-hidden="true"></span>' : icon('send');
}

function collectSubmission() {
  const equipmentSelect = field('equipment');
  const equipmentLabel = equipmentSelect.value === 'other'
    ? `Άλλο: ${field('equipmentOther').value.trim()}`
    : equipmentSelect.options[equipmentSelect.selectedIndex].text;
  const random = new Uint16Array(1);
  crypto.getRandomValues(random);
  return {
    ticket: `UT-${new Date().getFullYear()}-${String(random[0] % 10000).padStart(4, '0')}`,
    service: findService(field('service').value).title,
    equipment: equipmentLabel,
    priority: field('priority').value,
    point: findPoint(field('point').value)?.name || 'Χωρίς προτίμηση',
    checks: $$('input[name="checks"]:checked', form).map(input => CHECKS[input.value]),
    actions: field('actions').value.trim(),
    fullName: field('fullName').value.trim(),
    email: field('email').value.trim(),
    phone: field('phone').value.trim()
  };
}

function resetForm() {
  form.reset();
  FIELD_ORDER.forEach(name => setFieldError(name, ''));
  toggleOtherEquipment();
  updateDescriptionCount();
  $('#error-summary').hidden = true;
}

function onSubmit(event) {
  event.preventDefault();
  if (submitting) return; // προστασία από διπλό πάτημα

  const invalid = FIELD_ORDER.filter(name => !validateField(name));
  if (invalid.length) {
    updateErrorSummary(invalid);
    focusField(invalid[0]);
    return;
  }

  // Προσομοίωση αποστολής: καθυστέρηση 1,2 δευτερολέπτων, χωρίς δίκτυο
  setSubmitting(true);
  window.setTimeout(() => {
    lastSubmission = collectSubmission();
    resetForm();
    setSubmitting(false);
    goReplace('#/confirmation'); // το «πίσω» δεν επιστρέφει στη φόρμα που υποβλήθηκε
  }, 1200);
}

function bindForm() {
  form.addEventListener('submit', onSubmit);

  // Έξοδος από πεδίο: έλεγχος μόνο αν έχει γραφτεί κάτι ή αν ήδη δείχνει σφάλμα
  form.addEventListener('focusout', event => {
    const name = event.target.name;
    if (!RULES[name] || event.target.type === 'radio') return;
    if (fieldHasValue(name) || hasError(name)) validateField(name);
    if (!$('#error-summary').hidden) updateErrorSummary(currentInvalid());
  });

  // Πληκτρολόγηση: το σφάλμα φεύγει μόλις διορθωθεί
  form.addEventListener('input', event => {
    const name = event.target.name;
    if (name === 'description') updateDescriptionCount();
    if (RULES[name] && hasError(name)) {
      validateField(name);
      if (!$('#error-summary').hidden) updateErrorSummary(currentInvalid());
    }
  });

  // Επιλογές (radio, select): είναι ρητή επιλογή, οπότε ελέγχονται αμέσως
  form.addEventListener('change', event => {
    const name = event.target.name;
    if (name === 'equipment') toggleOtherEquipment();
    if (event.target.type === 'radio' || event.target.tagName === 'SELECT') {
      if (RULES[name]) validateField(name);
      if (!$('#error-summary').hidden) updateErrorSummary(currentInvalid());
    }
  });

  // Links της σύνοψης λαθών: εστίαση στο πεδίο
  $('#error-summary').addEventListener('click', event => {
    const link = event.target.closest('a[data-field]');
    if (!link) return;
    event.preventDefault();
    focusField(link.dataset.field);
  });
}

/* ---------------------------------------------------------
   7. ΕΠΙΒΕΒΑΙΩΣΗ ΥΠΟΒΟΛΗΣ
   --------------------------------------------------------- */

function renderConfirmation() {
  const s = lastSubmission;
  if (!s) return;
  const priority = PRIORITIES[s.priority];
  $('#confirm-ticket').textContent = s.ticket;
  $('#confirm-sla').textContent = `Ένας τεχνικός θα επικοινωνήσει μαζί σας ${priority.sla}.`;

  const rows = [
    ['Υπηρεσία', escapeHTML(s.service)],
    ['Εξοπλισμός', escapeHTML(s.equipment)],
    ['Προτεραιότητα', `<span class="priority__dot priority__dot--${s.priority}" aria-hidden="true"></span>${priority.label}`],
    ['Σημείο εξυπηρέτησης', escapeHTML(s.point)],
    ['Έλεγχος πριν από την επέμβαση', s.checks.length ? escapeHTML(s.checks.join(', ')) : 'Απόφαση τεχνικού']
  ];
  if (s.actions) rows.push(['Ενέργειες μέχρι τώρα', escapeHTML(s.actions)]);
  rows.push(['Επικοινωνία', `${escapeHTML(s.fullName)}<br>${escapeHTML(s.email)}<br>${escapeHTML(s.phone)}`]);

  $('#confirm-summary').innerHTML = rows.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('');
}

/* ---------------------------------------------------------
   8. ΔΙΑΔΡΑΣΤΙΚΟΣ ΧΑΡΤΗΣ (Leaflet + OpenStreetMap, χωρίς API key)
   --------------------------------------------------------- */

let map = null;
const markers = {};
let selectedPointId = null;

const MARKER_ICON_HTML = `
  <div class="marker">
    <svg viewBox="0 0 36 46" aria-hidden="true">
      <path class="marker__pin" d="M18 44.5C18 44.5 2 28.6 2 17.5a16 16 0 0 1 32 0C34 28.6 18 44.5 18 44.5Z"/>
      <circle class="marker__dot" cx="18" cy="17.5" r="6"/>
    </svg>
  </div>`;

function popupHTML(p) {
  const tel = `+30${p.phone.replace(/\s/g, '')}`;
  return `
    <div class="popup-body">
      <span class="tag">${p.specialty}</span>
      <p class="popup__title">${p.name}</p>
      <p class="meta-line">${icon('map-pin')}<span>${p.area}</span></p>
      <p class="meta-line">${icon('clock')}<span>${p.hours}</span></p>
      <p class="meta-line">${icon('phone')}<a href="tel:${tel}">${p.phone}</a></p>
      <p class="meta-line">${icon('mail')}<a href="mailto:${p.email}">${p.email}</a></p>
      <a class="btn btn--primary btn--block" href="#/request?point=${p.id}">Αίτημα σε αυτό το σημείο</a>
    </div>`;
}

/** Δημιουργία του χάρτη την πρώτη φορά που εμφανίζεται η οθόνη
    (το Leaflet χρειάζεται ορατό στοιχείο για να υπολογίσει το μέγεθός του). */
function initMap() {
  if (typeof L === 'undefined') {
    $('#map').innerHTML = '<p class="map-fallback">Ο χάρτης δεν φορτώθηκε. Ελέγξτε τη σύνδεση στο διαδίκτυο. Τα σημεία εξυπηρέτησης εμφανίζονται στη λίστα.</p>';
    return false;
  }

  map = L.map('map', {
    zoomControl: false,
    scrollWheelZoom: false, // η ροδέλα ενεργοποιείται μόνο αφού ο χρήστης πατήσει τον χάρτη
    minZoom: 8
  });

  L.control.zoom({ position: 'topright', zoomInTitle: 'Μεγέθυνση', zoomOutTitle: 'Σμίκρυνση' }).addTo(map);

  // Χαρτογραφικά πλακίδια OpenStreetMap: δεν απαιτούν API key, απαιτούν όμως αναφορά πηγής
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');

  // Πρώτα ορίζεται η προβολή: το Leaflet δημιουργεί τα markers μόνο σε χάρτη με κέντρο και zoom
  fitAllPoints();

  const markerIcon = L.divIcon({
    className: 'marker-icon',
    html: MARKER_ICON_HTML,
    iconSize: [48, 48],   // περιοχή αφής 48 × 48
    iconAnchor: [24, 47], // η μύτη της πινέζας πάνω στο σημείο
    popupAnchor: [0, -44]
  });

  POINTS.forEach(p => {
    const marker = L.marker([p.lat, p.lng], { icon: markerIcon, title: p.name, keyboard: true, riseOnHover: true })
      .addTo(map)
      .bindPopup(popupHTML(p), { minWidth: 232, maxWidth: 232, autoPanPadding: [16, 16] });
    marker.getElement().setAttribute('aria-label', `${p.name}: ${p.specialty}`);
    // Το Leaflet ανοίγει/κλείνει το popup με το πάτημα· η επιλογή ακολουθεί την κατάσταση του popup
    marker.on('click', () => selectPoint(marker.isPopupOpen() ? p.id : null, { openPopup: false }));
    markers[p.id] = marker;
  });

  // Κλείσιμο popup → καμία επιλογή
  map.on('popupclose', event => {
    if (selectedPointId && markers[selectedPointId].getPopup() === event.popup) selectPoint(null);
  });

  // Ροδέλα ποντικιού μόνο όταν ο χρήστης «μπει» στον χάρτη
  map.on('click focus', () => map.scrollWheelZoom.enable());
  map.on('blur mouseout', () => map.scrollWheelZoom.disable());
  return true;
}

function fitAllPoints() {
  map.fitBounds(L.latLngBounds(POINTS.map(p => [p.lat, p.lng])), { padding: [48, 48] });
}

function enterMap(param) {
  if (!map && !initMap()) return;
  map.invalidateSize(); // ο χάρτης ήταν κρυφός: ξαναμετράει το μέγεθός του
  if (param && findPoint(param)) selectPoint(param, { pan: true, updateHash: false });
}

/** Επιλογή σημείου από τον χάρτη ή τη λίστα (null = καμία επιλογή) */
function selectPoint(id, { pan = false, openPopup = true, updateHash = true } = {}) {
  selectedPointId = id;

  Object.entries(markers).forEach(([key, marker]) => {
    const isSelected = key === id;
    marker.getElement()?.querySelector('.marker').classList.toggle('is-selected', isSelected);
    marker.setZIndexOffset(isSelected ? 1000 : 0);
  });
  $$('.point-card').forEach(card => {
    const isSelected = card.dataset.point === id;
    card.classList.toggle('is-selected', isSelected);
    card.setAttribute('aria-pressed', String(isSelected));
  });

  if (updateHash && currentView === 'map') replaceHash(id ? `#/map/${id}` : '#/map');
  if (!id || !map) return;

  const point = findPoint(id);
  if (pan) {
    // Το σημείο τοποθετείται χαμηλότερα από το κέντρο, ώστε να χωρά το popup από πάνω του.
    // Χωρίς animation: αλλιώς η κίνηση τελειώνει αφού έχει τοποθετηθεί το popup και το κόβει.
    const zoom = Math.max(map.getZoom(), 12);
    const shifted = map.project([point.lat, point.lng], zoom).subtract([0, 110]);
    map.setView(map.unproject(shifted, zoom), zoom, { animate: false });
  }
  if (openPopup && !markers[id].isPopupOpen()) markers[id].openPopup();
}

function bindPointList() {
  $('#point-list').addEventListener('click', event => {
    const card = event.target.closest('.point-card');
    if (!card || !map) return;
    // Στο κινητό η λίστα είναι κάτω από τον χάρτη: φέρνουμε τον χάρτη στην οθόνη
    if (window.matchMedia('(max-width: 1023px)').matches) {
      $('#map').scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    selectPoint(card.dataset.point, { pan: true });
  });
}

/* ---------------------------------------------------------
   9. ΕΚΚΙΝΗΣΗ
   --------------------------------------------------------- */

renderHomeServices();
renderServiceCards();
renderPointOptions();
renderPointList();
bindServiceCards();
bindForm();
bindPointList();
$('#back-button').addEventListener('click', onBackClick);
window.addEventListener('hashchange', onHashChange);
render();
