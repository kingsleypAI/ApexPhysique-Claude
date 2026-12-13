const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const index = read('index.html');
const dashboard = read('36-home-dashboard.js');
const theme = read('forge-home-dashboard.css');
const worker = read('sw.js');

test('home dashboard script and stylesheet are loaded and cached', () => {
  assert.ok(index.indexOf('forge-home-dashboard.css') > index.indexOf('forge-visual-refresh.css'));
  assert.match(index, /36-home-dashboard\.js/);
  assert.match(worker, /forge-static-v62/);
  assert.ok(worker.includes('./forge-home-dashboard.css'));
  assert.ok(worker.includes('./36-home-dashboard.js'));
});

test('home dashboard keeps existing workout and rest-day controls intact', () => {
  for (const id of ['homeMiniCal','homeMiniCalGrid','todayLogBtn','weeklyRestDaySelect','weeklyRestDayApply','homeWeeklySplit','waterCount','cardioThisWeek']) {
    assert.ok(index.includes('id="'+id+'"'), 'missing '+id);
  }
  assert.match(dashboard,/homeWeeklySplit/);
  assert.match(dashboard,/renderHomeWeeklySplit/);
});

test('home dashboard replaces stale timetable with explicit current nutrition targets', () => {
  assert.match(dashboard,/forge-home-legacy-meal-timeline/);
  assert.match(dashboard,/1,700–1,900/);
  assert.match(dashboard,/180g/);
  assert.match(theme,/forge-home-nutrition-card/);
  assert.match(theme,/forge-home-weekly-card/);
});

test('home calendar is compact while preserving tappable date cells and full-month control',()=>{
 assert.match(theme,/#homeMiniCalGrid button\{min-height:38px!important/);
 assert.match(theme,/#homeMiniCalGrid\{padding:7px 10px 8px!important/);
 assert.match(read('20-home-calendar.js'),/toggleCalendarView/);
 assert.match(read('20-home-calendar.js'),/forgeToggleCalendarDate/);
 assert.match(read('20-home-calendar.js'),/home-week-workout-label/);
 assert.match(read('20-home-calendar.js'),/FULL CALENDAR/);
});

test('home calendar uses the tighter second-pass compact layout without removing month access',()=>{
 const styles=read('forge-premium-suite.css');
 assert.match(styles,/#homeMiniCal>div\[onclick="goToTodayWorkout\(\)"\]\{min-height:58px!important/);
 assert.match(styles,/#homeMiniCalGrid button\{min-height:31px!important/);
 assert.match(styles,/#homeMiniCal #weeklyRestDaySelect/);
 assert.match(read('20-home-calendar.js'),/toggleCalendarView/);
 assert.match(read('20-home-calendar.js'),/forgeToggleCalendarDate/);
});

test('homepage nutrition targets can be refreshed from a saved personal profile',()=>{assert.match(dashboard,/forgeRefreshHomeNutritionTargets/);assert.match(dashboard,/forgeHomeTargetCalories/);assert.match(dashboard,/forgeHomeTargetProtein/);});

test('compact weekly bar labels each day with its scheduled workout or rest day',()=>{const cal=read('20-home-calendar.js');assert.match(cal,/var workoutLabel = isRest \? 'REST' : String\(dtype \|\| 'TRAIN'\)\.toUpperCase\(\)/);assert.match(cal,/class=\\"home-week-workout-label\\"/);assert.match(theme,/#homeMiniCalGrid \.home-week-workout-label/);assert.match(theme,/#homeMiniCal>div\[style\*="padding:0 12px 12px"\] button\[onclick="goToTodayWorkout\(\)"\]\{display:none!important/);});
