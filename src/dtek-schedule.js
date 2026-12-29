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
