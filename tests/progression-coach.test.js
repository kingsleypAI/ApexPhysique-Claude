const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const coach = fs.readFileSync(path.join(root, '35-progression-coach.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const sandbox = {};
vm.runInNewContext(coach, sandbox);

test('progression coach waits for every working set to reach the top of the range before advising a load increase', () => {
  assert.equal(sandbox.forgeProgressionAdvice(8, 6, 8, 40).status, 'repeat-top');
  assert.equal(sandbox.forgeProgressionAdvice(10, 6, 8, 40).status, 'repeat-top');
  assert.equal(sandbox.forgeProgressionAdvice(7, 6, 8, 40).status, 'build-reps');
  assert.equal(sandbox.forgeProgressionAdvice(5, 6, 8, 40).status, 'hold');
});

test('progression coach handles missing or invalid performance data safely', () => {
  assert.equal(sandbox.forgeProgressionAdvice(null, 6, 8, 40).status, 'unavailable');
  assert.equal(sandbox.forgeProgressionAdvice(8, 8, 6, 40).status, 'unavailable');
  assert.equal(sandbox.forgeProgressionAdvice(8, 6, 8, 0).status, 'unavailable');
});

test('coach adds one exercise-level reps field only to existing strength weight log cards', () => {
  assert.match(coach, /querySelector\('\.ex-weight-log'\)/);
  assert.match(coach, /Cardio and bodyweight-only cards stay untouched/);
  assert.match(coach, /forge_exercise_reps_v1/);
  assert.match(coach, /Best-set reps/);
  assert.match(index, /35-progression-coach\.js/);
});

test('service worker caches the coach and advances the offline shell cache', () => {
  assert.match(serviceWorker, /forge-static-v101/);
  assert.match(serviceWorker, /\.\/35-progression-coach\.js/);
  assert.match(serviceWorker, /await fetch\\(req\\)/);\n  assert.match(serviceWorker, /return cached \\|\\| response/);
  assert.match(serviceWorker, /caches\.match\(req\)/);
});

test('next workout pre-fills the previous saved weight and rep result',()=>{assert.match(coach,/if\(last\)\{if\(!weightInput\.value\)weightInput\.value=String\(last\.weight\);if\(last\.reps!==null\)repsInput\.value=String\(last\.reps\);\}/);});

test('workout logger clearly labels one shared load for all working sets and best-set reps',()=>{
 assert.match(coach,/inputmode','decimal'/);
 assert.match(coach,/Weight in kilograms for all working sets of/);
 assert.match(coach,/One weight for every working set/);
 assert.match(coach,/Best-set reps/);
 assert.match(coach,/aria-describedby/);
});
