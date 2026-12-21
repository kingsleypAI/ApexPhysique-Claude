const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', '51-privacy-safety-accessibility.js'), 'utf8');

function makeElement(id) {
  return { id, hidden: false, classList: { add() {} }, querySelector() { return null; } };
}

function harness({ search = '?forge=join', friendAge = 16, ownerAge = 28 } = {}) {
  const listeners = {};
  const navItems = ['nav-schedule', 'nav-program', 'nav-nutrition', 'nav-recipes', 'nav-shopping'].map(makeElement);
  const sections = ['tab-schedule', 'tab-program', 'tab-nutrition', 'tab-recipes', 'tab-shopping'].map(makeElement);
  const classes = new Set();
  const document = {
    readyState: 'loading',
    documentElement: { classList: { add(name) { classes.add(name); } } },
    addEventListener(name, fn) { listeners[name] = fn; },
    getElementById() { return null; },
    querySelectorAll(selector) {
      if (selector === '.nav-item') return navItems;
      if (selector === '.section') return sections;
      return [];
    }
  };
  const values = new Map([
    ['forge_friend_nutrition_profile_v1', JSON.stringify({ age: friendAge })],
    ['forge_nutrition_profile_v1', JSON.stringify({ age: ownerAge })]
  ]);
  const localStorage = { getItem(key) { return values.get(key) || null; } };
  const calls = [];
  const window = { navTo(id, label) { calls.push([id, label]); return 'navigated'; } };
  class MutationObserver { observe() {} }
  const context = {
    document, window, localStorage, location: { search }, MutationObserver,
    URLSearchParams, console
  };
  vm.runInNewContext(source, context);
  if (listeners.DOMContentLoaded) listeners.DOMContentLoaded();
  return { navItems, sections, classes, calls, window };
}

test('16–17 friend invite hides every app surface except nutrition and beginner workouts', () => {
  const h = harness();
  assert.equal(h.classes.has('forge-teen-invite-mode'), true);
  for (const item of h.navItems) {
    assert.equal(item.hidden, !['nav-program', 'nav-nutrition'].includes(item.id), item.id);
  }
  for (const section of h.sections) {
    assert.equal(section.hidden, !['tab-program', 'tab-nutrition'].includes(section.id), section.id);
  }
});

test('teen navigation redirects direct attempts to adult app sections back to nutrition', () => {
  const h = harness();
  h.window.navTo('tracker', 'Progress');
  h.window.navTo('shopping', 'Shopping');
  assert.deepEqual(h.calls, [['nutrition', 'Nutrition'], ['nutrition', 'Nutrition']]);
});

test('teen navigation still permits the supervised beginner programme and nutrition', () => {
  const h = harness();
  h.window.navTo('program', 'Workouts');
  h.window.navTo('nutrition', 'Nutrition');
  assert.deepEqual(h.calls, [['program', 'Workouts'], ['nutrition', 'Nutrition']]);
});

test('adult owner profile is not placed into teen invite mode', () => {
  const h = harness({ search: '', friendAge: 16, ownerAge: 28 });
  assert.equal(h.classes.has('forge-teen-invite-mode'), false);
  assert.ok(h.navItems.every(item => item.hidden === false));
  h.window.navTo('tracker', 'Progress');
  assert.deepEqual(h.calls, [['tracker', 'Progress']]);
});

test('a friend invite uses the separate friend profile age, not the owner profile age', () => {
  const h = harness({ search: '?forge=join', friendAge: 17, ownerAge: 28 });
  assert.equal(h.classes.has('forge-teen-invite-mode'), true);
  const adultInvite = harness({ search: '?forge=join', friendAge: 28, ownerAge: 16 });
  assert.equal(adultInvite.classes.has('forge-teen-invite-mode'), false);
});
