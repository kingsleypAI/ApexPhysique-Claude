const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', '06-backup-restore.js'), 'utf8');

function createHarness(initial = {}) {
  const values = new Map(Object.entries(initial));
  let failOnKey = null;
  const localStorage = {
    get length() { return values.size; },
    key(i) { return Array.from(values.keys())[i] ?? null; },
    getItem(k) { return values.has(k) ? values.get(k) : null; },
    setItem(k, v) {
      if (k === failOnKey) throw new Error('simulated storage quota error');
      values.set(k, String(v));
    },
    removeItem(k) { values.delete(k); }
  };
  let exportedBlob = null;
  const anchor = { click() {}, remove() {}, set href(value) {}, set download(value) {} };
  const document = { createElement() { return anchor; }, body: { appendChild() {} } };
  const urlApi = { createObjectURL(blob) { exportedBlob = blob; return 'blob:forge-test'; }, revokeObjectURL() {} };
  const context = { localStorage, Blob, URL: urlApi, document, setTimeout() {}, forgeLocalDateKey: () => '2026-11-24' };
  vm.runInNewContext(source, context, { filename: '06-backup-restore.js' });
  return { api: context, values, exportedBlob: () => exportedBlob, failOn(key) { failOnKey = key; } };
}

test('restore replaces all FORGE keys but leaves unrelated browser storage untouched', () => {
  const h = createHarness({ apx_old: 'old', forge_pref: 'old-pref', unrelated: 'keep' });
  const count = h.api.forgeRestoreBackupData({ apx_new: 'new', forge_pref: 'new-pref' });
  assert.equal(count, 2);
  assert.equal(h.values.has('apx_old'), false);
  assert.equal(h.values.get('apx_new'), 'new');
  assert.equal(h.values.get('forge_pref'), 'new-pref');
  assert.equal(h.values.get('unrelated'), 'keep');
});

test('invalid FORGE values are rejected before any storage changes', () => {
  const h = createHarness({ apx_existing: 'safe' });
  assert.throws(() => h.api.forgeRestoreBackupData({ apx_new: { bad: true } }), /invalid FORGE data/i);
  assert.equal(h.values.get('apx_existing'), 'safe');
  assert.equal(h.values.has('apx_new'), false);
});

test('failed writes roll back removed and overwritten FORGE keys', () => {
  const h = createHarness({ apx_old: 'old', forge_keep: 'original', unrelated: 'untouched' });
  h.failOn('apx_new');
  assert.throws(() => h.api.forgeRestoreBackupData({ apx_new: 'new', forge_keep: 'replacement' }), /rolled back/i);
  assert.equal(h.values.get('apx_old'), 'old');
  assert.equal(h.values.get('forge_keep'), 'original');
  assert.equal(h.values.has('apx_new'), false);
  assert.equal(h.values.get('unrelated'), 'untouched');
});

test('empty or non-FORGE backups are rejected', () => {
  const h = createHarness();
  assert.throws(() => h.api.forgeGetBackupEntries({ unrelated: 'x' }), /No FORGE data/i);
  assert.throws(() => h.api.forgeGetBackupEntries({ apx_x: 1 }), /invalid FORGE data/i);
});

test('backup restore update advances the service-worker cache without pinning a version', () => {
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  assert.match(sw, /const CACHE_NAME='forge-static-v\d+'/);
});


test('export → clear FORGE storage → restore round-trip preserves every exported key and value', async () => {
  const original = {
    apx_program_start: '2026-11-24T00:00:00.000Z',
    forge_weight_history: JSON.stringify([{ date: '2026-11-24', weight: 89.9 }]),
    forge_nutrition_profile_v1: JSON.stringify({ age: 28, calories: 1850 }),
    forge_shopping_checked: JSON.stringify(['chicken', 'rice']),
    unrelated_app_setting: 'leave-this-alone'
  };
  const h = createHarness(original);
  h.api.exportData();
  assert.ok(h.exportedBlob(), 'exportData should produce a downloadable JSON blob');
  const exported = JSON.parse(await h.exportedBlob().text());
  assert.equal(exported.app, 'FORGE');
  assert.equal(exported.version, 2);
  assert.deepEqual(exported.data, {
    apx_program_start: original.apx_program_start,
    forge_weight_history: original.forge_weight_history,
    forge_nutrition_profile_v1: original.forge_nutrition_profile_v1,
    forge_shopping_checked: original.forge_shopping_checked
  });

  Array.from(h.values.keys()).filter(key => /^(apx_|forge_)/.test(key)).forEach(key => h.values.delete(key));
  assert.equal(Array.from(h.values.keys()).some(key => /^(apx_|forge_)/.test(key)), false);
  const restoredCount = h.api.forgeRestoreBackupData(exported.data);
  assert.equal(restoredCount, Object.keys(exported.data).length);
  for (const [key, value] of Object.entries(exported.data)) assert.equal(h.values.get(key), value);
  assert.equal(h.values.get('unrelated_app_setting'), 'leave-this-alone');
});

test('What's New dismissal version is excluded from exports and protected during restore', async () => {
  const h = createHarness({ forge_last_seen_version: '1.1.0', forge_weight_history: 'history', unrelated: 'keep' });
  h.api.exportData();
  const exported = JSON.parse(await h.exportedBlob().text());
  assert.equal(Object.hasOwn(exported.data, 'forge_last_seen_version'), false);
  assert.equal(exported.data.forge_weight_history, 'history');

  h.api.forgeRestoreBackupData({ forge_last_seen_version: '0.1.0', forge_new_record: 'restored' });
  assert.equal(h.values.get('forge_last_seen_version'), '1.1.0');
  assert.equal(h.values.get('forge_new_record'), 'restored');
});
