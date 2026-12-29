const instanceKey = Symbol.for('ua-shutdowns-bookmarklet');
if (globalThis[instanceKey]) {
  globalThis[instanceKey]();
  return;
}

const region = DtekSites.forUrl(location.href);
const isSchedulePage = region && /^\/ua\/shutdowns\/?$/.test(location.pathname);
const host = document.createElement('ua-shutdowns-bookmarklet');
host.lang = 'uk';
const shadow = host.attachShadow({ mode: 'open' });
const sheet = new CSSStyleSheet();
sheet.replaceSync(panelCss);
shadow.adoptedStyleSheets = [sheet];

function element(tag, parent, { text, className, attributes } = {}) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  for (const [name, value] of Object.entries(attributes || {})) node.setAttribute(name, value);
  parent.append(node);
  return node;
}

const panel = element('section', shadow, { attributes: { 'aria-labelledby': 'heading' } });
const header = element('header', panel);
element('img', header, { attributes: { src: brandIcon, alt: '' } });
const heading = element('div', header, { className: 'heading' });
element('p', heading, { className: 'brand', text: 'UA Shutdowns: DTEK' });
element('h2', heading, { text: 'Графік відключень світла', attributes: { id: 'heading' } });
const close = element('button', header, {
  text: '×', className: 'close', attributes: { type: 'button', 'aria-label': 'Закрити' }
});
const dates = element('div', panel, {
  className: 'dates', attributes: { role: 'group', 'aria-label': 'Дата графіка' }
});
const days = ['сьогодні', 'завтра'].map(text => element('button', dates, {
  text, className: 'day', attributes: { type: 'button', 'aria-pressed': 'false' }
}));
const content = element('div', panel, { attributes: { 'aria-live': 'polite' } });
const copy = element('button', panel, {
  text: 'Копіювати графік', className: 'copy', attributes: { type: 'button' }
});
const feedback = element('p', panel, { className: 'feedback', attributes: { role: 'status' } });

const fieldIds = ['city', 'street', 'house_num'];
const noOutages = 'За графіком відключень немає';
const emergency = 'ДТЕК повідомляє про екстрені відключення. Графіки відключень не діють.';
let selectedDay = 0;
let copyText = '';
let previousFocus;
let manualCopy;

function addressOnPage() {
  const inputs = fieldIds.map(id => document.querySelector('.discon-input-wrapper #' + id));
  const [city, street, house] = inputs.map(input => input && !input.disabled ? input.value.trim() : '');
  const locality = region.city || city;
  if (!locality || !street || !house || inputs.some(input =>
    input?.closest('.discon-input-wrapper.open, .discon-input-wrapper.preloader-spinner'))) return null;
  const raw = inputs[2].getAttribute('data-key-group') || '';
  const queue = queueFromRaw(raw);
  return { locality, street, house, queue, key: JSON.stringify([locality, street, house]) };
}

function resultOnPage() {
  const root = document.getElementById('discon-fact');
  if (!root?.getClientRects().length || getComputedStyle(root).visibility !== 'visible' ||
      root.closest('[aria-busy="true"], [aria-hidden="true"]')) return null;
  const parts = [...root.querySelectorAll('.discon-fact-table .grouptab tbody tr, .discon-info-message')];
  if (!parts.length) return null;
  return { root, parts, markup: parts.map(part => part.innerHTML).join('\n') };
}

function sameResult(left, right) {
  return left?.root === right?.root && left.markup === right.markup &&
    left.parts.length === right.parts.length && left.parts.every((part, index) => part === right.parts[index]);
}

let confirmedAddress;
let lastSeenResult;
let pendingResult;
let waitingForAddress = false;

function readPage() {
  if (DtekSchedule.pageStatus(document) === 'emergency') return { message: emergency, warning: true };
  const address = addressOnPage();
  const result = resultOnPage();

  // Once this tab has been observed, never relabel an existing table with newly typed fields.
  if (!address || (confirmedAddress && confirmedAddress !== address.key)) {
    if (!waitingForAddress) pendingResult = lastSeenResult ?? result;
    waitingForAddress = true;
  }
  if (result) lastSeenResult = result;
  if (!address) return { message: 'Виберіть адресу й будинок зі списків на сайті ДТЕК.' };
  if (!result && hasCurrentOutageResult(document)) {
    return { message: 'ДТЕК показує поточний стан електропостачання. Графік для вибраного будинку недоступний.' };
  }
  if (!result || (waitingForAddress && pendingResult && sameResult(pendingResult, result))) {
    return { message: 'Дочекайтеся, поки ДТЕК покаже графік для вибраного будинку.' };
  }
  waitingForAddress = false;
  confirmedAddress = address.key;
  return { address };
}

const dayLabel = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
});

function clearManualCopy() {
  manualCopy?.remove();
  manualCopy = null;
  feedback.textContent = '';
}

function render() {
  clearManualCopy();
  copyText = '';
  dates.hidden = true;
  copy.hidden = true;
  content.replaceChildren();

  if (!isSchedulePage) {
    element('p', content, { className: 'note', text: 'Відкрийте свій сайт ДТЕК. Виберіть будинок і запустіть закладку ще раз.' });
    const list = element('ul', content, { className: 'region-list' });
    for (const site of DtekSites.regions) {
      element('a', element('li', list), { className: 'region', text: site.name, attributes: { href: site.url } });
    }
    return;
  }

  const { address, message, warning } = readPage();
  if (message) {
    element('p', content, { className: warning ? 'note warning' : 'note', text: message });
    return;
  }

  dates.hidden = false;
  days.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selectedDay)));
  const today = DtekSchedule.dateKey();
  const date = selectedDay ? DtekSchedule.shiftDate(today, 1) : today;
  const label = dayLabel.format(new Date(date + 'T12:00:00Z'));
  const street = address.street + ', ' + address.house;
  const card = element('div', content, { className: 'card' });
  element('span', card, { text: address.locality });
  element('strong', card, { className: 'address', text: street });
  if (address.queue) element('span', card, { className: 'meta', text: 'Черга ' + address.queue });
  element('time', card, { className: 'date', text: label + ' · за київським часом', attributes: { datetime: date } });

  const schedule = DtekSchedule.read(document, date);
  if (!schedule) {
    const when = selectedDay ? 'завтра' : 'сьогодні';
    element('p', card, { className: 'note', text: 'Графік на ' + when + ' недоступний.' });
    return;
  }
  const lines = ['Графік відключень ДТЕК · ' + label,
    [address.locality, street, address.queue && 'черга ' + address.queue].filter(Boolean).join(' · ')];
  schedule.lines.forEach((intervals, index) => {
    if (schedule.lines.length > 1) {
      const lineLabel = 'Лінія ' + (index + 1);
      element('strong', card, { className: 'line-label', text: lineLabel });
      lines.push(lineLabel);
    }
    const list = element('ul', card, { className: 'intervals' });
    const ranges = intervals.length ? intervals.map(([start, end]) =>
      DtekSchedule.format(start) + '–' + DtekSchedule.format(end)) : [noOutages];
    for (const range of ranges) element('li', list, { text: range });
    lines.push(...ranges);
  });
  copyText = lines.join('\n');
  copy.hidden = false;
}

let updateTimer;

function pageChanged() {
  clearTimeout(updateTimer);
  if (host.isConnected) {
    render();
  } else {
    readPage();
  }
}

function scheduleRender() {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(pageChanged, 120);
}

if (isSchedulePage) {
  const relevant = '#discon-fact, #showCurOutage, .discon-input-wrapper, #city, #street, #house_num, .m-attention__text';
  const matchesPage = node => node.nodeType === Node.ELEMENT_NODE &&
    (node.matches(relevant) || node.querySelector(relevant));
  const observer = new MutationObserver(records => {
    if (records.some(({ target, addedNodes, removedNodes }) =>
      (target.nodeType === Node.ELEMENT_NODE ? target : target.parentElement)?.closest(relevant) ||
      [...addedNodes, ...removedNodes].some(matchesPage))) scheduleRender();
  });
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
  for (const type of ['input', 'change']) {
    document.addEventListener(type, event => {
      if (fieldIds.includes(event.target.id)) pageChanged();
    }, true);
  }
}

for (const [index, button] of days.entries()) {
  button.addEventListener('click', () => {
    selectedDay = index;
    render();
  });
}

copy.addEventListener('click', async () => {
  render();
  if (!copyText) return;
  const text = copyText;
  try {
    await navigator.clipboard.writeText(text);
    if (host.isConnected && text === copyText) feedback.textContent = 'Графік скопійовано';
  } catch {
    if (!host.isConnected || text !== copyText || manualCopy) return;
    feedback.textContent = 'Скопіюйте виділений текст вручну.';
    manualCopy = element('textarea', panel, { attributes: { readonly: '', 'aria-label': 'Текст графіка' } });
    manualCopy.value = text;
    manualCopy.focus();
    manualCopy.select();
  }
});

function closePanel() {
  host.remove();
  clearManualCopy();
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
}
close.addEventListener('click', closePanel);
shadow.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.stopPropagation();
    closePanel();
  }
});

globalThis[instanceKey] = () => {
  if (!host.isConnected) {
    previousFocus = document.activeElement;
    document.body.append(host);
    if (host.showPopover) host.showPopover();
    selectedDay = 0;
  }
  render();
  close.focus({ preventScroll: true });
  return true;
};

if (host.showPopover) host.setAttribute('popover', 'manual');
globalThis[instanceKey]();
