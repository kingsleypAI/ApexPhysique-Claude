const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const workout = fs.readFileSync(path.join(root, '10-today-workout.js'), 'utf8');
const shopping = fs.readFileSync(path.join(root, '33-shopping-budget.js'), 'utf8');
const nutrition = fs.readFileSync(path.join(root, '34-smart-nutrition.js'), 'utf8');

test('PWA manifest declares raster, vector and maskable FORGE icons', () => {
  assert.ok(manifest.icons.some(icon => icon.src === './icon.svg' && icon.sizes === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src === './icon-192.png' && icon.sizes === '192x192' && icon.type === 'image/png'));
  assert.ok(manifest.icons.some(icon => icon.src === './icon-512.png' && icon.sizes === '512x512' && icon.type === 'image/png'));
  assert.ok(manifest.icons.some(icon => icon.src === './icon-512-maskable.png' && icon.sizes === '512x512' && icon.purpose === 'maskable'));
});

test('service worker cache advances when app assets change', () => {
  assert.match(serviceWorker, /const CACHE_NAME='forge-static-v107'/);
  for (const asset of ['./manifest.json', './icon-192.png', './icon-512.png', './icon-512-maskable.png']) {
    assert.ok(serviceWorker.includes(asset), 'missing cached asset ' + asset);
  }
});

test('rest-day guidance follows the shared nutrition target and avoids unsupported supplement claims', () => {
  assert.match(workout, /forgeGetNutritionTargets\(\)\.protein:150/);
  assert.doesNotMatch(workout, /180g|220g\+|flush lactic acid|Cortisol blunting|GH spikes/);
  assert.doesNotMatch(workout, /var DAY_TO_WORKOUT/);
});

test('shopping and nutrition controls use the charcoal theme, not the old purple accent', () => {
  for (const source of [shopping, nutrition, workout]) {
    assert.doesNotMatch(source, /rgba\(139,92,246/);
  }
});
