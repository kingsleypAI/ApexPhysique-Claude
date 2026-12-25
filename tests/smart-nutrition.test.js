const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const nutrition = fs.readFileSync(path.join(__dirname, '..', '34-smart-nutrition.js'), 'utf8');
const main = fs.readFileSync(path.join(__dirname, '..', '02-main-features.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

test('January dinner shortcuts cover all seven chicken-led recipes with realistic meal macros', () => {
  const mealSection = nutrition.split('var MEALS=[')[1].split('];')[0];
  const meals = [...mealSection.matchAll(/\{id:'[^']+',name:'[^']+',kcal:(\d+),protein:(\d+)/g)]
    .map(m => ({ kcal: Number(m[1]), protein: Number(m[2]) }));
  assert.equal(meals.length, 7);
  assert.deepEqual(meals, [
    { kcal: 650, protein: 48 }, { kcal: 580, protein: 48 },
    { kcal: 600, protein: 34 }, { kcal: 620, protein: 47 },
    { kcal: 580, protein: 45 }, { kcal: 640, protein: 48 },
    { kcal: 620, protein: 35 }
  ]);
  assert.match(nutrition, /protein:150,proteinFloor:145/);
  assert.match(nutrition, /0 \/ 1 dinner/);
});

test('nutrition shortcuts write to the existing food-log key and preserve unrelated entries', () => {
  assert.match(nutrition, /CAL='apx_calories_v1'/);
  assert.match(nutrition, /arr\.push\(\{id:eid,name:m\.name,kcal:m\.kcal,protein:m\.protein/);
  assert.match(nutrition, /arr=arr\.filter\(function\(e\)\{return e\.id!==done\[id\];\}\)/);
  assert.match(nutrition, /source:'forge-meal-plan'/);
});

test('calorie and protein progress targets use the agreed cut targets', () => {
  assert.match(nutrition, /TARGET=\{min:1700,max:1900,protein:150,proteinFloor:145,carbs:135,fat:60,mid:1800\}/);
  assert.match(nutrition, /window\.forgeGetUnifiedNutritionTargets=function\(\)/);
  assert.match(main, /window\.forgeGetUnifiedNutritionTargets/);
  assert.match(main, /setMacro\('calProteinEaten', totalProtein, forgeTargets \? forgeTargets\.protein : 150,/);
  assert.match(main, /setMacro\('calCarbsEaten', totalCarbs, forgeTargets \? forgeTargets\.carbs : 135,/);
  assert.match(main, /setMacro\('calFatsEaten', totalFats, forgeTargets \? forgeTargets\.fat : 60,/);
});

test('smart nutrition script is loaded and included in the service-worker cache', () => {
  assert.match(html, /<script src="\.\/34-smart-nutrition\.js"><\/script>/);
  assert.match(sw, /const CACHE_NAME='forge-static-v\d+'/);
  assert.match(sw, /\.\/34-smart-nutrition\.js/);
});

test('home dashboard snapshot is driven by the same food log and meal state', () => {
  assert.match(nutrition, /id='forgeHomeNutritionSnapshot'/);
  assert.match(nutrition, /renderHomeSnapshot\(t,done\)/);
  assert.match(nutrition, /forgeHomeKcalBar/);
  assert.match(nutrition, /forgeHomeProteinBar/);
  assert.match(nutrition, /MEALS\.filter\(function\(m\)\{return !!done\[m\.id\];\}\)/);
  assert.match(nutrition, /insertAdjacentElement\('afterend',card\)/);
});

test('daily nutrition tracker totals and displays all four macros from food-log entries',()=>{assert.match(nutrition,/t\.carbs\+=Number\(e\.carbs/);assert.match(nutrition,/t\.fat\+=Number\(e\.fats/);assert.match(nutrition,/forgeNutCarbs/);assert.match(nutrition,/forgeNutFat/);assert.match(nutrition,/forgeHomeCarbs/);assert.match(nutrition,/forgeHomeFat/);});
