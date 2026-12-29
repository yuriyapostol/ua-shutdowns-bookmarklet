document.currentScript?.remove();
void (function start() {
'use strict';
if (!document.body) { document.addEventListener('DOMContentLoaded', start, { once: true }); return; }
const panelCss = ":host {\n  all: initial;\n  position: fixed;\n  z-index: 2147483647;\n  inset: 16px 16px auto auto;\n  box-sizing: border-box;\n  width: min(420px, calc(100vw - 32px));\n  max-height: calc(100dvh - 32px);\n  margin: 0;\n  padding: 0;\n  overflow: auto;\n  border: 1px solid #cfcfcf;\n  border-top: 5px solid #ffe300;\n  border-radius: 10px;\n  background: #fff;\n  box-shadow: 0 6px 18px rgb(0 16 24 / 16%);\n  color: #001018;\n  color-scheme: light;\n  direction: ltr;\n  font: 15px/1.3 Roboto, Arial, sans-serif;\n}\n:host([hidden]) { display: none; }\n:host::backdrop { background: transparent; pointer-events: none; }\n* { box-sizing: border-box; }\n[hidden] { display: none !important; }\nsection { padding: 24px; }\nheader { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }\nheader img { flex: none; width: 36px; height: 36px; }\n.heading { flex: 1; min-width: 0; }\n.brand { margin: 0 0 4px; font-size: 12px; color: #5a636b; }\nh2 { margin: 0; font-size: 22px; line-height: 26px; }\nbutton, .region {\n  border: 0;\n  background: #ebebec;\n  color: #001018;\n  font: inherit;\n  cursor: pointer;\n}\nbutton:focus-visible, a:focus-visible, textarea:focus-visible {\n  outline: 2px solid #0068a6;\n  outline-offset: 2px;\n}\n.close {\n  flex: none;\n  width: 32px;\n  height: 32px;\n  margin: -4px -4px 0 0;\n  padding: 0;\n  border-radius: 50%;\n  background: transparent;\n  font-size: 24px;\n  line-height: 1;\n}\n.close:hover, .region:hover { background: #ebebec; }\n.dates { display: flex; justify-content: center; gap: 6px; margin-bottom: 10px; }\n.day { padding: 4px 10px; border-radius: 12px; font-size: 14px; }\n.day:hover, .day[aria-pressed=\"true\"], .copy { background: #ffe300; }\n.card { padding: 12px; border: 1px solid #cfcfcf; border-radius: 10px; overflow-wrap: anywhere; }\n.address { display: block; margin: 4px 0; font-size: 16px; }\n.meta, .feedback { color: #5a636b; font-size: 14px; }\n.date { display: block; margin: 12px 0 6px; color: #5a636b; font-size: 14px; }\n.intervals, .region-list { margin: 0; padding: 0; list-style: none; }\n.intervals { font-variant-numeric: tabular-nums; line-height: 1.55; }\n.line-label { display: block; margin: 8px 0 2px; }\n.note { margin: 0; }\n.warning { padding: 10px; border-radius: 8px; background: #fff8cc; color: #5a4a00; }\n.copy { min-height: 42px; width: 100%; margin-top: 12px; padding: 8px 16px; border-radius: 60px; }\n.copy:hover { background: #f0d500; }\n.feedback { margin: 8px 0 0; }\ntextarea {\n  display: block;\n  width: 100%;\n  min-height: 88px;\n  margin-top: 8px;\n  padding: 8px;\n  border: 1px solid #cfcfcf;\n  border-radius: 10px;\n  font: inherit;\n  resize: vertical;\n}\n.region-list { margin-top: 10px; }\n.region {\n  display: block;\n  padding: 8px 10px;\n  border-radius: 8px;\n  background: #fff;\n  text-decoration: underline;\n  text-underline-offset: 2px;\n}\n@media (max-width: 600px) {\n  :host { inset: auto 12px 12px; width: auto; max-height: calc(65dvh - 12px); }\n  section { padding: 16px; }\n}\n";
const brandIcon = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAACXBIWXMAAAWJAAAFiQFtaJ36AAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAABOVJREFUaIHNmV1sFFUUx3+3X5QWItCiaURBCJIgwUIIQaElgW2MH4DGGDRGQwwPiGA0auLHg4YH3/QBn0iMxtgiAT9QUChphAgG0NS2IYpSrUDBKtJCy7ZCy/bvw2w/prszO7N7J+Ek9+GePWf+/zPn7r1n7jGSsCHGmJuBaqAKWApMTo4i4CrQDjQBR4A9kv61AiwppwFUArVAP6CA4zrwFVCdM34OxCuSJIKS9hrbgVuy5WGyWULGmDXA+0B5ut/z8+G2CigtgeJx0H0FzpyDgeuej+wCnpO0IzSZLN7866R5kxNK0aZ16OuPUPdJpHb36GtFB3eiF9ajKZPSZmIQ2BzpEgI2jwUeV4TefBF1nkgl7TV6T6E3NqPCgrSBvBpJAMDjybc0DDZ3NmraH5z42HGiAc2bkzYTq63+B4wx5cBJRq35xZXQ8AlMnBB61brkUjc88DQc+8mlvgjMl9SRyT8vIM5WRpGfNwf2fZw7eYDJN0F9Hcyd7VKXA9uC+GfMgDFmOXBoaF5UCI37nCBsSvPPsGQ1XOt3qRdIavbzC5KBl0ZPXtlgnzxA5V3w2qYU9cuZ/HwzkCwP/gLyAcomw9njUDI+e6J+0nUZpi+BeO+wagCYJumCl0+mDMwC2oYmTz0aHXmAKZNg3WMuVSGw3M/HNwBJRyXdufFJFq9dxbZVNXyKk5HI5MGVKaoqP/ssSgmTRweVJKhBxDAsBazlpScOU+ZBIjGsapS0yJNNNrWQS06bYopYxiAxDDHEAoJvz2ll1lJoOzs8bZd0u5dtQS5AAMzQVaAhOeC8KQNWIGJADTADMGEeWVrimvpmN/cAxsqt6gR2Abs4Y+4gf2QTCCrji13TUj/bnFKdUfJZkY1b12XXtM/PNtoADLGwLtf64ex5l+qcn32EAZg8ROqmmEF+aIb+AZeqxc8+ugA6qASmhnXbtTdFdcTPProAEuGXT7wXtu92qQaAL/x8ogtA1IR12foBdF5yqQ5Iuujnk/tBlk5Om2IK6CLECf3bH7Dwfuj7z6WulnTYzy+aDORRRQjyPXFYuzGFfH0m8g5UFJIXfP33xGHNM9Dyi1sNbAgGFY0EWv+n2mDZI3DoqEstnDui00GeYT+Av81U4G4/k3gvvP0eVN4HJ35N+fktSbVB4ezXQgOsxKS+mEQCjjfBzr1Q+3nKbgPOm98iaUsYOPsBjCofWv+EhiPQcBi+/R4u93h6XQGelVQXGi/bS1WPy6/yD9+hY/0TaMa0wJe73wDTs8a0RPx5oBFIBCQ9gHOzfW+u2LaW0ExgYQabbuAgsB/4LNMJG1SsnMTGmIeAPWPUCaCZka+17yT1j/XNGdtSABOBTpw20hDhA5K6PezLb6gMABhjyiR1evxWCtwDxJJjPjDVK8BQuFEUc8aYfJze2RDhapxm32h5WNKXuWJZOweMMTMZIRzD6VD6SQy4MQIwxuwA1gY0H8Rpt/5uA9tWBlrwD6AD59OwAadHnLFxEVRs7UKLgB9HqeLAMZI7kqTGnEG8sC0FkAfsZoR0o6REGrsCSd7N1mywI/mkHHq4E9hcGL5mXCipwiaG9WrUGFOBQ7YGWInT0R8S31u2bMR+OQ3v4rRk00m9dTSb5XRyOc7G2XXGVqAXgJm28ax/UkpqxSkbtgP/AOeBOpzSOfRNdSb5H1CP7AD+s36WAAAAAElFTkSuQmCC";
'use strict';

const DtekSites = (() => {
  const regions = [
    { id: 'kem', name: 'Київ', operator: 'Київські електромережі', city: 'Київ' },
    { id: 'krem', name: 'Київська область', operator: 'Київські регіональні електромережі' },
    { id: 'dnem', name: 'Дніпропетровська область', operator: 'Дніпровські електромережі' },
    { id: 'oem', name: 'Одеська область', operator: 'Одеські електромережі' },
    { id: 'dem', name: 'Донецька область', operator: 'Донецькі електромережі' }
  ].map(region => Object.freeze({ ...region, host: `dtek-${region.id}.com.ua`,
    url: `https://www.dtek-${region.id}.com.ua/ua/shutdowns` }));
  function forUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:') return null;
      return regions.find(region => url.hostname === region.host || url.hostname === 'www.' + region.host) || null;
    } catch { return null; }
  }
  return Object.freeze({ regions: Object.freeze(regions),
    get: id => regions.find(region => region.id === id) || null, forUrl });
})();
// Schedule and queue functions from UA Shutdowns 7c9c49b (MIT).
'use strict';

const DtekSchedule = (() => {
  function pageStatus(root) {
    // The notice remains on the page after the visitor dismisses the modal.
    const notices = root.querySelectorAll?.('.m-attention__text') || [];
    for (const notice of notices) {
      const text = notice.textContent.replace(/\s+/g, ' ').toLocaleLowerCase('uk');
      if (/екстрен(?:і|их) відключен/.test(text) && /графіки(?: відключень)? (?:при цьому )?не діють/.test(text)) return 'emergency';
    }
    // Other banners and incomplete pages do not establish a schedule status.
    return root.querySelector?.('.discon-input-wrapper #house_num') ? 'regular' : null;
  }

  function dateKey(value = Date.now()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date(value));
    const part = name => parts.find(item => item.type === name).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }

  function intervals(slots) {
    if (slots.length !== 24) return null;
    const ordered = [...slots].sort((a, b) => a.start - b.start);
    const result = [];
    for (let hour = 0; hour < 24; hour++) {
      const { start, end, state } = ordered[hour];
      if (start !== hour * 60 || end !== start + 60 || !['yes', 'no', 'first', 'second'].includes(state)) return null;
      // DTEK's legend marks the half WITHOUT electricity, not the half with it.
      if (state === 'yes') continue;
      const from = start + (state === 'second' ? 30 : 0);
      const to = end - (state === 'first' ? 30 : 0);
      const previous = result[result.length - 1];
      if (previous && previous[1] === from) previous[1] = to;
      else result.push([from, to]);
    }
    return result;
  }

  function timeRange(text) {
    const match = text.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?$/);
    return match ? [Number(match[1]) * 60 + Number(match[2] || 0), Number(match[3]) * 60 + Number(match[4] || 0)] : null;
  }

  function read(root, date = dateKey()) {
    const days = root.querySelectorAll?.('#discon-fact .discon-fact-table') || [];
    const day = [...days].find(element => {
      const seconds = Number(element.getAttribute('rel'));
      return seconds > 0 && Number.isFinite(new Date(seconds * 1000).valueOf()) && dateKey(seconds * 1000) === date;
    });
    if (!day) return null;
    const groups = [...day.querySelectorAll('.grouptab')];
    if (!groups.length || groups.length > 2) return null;
    const lines = [];
    for (const group of groups) {
      const slots = [];
      for (const table of group.querySelectorAll('table')) {
        const headers = [...table.querySelectorAll('thead th[scope="col"]')];
        for (const row of table.querySelectorAll('tbody tr')) {
          const cells = [...row.children].filter(cell => [...cell.classList].some(name => name.startsWith('cell-')));
          const desktop = cells.length === 24 && headers.length === 24;
          if (!desktop && cells.length !== 1) return null;
          for (let index = 0; index < cells.length; index++) {
            const range = timeRange((desktop ? headers[index] : row.children[0]).textContent);
            const states = { 'cell-non-scheduled': 'yes', 'cell-scheduled': 'no',
              'cell-first-half': 'first', 'cell-second-half': 'second' };
            const state = Object.keys(states).find(name => cells[index].classList.contains(name));
            if (!range || !state) return null;
            slots.push({ start: range[0], end: range[1], state: states[state] });
          }
        }
      }
      const outages = intervals(slots);
      if (!outages) return null;
      lines.push(outages);
    }
    return { date, lines };
  }

  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }

  function shiftDate(date, offset) {
    if (!validDate(date)) return null;
    const day = new Date(date + 'T12:00:00Z');
    day.setUTCDate(day.getUTCDate() + offset);
    const next = day.toISOString().slice(0, 10);
    return validDate(next) ? next : null;
  }

  function format(minutes) {
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  }

  return { pageStatus, dateKey, shiftDate, intervals, read, format };
})();

function queueFromRaw(raw) {
  const groups = raw.split(',').map(value => value.trim().match(/^(?:GPV)?(\d+(?:\.\d+)?)$/)?.[1]);
  return groups.length && groups.every(Boolean) ? [...new Set(groups)].join(', ') : '';
}

function hasCurrentOutageResult(root) {
  const message = root.querySelector('#showCurOutage.active > p');
  return Boolean(message?.getClientRects().length);
}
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
})();
