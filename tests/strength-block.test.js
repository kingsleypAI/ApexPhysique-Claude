const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html');
const strength=read('40-strength-block.js');
const checklist=read('12-exercise-checklist.js');
const nav=read('01-navigation.js');
const shell=read('38-forge-app-shell.js');
const worker=read('sw.js');

test('legacy drawer is removed and More opens its own working tools hub',()=>{
  assert.doesNotMatch(html,/id="hamburgerBtn"/);
  assert.doesNotMatch(html,/id="navDrawer"/);
  assert.match(shell,/id:'shopping'/);
  assert.match(shell,/id:'more'/);
  assert.match(shell,/more\.id='tab-more'/);
  assert.match(shell,/data-more-action="export"/);
  assert.match(shell,/data-more-action="import"/);
  assert.match(shell,/window\.navTo\(b\.dataset\.target/);
});

test('accessory pairs are explicit and main compound lifts are not paired',()=>{
  assert.ok(strength.includes("['Cable Fly','Cable Tricep Pushdown']"));
  assert.ok(strength.includes("['Cable Face Pull','Barbell Curl']"));
  assert.ok(strength.includes("['Leg Extension','Leg Curl']"));
  assert.ok(!strength.includes('Dumbbell Bench Press'));
  assert.ok(!strength.includes('Overhead Press'));
  assert.ok(!strength.includes('Barbell Row'));
  assert.ok(!strength.includes('Leg Press'));
});

test('rest timer waits until both exercises in a superset are completed',()=>{
  assert.match(checklist,/data-superset/);
  assert.match(checklist,/pairComplete/);
  assert.match(checklist,/Move straight to the other superset exercise/);
});

test('Zone 2 guidance specifies stationary bike and protects leg-day recovery',()=>{
  assert.match(html,/stationary bike/i);
  assert.match(html,/2–3 sessions per week/);
  assert.match(html,/Skip it after hard leg sessions/);
});

test('strength block script is loaded and cached offline',()=>{
  assert.match(html,/40-strength-block\.js/);
  assert.match(worker,/forge-static-v50/);
  assert.match(worker,/\.\/40-strength-block\.js/);
});
