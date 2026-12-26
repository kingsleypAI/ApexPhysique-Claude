const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const main = fs.readFileSync(path.join(__dirname, '..', '02-main-features.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

test('cardio rest day follows the shared movable workout schedule', () => {
  const cardio = main.slice(main.indexOf('function renderCardioWeek'), main.indexOf('// ── DELOAD HIGHLIGHTING'));
  assert.match(cardio, /getWorkoutScheduleEntry\(date\)/);
  assert.match(cardio, /entry\.type==='rest'/);
  assert.match(cardio, /isScheduledRest\(curWeek,d\)/);
  assert.match(cardio, /!isScheduledRest\(curWeek,d\) && cardioData/);
  assert.doesNotMatch(cardio, /const dtype = \['workout','workout','workout','rest'/);
});

test('water progress, glass controls and daily limit consistently use eleven glasses', () => {
  const water = main.slice(main.indexOf('function renderWater'), main.indexOf('// ── CARDIO TRACKER'));
  assert.match(html, /id="waterCount">0<\/span><span class="home-track-unit">\/ 11/);
  assert.match(water, /const target = 11/);
  assert.match(water, /i<target/);
  assert.match(water, /createElement\('button'\)/);
  assert.match(water, /aria-pressed/);
  assert.match(main, /if\(d\.count >= 11\) return/);
});

test('service worker cache is refreshed for the tracking consistency update', () => {
  assert.match(serviceWorker, /const CACHE_NAME='forge-static-v\d+'/);
});

test('check-in startup does not seed or overwrite existing user history', () => {
  const checkins = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', '09-checkins.js'), 'utf8');
  const init = checkins.slice(checkins.indexOf('function initCheckin()'));
  assert.match(init, /renderCheckinBanner\(\)/);
  assert.doesNotMatch(init, /seed|localStorage\.setItem|localStorage\.removeItem/);
  assert.match(checkins, /var CHECKIN_KEY = 'apx_checkin_v1'/);
});
test('rest-day protein uses the current saved nutrition target rather than a stale fixed 180g', () => {
  const today = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', '10-today-workout.js'), 'utf8');
  assert.match(today, /forgeGetNutritionTargets\(\)\.protein:150/);
  assert.doesNotMatch(today, /Protein target: 180g/);
});

test('stale motivation and hard-coded progress headlines are absent', () => {
  const motivation = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', '17-motivation.js'), 'utf8');
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  for (const stale of ['Tom Hardy', '13.3kg', '110kg → 98.7kg', '200g+ protein']) assert.doesNotMatch(motivation, new RegExp(stale.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.doesNotMatch(html, /101kg down from 110kg/);
  assert.doesNotMatch(html, /£150 food budget/);
  assert.match(html, /£110 food budget/);
  assert.match(html, /6:00am/);
  assert.match(html, /around 7km daily walking/);
});
