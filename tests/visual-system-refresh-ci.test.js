const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const index = read('index.html');
const theme = read('forge-visual-refresh.css');
const legacyTheme = read('forge-redesign.css');
const worker = read('sw.js');
const calendar = read('20-home-calendar.js');

test('graphite visual layer loads after the legacy theme and is cached', () => {
  assert.ok(index.indexOf('forge-visual-refresh.css') > index.indexOf('forge-redesign.css'));
  assert.match(worker, /forge-static-v38/);
  assert.ok(worker.includes('./forge-visual-refresh.css'));
});

test('dashboard hero, nutrition snapshot and rest controls receive the graphite hierarchy', () => {
  assert.match(theme, /#homeMiniCal\s*\{/);
  assert.match(theme, /#forgeHomeNutritionSnapshot/);
  assert.match(theme, /#weeklyRestDayApply/);
  assert.match(theme, /--bg:#090b0d/);
  assert.match(theme, /--accent:#c5cbd1/);
});

test('legacy theme and calendar no longer use the old purple palette', () => {
  for (const source of [theme, legacyTheme, calendar]) {
    assert.doesNotMatch(source, /#(?:6d3ed5|8f7ac4|c4adff|d9d0f5|211a37|191927|13131e|151521|211d30|141320|1a1928|d5c6ff|b7a7df|d0bdff|c8b6ff|aaa2c1)\b/i);
    assert.doesNotMatch(source, /rgba\(139,\s*92,\s*246/);
  }
  assert.match(calendar, /rgba\(190,200,208,0\.12\)/);
});

test('visual refresh preserves the existing home workout, nutrition and progression modules', () => {
  assert.match(index, /id="homeMiniCal"/);
  assert.match(index, /id="weeklyRestDaySelect"/);
  assert.match(index, /id="todayLogBtn"/);
  assert.match(index, /35-progression-coach\.js/);
  assert.match(index, /34-smart-nutrition\.js/);
});
