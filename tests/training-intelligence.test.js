const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, '46-training-intelligence.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const sandbox = {document:{readyState:'loading',addEventListener(){}},addEventListener(){}};
sandbox.window = sandbox;
vm.runInNewContext(source, sandbox);
const review = sandbox.forgeBuildTrainingReview;

test('weekly review counts unique completed training dates from workout and manual logs', () => {
  const result = review({
    now: new Date('2026-12-13T12:00:00'),
    done: {'2026-12-07': {bench: true}, '2026-12-09': {row: true}, '2026-12-14': {squat: true}},
    manual: {'2026-12-07': true, '2026-12-11': true}
  });
  assert.equal(result.sessions, 3);
  assert.equal(result.weekStart, '2026-12-07');
});

test('rep guidance keeps the same load until every working set reaches the top of the range', () => {
  const result = review({
    now: new Date('2026-12-13T12:00:00'),
    exercises: [
      {name:'Bench Press', logs:[{kg:50,date:'2026-12-12',ts:10}], reps:[{date:'2026-12-12',reps:8}]},
      {name:'Row', logs:[{kg:40,date:'2026-12-11',ts:9}], reps:[{date:'2026-12-11',reps:7}]},
      {name:'Curl', logs:[{kg:12,date:'2026-12-10',ts:8}], reps:[{date:'2026-12-10',reps:5}]}
    ]
  });
  assert.equal(result.tips[0].status, 'hold-at-top');
  assert.match(result.tips[0].message, /all working sets reach 8/);
  assert.equal(result.tips[1].status, 'build-reps');
  assert.equal(result.tips[2].status, 'build-range');
});

test('missing reps or invalid weights never produce a guessed load increase', () => {
  const result = review({
    now: new Date('2026-12-13T12:00:00'),
    exercises: [
      {name:'Deadlift',logs:[{kg:80,date:'2026-12-12'}],reps:[]},
      {name:'Invalid',logs:[{kg:0,date:'2026-12-12'}],reps:[{date:'2026-12-12',reps:8}]}
    ]
  });
  assert.equal(result.tips.length, 1);
  assert.equal(result.tips[0].status, 'needs-data');
  assert.match(result.tips[0].message, /Record your best-set reps/);
});

test('review shows only the three most recently logged eligible strength exercises', () => {
  const exercises = [1,2,3,4].map(i => ({name:'Lift '+i,logs:[{kg:10,date:'2026-12-0'+i,ts:i}],reps:[]}));
  const result = review({now:new Date('2026-12-13T12:00:00'),exercises});
  assert.equal(result.tips.length,3);
  assert.equal(result.tips[0].name,'Lift 4');
});

test('module is loaded and cached by the offline app shell', () => {
  assert.match(index,/46-training-intelligence\.js/);
  assert.match(sw,/forge-static-v61/);
  assert.match(sw,/\.\/46-training-intelligence\.js/);
});
