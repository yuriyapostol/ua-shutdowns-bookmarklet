'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = name => readFileSync(require.resolve('../src/' + name), 'utf8');
const { DtekSchedule, DtekSites, hasCurrentOutageResult, queueFromRaw } = runInNewContext(
  source('dtek-schedule.js') + '\n' + source('dtek-sites.js') + '\n({ DtekSchedule, DtekSites, hasCurrentOutageResult, queueFromRaw })', { URL }
);
const plain = value => JSON.parse(JSON.stringify(value));

// UA Shutdowns tests/dtek-schedule.test.cjs at 7c9c49b.
const slots = (overrides = {}) => Array.from({ length: 24 }, (_, hour) =>
  ({ start: hour * 60, end: (hour + 1) * 60, state: overrides[hour] || 'yes' }));

test('merges full hours and adjacent half hours into continuous outages', () => {
  const states = { 2: 'second', 13: 'first' };
  for (let hour = 3; hour < 13; hour++) states[hour] = 'no';
  assert.deepEqual(plain(DtekSchedule.intervals(slots(states))), [[150, 810]]);
});

test('first and second indicate the half without electricity', () => {
  assert.deepEqual(plain(DtekSchedule.intervals(slots({ 2: 'first', 4: 'second', 5: 'first' }))), [[120, 150], [270, 330]]);
  assert.deepEqual(plain(DtekSchedule.intervals(slots({ 2: 'first', 3: 'second' }))), [[120, 150], [210, 240]]);
});

test('handles midnight, all-day outages and a day without outages', () => {
  assert.deepEqual(plain(DtekSchedule.intervals(slots({ 0: 'first', 23: 'second' }))), [[0, 30], [1410, 1440]]);
  assert.deepEqual(plain(DtekSchedule.intervals(slots(Object.fromEntries(Array.from({ length: 24 }, (_, h) => [h, 'no']))))), [[0, 1440]]);
  assert.deepEqual(plain(DtekSchedule.intervals(slots())), []);
  assert.equal(DtekSchedule.format(0), '00:00');
  assert.equal(DtekSchedule.format(150), '02:30');
  assert.equal(DtekSchedule.format(1440), '24:00');
});

test('rejects missing hours, duplicates and unknown states rather than inventing availability', () => {
  assert.equal(DtekSchedule.intervals(slots().slice(0, 23)), null);
  const duplicate = slots();
  duplicate[23] = duplicate[22];
  assert.equal(DtekSchedule.intervals(duplicate), null);
  assert.equal(DtekSchedule.intervals(slots({ 2: 'unknown' })), null);
});

function fixture({ mobile = false, states = {}, date = '2026-11-15', secondLine } = {}) {
  const types = { yes: 'cell-non-scheduled', no: 'cell-scheduled', first: 'cell-first-half', second: 'cell-second-half' };
  const cell = state => {
    const classList = [types[state] || 'cell-unknown'];
    classList.contains = value => classList.includes(value);
    return { classList };
  };
  const label = hour => ({ classList: [], textContent: `${String(hour).padStart(2, '0')}-${String(hour + 1).padStart(2, '0')}` });
  const group = values => {
    const hours = slots(values);
    const table = subset => ({ querySelectorAll(selector) {
      if (selector === 'thead th[scope="col"]') return mobile ? [] : hours.map((_, hour) => label(hour));
      return mobile ? subset.map(({ start, state }) => ({ children: [label(start / 60), cell(state)] })) :
        [{ children: [{ classList: [] }, ...hours.map(({ state }) => cell(state))] }];
    } });
    return { querySelectorAll: () => mobile ? [table(hours.slice(0, 12)), table(hours.slice(12))] : [table(hours)] };
  };
  const day = {
    getAttribute: () => String(Date.parse(date + 'T12:00:00Z') / 1000),
    querySelectorAll: () => [group(states), ...(secondLine ? [group(secondLine)] : [])]
  };
  return { querySelectorAll: () => [day] };
}

test('reads both desktop and mobile daily tables with the same result', () => {
  const expected = { date: '2026-11-15', lines: [[[150, 270], [1410, 1440]]] };
  for (const mobile of [false, true]) {
    const root = fixture({ mobile, states: { 2: 'second', 3: 'no', 4: 'first', 23: 'second' } });
    assert.deepEqual(plain(DtekSchedule.read(root, '2026-11-15')), expected);
  }
});

test('keeps separate supply lines separate and can select another day in the same format', () => {
  const root = fixture({ states: { 2: 'first' }, secondLine: { 3: 'second' } });
  assert.deepEqual(plain(DtekSchedule.read(root, '2026-11-15')), { date: '2026-11-15', lines: [[[120, 150]], [[210, 240]]] });
  assert.equal(DtekSchedule.read(root, '2026-11-16'), null);
  assert.deepEqual(plain(DtekSchedule.read(fixture({ date: '2026-11-16' }), '2026-11-16')), { date: '2026-11-16', lines: [[]] });
});

test('uses Kyiv dates across midnight and daylight saving offsets', () => {
  assert.equal(DtekSchedule.dateKey(Date.parse('2026-11-14T22:30:00Z')), '2026-11-15');
  assert.equal(DtekSchedule.dateKey(Date.parse('2026-07-14T21:30:00Z')), '2026-07-15');
});

test('handles incomplete tables and normalizes queue labels', () => {
  assert.equal(DtekSchedule.read(fixture({ states: { 10: 'unknown' } }), '2026-11-15'), null);
  assert.equal(queueFromRaw('GPV4.2, GPV3.1,4.2'), '4.2, 3.1');
  assert.equal(queueFromRaw('unknown'), '');
});

test('uses the Kyiv calendar across midnight, year boundaries and leap days', () => {
  assert.equal(DtekSchedule.dateKey(Date.parse('2026-12-29T22:30:00Z')), '2026-12-30');
  assert.equal(DtekSchedule.shiftDate('2026-12-31', 1), '2027-01-01');
  assert.equal(DtekSchedule.shiftDate('2028-02-28', 1), '2028-02-29');
});

test('recognizes an emergency notice without treating other banners as an emergency', () => {
  const page = textContent => ({ querySelectorAll: () => [{ textContent }], querySelector: () => ({}) });
  assert.equal(DtekSchedule.pageStatus(page('Екстрені\u00a0відключення. Графіки при цьому не діють.')), 'emergency');
  assert.equal(DtekSchedule.pageStatus(page('Ми проводимо технічні роботи.')), 'regular');
});

test('only recognizes a visible current-outage response', () => {
  const page = message => ({ querySelector: selector => {
    assert.equal(selector, '#showCurOutage.active > p');
    return message;
  } });
  assert.equal(hasCurrentOutageResult(page(null)), false);
  assert.equal(hasCurrentOutageResult(page({ getClientRects: () => [] })), false);
  assert.equal(hasCurrentOutageResult(page({ getClientRects: () => [{}] })), true);
});

test('recognizes the five regional sites and only matches authorized HTTPS hosts', () => {
  assert.equal(DtekSites.regions.length, 5);
  for (const region of DtekSites.regions) {
    assert.equal(DtekSites.forUrl(region.url), region);
    assert.equal(DtekSites.forUrl('https://' + region.host + '/ua/shutdowns'), region);
  }
  assert.equal(DtekSites.forUrl('https://www.dtek-kem.com.ua.example.com/ua/shutdowns'), null);
  assert.equal(DtekSites.forUrl('http://www.dtek-kem.com.ua/ua/shutdowns'), null);
});
