const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const nutrition = read('34-smart-nutrition.js');
const calorieLog = read('02-main-features.js');
const shopping = read('33-shopping-budget.js');
const html = read('index.html');

test('Nutrition owns one default target set and exposes profile-aware targets', () => {
  assert.match(nutrition, /TARGET=\{min:1700,max:1900,protein:150,proteinFloor:145,carbs:135,fat:60,mid:1800\}/);
  assert.match(nutrition, /window\.forgeGetUnifiedNutritionTargets=function\(\)/);
  assert.match(nutrition, /forgeGetNutritionTargets/);
  assert.doesNotMatch(calorieLog, /CAL_TARGET_REST|CAL_TARGET\s*=/);
});

test('Home Fuel, Nutrition and calorie logging use one food-log totals helper', () => {
  assert.match(nutrition, /window\.forgeGetNutritionTotals=totals/);
  assert.match(nutrition, /forgeGetNutritionTotals\?window\.forgeGetNutritionTotals\(today\)/);
  assert.match(calorieLog, /window\.forgeGetNutritionTotals\(entries\)/);
  assert.match(nutrition, /renderHomeSnapshot\(t,done\)/);
  assert.match(nutrition, /var CAL='apx_calories_v1'/);
});

test('all visible target labels are populated from the shared target object', () => {
  for (const id of ['forgeLegacyCaloriesTarget','forgeLegacyProteinTarget','forgeLegacyProteinFloor','forgeNutritionCaloriesTarget','forgeNutritionProteinTarget','forgeNutritionCarbsTarget']) {
    assert.ok(html.includes('id="' + id + '"'));
    assert.ok(nutrition.includes(id));
  }
  assert.match(calorieLog, /forgeGetUnifiedNutritionTargets/);
});

test('shopping budget, checked spend and remaining use one calculated state helper', () => {
  assert.match(shopping, /function getBudgetState\(\)/);
  assert.match(shopping, /remaining:budget-spent/);
  assert.match(shopping, /var state=getBudgetState\(\)/);
  assert.match(shopping, /window\.forgeGetShoppingBudgetState=getBudgetState/);
  assert.doesNotMatch(shopping, /25\.67|34\.62|48\.22/);
  for (const id of ['forgeShopTotalBudget','forgeShopSpentTotal','forgeShopRemainingTotal','forgeShopEstimate']) {
    assert.ok(html.includes('id="' + id + '"'));
    assert.ok(shopping.includes(id));
  }
});

test('shopping estimate is calculated from item prices and one-off setup is derived from item metadata', () => {
  assert.match(shopping, /function basketEstimate\(\)/);
  assert.match(shopping, /function oneOffTotal\(\)/);
  assert.match(shopping, /ITEMS\[id\]\[3\]\?ITEMS\[id\]\[2\]:0/);
  assert.match(shopping, /MONTHLY_BUDGET-oneOffTotal\(\)/);
});

test('existing Nutrition and Shopping localStorage keys remain backward-compatible', () => {
  assert.match(nutrition, /CAL='apx_calories_v1'/);
  assert.match(nutrition, /KEY='forge_nutrition_meals_v1'/);
  assert.match(shopping, /'apx_shop'/);
  assert.match(shopping, /'forge_shop_week_'/);
  assert.match(calorieLog, /const CAL_KEY = 'apx_calories_v1'/);
});
