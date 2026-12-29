'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = name => readFileSync(require.resolve('../src/' + name), 'utf8');
const { DtekSchedule, DtekSites } = runInNewContext(
  source('dtek-schedule.js') + '\n' + source('dtek-sites.js') + '\n({ DtekSchedule, DtekSites })', { URL }
);
const plain = value => JSON.parse(JSON.stringify(value));

function scheduleFixture({ mobile = false, secondLine = false, invalid = false } = {}) {
  const date = '2026-12-29';
  const label = hour => ({ textContent: hour + ' – ' + (hour + 1), classList: [] });
  const group = overrides => {
    const cells = Array.from({ length: 24 }, (_, hour) => {
      const css = overrides[hour] || 'cell-non-scheduled';
      const classList = [css];
      classList.contains = value => classList.includes(value);
      return { classList };
    });
    const table = {
      querySelectorAll(selector) {
        if (selector === 'thead th[scope="col"]') return mobile ? [] : cells.map((_, hour) => label(hour));
        return mobile ? cells.map((cell, hour) => ({ children: [label(hour), cell] })) : [{ children: cells }];
      }
    };
    return { querySelectorAll: () => [table] };
  };
  const day = {
    getAttribute: () => String(Date.parse(date + 'T12:00:00Z') / 1000),
    querySelectorAll: () => [
      group({ 8: 'cell-second-half', 9: 'cell-scheduled', 10: invalid ? 'cell-unknown' : 'cell-first-half' }),
      ...(secondLine ? [group({})] : [])
    ]
  };
  return { querySelectorAll: () => [day] };
}

test('reads both layouts and combines adjacent full and half-hour outages', () => {
  for (const mobile of [false, true]) {
    assert.deepEqual(plain(DtekSchedule.read(scheduleFixture({ mobile }), '2026-12-29')), {
      date: '2026-12-29',
      lines: [[[510, 630]]]
    });
  }
});

test('keeps an outage-free supply line and distinguishes unknown or missing data', () => {
  assert.deepEqual(plain(DtekSchedule.read(scheduleFixture({ secondLine: true }), '2026-12-29')).lines,
    [[[510, 630]], []]);
  assert.equal(DtekSchedule.read(scheduleFixture(), '2026-12-30'), null);
  assert.equal(DtekSchedule.read(scheduleFixture({ invalid: true }), '2026-12-29'), null);
  assert.equal(DtekSchedule.format(1440), '24:00');
});

test('uses the Kyiv calendar across midnight, year boundaries and leap days', () => {
  assert.equal(DtekSchedule.dateKey(Date.parse('2026-12-29T22:30:00Z')), '2026-12-30');
  assert.equal(DtekSchedule.tomorrow('2026-12-31'), '2027-01-01');
  assert.equal(DtekSchedule.tomorrow('2028-02-28'), '2028-02-29');
});

test('recognizes an emergency notice without treating other banners as an emergency', () => {
  const page = textContent => ({ querySelectorAll: () => [{ textContent }], querySelector: () => ({}) });
  assert.equal(DtekSchedule.pageStatus(page('Екстрені\u00a0відключення. Графіки при цьому не діють.')), 'emergency');
  assert.equal(DtekSchedule.pageStatus(page('Ми проводимо технічні роботи.')), 'regular');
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
