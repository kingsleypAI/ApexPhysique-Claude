const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const nutritionSource = fs.readFileSync(path.join(root, '41-personal-nutrition.js'), 'utf8');
const privacySource = fs.readFileSync(path.join(root, '51-privacy-safety-accessibility.js'), 'utf8');

function element(id) {
  return {
    id, hidden: false, disabled: false, required: false, value: '', textContent: '',
    innerHTML: '', children: [], listeners: {}, dataset: {}, attributes: {},
    className: '', classList: { add() {}, remove() {} },
    addEventListener(name, fn) { this.listeners[name] = fn; },
    dispatchEvent(event) { if (this.listeners[event.type]) this.listeners[event.type](event); },
    appendChild(child) { this.children.push(child); return child; },
    insertBefore(child) { this.children.unshift(child); return child; },
    setAttribute(name, value) { this.attributes[name] = value; },
    querySelector(selector) { return this.queries && this.queries[selector] || null; },
    closest(selector) { return selector === 'label' ? this.label : null; },
    scrollIntoView() {}
  };
}

function journey({ search = '?forge=join', age = 17, ownerAge = 28 } = {}) {
  const values = new Map([
    ['forge_nutrition_profile_v1', JSON.stringify({ age: ownerAge, weight: 90, marker: 'owner-profile' })]
  ]);
  const storageWrites = [];
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); storageWrites.push(key); },
    removeItem(key) { values.delete(key); }
  };
  const listeners = {};
  const observerCallbacks = [];
  const navCalls = [];
  const navItems = ['nav-schedule', 'nav-program', 'nav-nutrition', 'nav-recipes', 'nav-shopping'].map(element);
  const sections = ['tab-schedule', 'tab-program', 'tab-nutrition', 'tab-recipes', 'tab-shopping'].map(element);
  const nutritionHost = element('tab-nutrition');
  const programHost = element('tab-program');
  const form = element('forgeProfileForm');
  const output = element('forgeProfileOutput');
  const reset = element('forgeProfileReset');
  const inviteUrl = element('forgeInviteUrl');
  const copyInvite = element('forgeCopyInvite');
  const panel = element('forgePersonalNutrition');
  const fields = {};
  ['sex', 'age', 'height', 'weight', 'goalWeight', 'activity', 'goal', 'diet', 'budget'].forEach(name => {
    const field = element(name);
    field.label = element(name + '-label');
    fields[name] = field;
  });
  form.elements = fields;
  form.submittedData = {};
  form.queries = { '#forgeProfileForm': form, '#forgeProfileOutput': output, '#forgeProfileReset': reset,
    '#forgeInviteUrl': inviteUrl, '#forgeCopyInvite': copyInvite };
  panel.queries = { '#forgeProfileForm': form, '#forgeProfileOutput': output, '#forgeProfileReset': reset,
    '#forgeInviteUrl': inviteUrl, '#forgeCopyInvite': copyInvite };
  const document = {
    readyState: 'loading',
    documentElement: { classList: { add() {} } },
    addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
    getElementById(id) {
      const direct = { 'tab-nutrition': nutritionHost, 'tab-program': programHost,
        forgeProfileForm: form, forgeProfileOutput: output, forgeProfileReset: reset,
        forgeInviteUrl: inviteUrl, forgeCopyInvite: copyInvite };
      if (direct[id]) return direct[id];
      const mountedPanel = nutritionHost.children.find(item => item.id === 'forgePersonalNutrition');
      if (id === 'forgePersonalNutrition') return mountedPanel || null;
      if (mountedPanel) {
        const nested = { forgeProfileForm: form, forgeProfileOutput: output, forgeProfileReset: reset,
          forgeInviteUrl: inviteUrl, forgeCopyInvite: copyInvite };
        if (nested[id]) return nested[id];
      }
      const all = [...nutritionHost.children, ...programHost.children];
      return all.find(item => item.id === id) || null;
    },
    createElement() {
      const created = panel;
      created.ownerDocument = document;
      const baseQuery = created.querySelector;
      created.querySelector = function(selector) {
        if (selector === '#forgeClearProfile') return (this.queries ||= {})[selector] ||= element('forgeClearProfile');
        return baseQuery.call(this, selector);
      };
      return created;
    },
    querySelectorAll(selector) {
      if (selector === '.nav-item') return navItems;
      if (selector === '.section') return sections;
      return [];
    }
  };
  nutritionHost.children = [element('forgeNutritionTracker'), element('forgeNutMeals')];
  programHost.children = [element('adult-program-content')];
  const window = {
    navTo(id, label) { navCalls.push([id, label]); },
    addEventListener() {},
    confirm() { return true; },
    prompt() {}
  };
  class MutationObserver { constructor(callback) { observerCallbacks.push(callback); } observe() {} }
  class FormDataMock {
    constructor(source) { this.source = source; }
    get(name) { return this.source.submittedData[name] ?? ''; }
  }
  const context = {
    document, window, localStorage, location: { search, origin: 'https://example.test', pathname: '/forge/' },
    navigator: { clipboard: { writeText: () => Promise.resolve() } },
    MutationObserver, URLSearchParams, FormData: FormDataMock, Event: class { constructor(type) { this.type = type; } },
    console
  };
  vm.runInNewContext(nutritionSource, context);
  vm.runInNewContext(privacySource, context);
  (listeners.DOMContentLoaded || []).forEach(fn => fn());
  form.submittedData = {
    sex: 'male', age: String(age), height: age < 18 ? '' : '175',
    weight: age < 18 ? '' : '80', goalWeight: '', activity: 'moderate',
    goal: age < 18 ? 'build' : 'maintain', diet: 'omnivore', budget: ''
  };
  return { context, document, window, localStorage, storageWrites, navCalls, navItems, sections,
    form, output, panel, fields, copyInvite, values, observerCallbacks };
}

test('teen friend invite completes onboarding in its own namespace and enters the restricted experience', () => {
  const h = journey({ age: 17, ownerAge: 28 });
  h.form.listeners.submit({ preventDefault() {} });
  h.observerCallbacks.forEach(callback => callback());
  const friend = JSON.parse(h.localStorage.getItem('forge_friend_nutrition_profile_v1'));
  const owner = JSON.parse(h.localStorage.getItem('forge_nutrition_profile_v1'));
  assert.equal(friend.age, 17);
  assert.equal(friend.height, 0);
  assert.equal(friend.weight, 0);
  assert.equal(owner.marker, 'owner-profile');
  assert.deepEqual(h.storageWrites, ['forge_friend_nutrition_profile_v1']);
  assert.equal(h.context.window.forgeGetNutritionTargets(), null);
  assert.equal(h.document.documentElement.classList.add instanceof Function, true);
  assert.equal(h.navCalls.some(call => call[0] === 'nutrition'), true);
  h.window.navTo('shopping', 'Shopping');
  assert.deepEqual(h.navCalls.at(-1), ['nutrition', 'Nutrition']);
  assert.equal(h.navItems.find(item => item.id === 'nav-shopping').hidden, true);
  assert.equal(h.sections.find(item => item.id === 'tab-shopping').hidden, true);
});

test('adult friend invite saves adult estimates separately without changing the owner profile', () => {
  const h = journey({ age: 28, ownerAge: 35 });
  h.form.listeners.submit({ preventDefault() {} });
  const friend = JSON.parse(h.localStorage.getItem('forge_friend_nutrition_profile_v1'));
  const owner = JSON.parse(h.localStorage.getItem('forge_nutrition_profile_v1'));
  assert.equal(friend.age, 28);
  assert.equal(friend.weight, 80);
  assert.equal(owner.age, 35);
  assert.equal(owner.marker, 'owner-profile');
  assert.deepEqual(h.storageWrites, ['forge_friend_nutrition_profile_v1']);
  assert.ok(h.context.window.forgeGetNutritionTargets().calories > 0);
  assert.equal(h.navItems.find(item => item.id === 'nav-shopping').hidden, false);
});

test('under-16 friend invite is rejected without writing either profile', () => {
  const h = journey({ age: 15, ownerAge: 28 });
  h.form.listeners.submit({ preventDefault() {} });
  assert.equal(h.localStorage.getItem('forge_friend_nutrition_profile_v1'), null);
  assert.equal(JSON.parse(h.localStorage.getItem('forge_nutrition_profile_v1')).marker, 'owner-profile');
  assert.deepEqual(h.storageWrites, []);
  assert.match(h.output.textContent, /ages 16\+/);
});
