const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'45-nutrition-next-step.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const window={};
const document={readyState:'loading',addEventListener(){}};
vm.runInNewContext(source,{window,document});

test('nutrition coach is loaded and cached offline',()=>{
 assert.match(html,/45-nutrition-next-step\.js/);
 assert.match(sw,/forge-static-v64/);
 assert.match(sw,/\.\/45-nutrition-next-step\.js/);
});

test('empty food log never treats missing entries as zero intake',()=>{
 const result=window.forgeNutritionNextStep({entries:null,kcal:0,protein:0},{calories:1800,protein:180});
 assert.equal(result.kind,'empty');
 assert.equal(result.kcal,null);
 assert.match(result.message,/Log what you actually eat/);
});

test('protein-first guidance uses actual remaining calories and protein',()=>{
 const result=window.forgeNutritionNextStep({entries:[{}],kcal:900,protein:70},{calories:1800,protein:180});
 assert.equal(result.kind,'protein');
 assert.equal(result.kcal,900);
 assert.equal(result.protein,110);
});

test('coach avoids pushing more protein when the target is already covered',()=>{
 const result=window.forgeNutritionNextStep({entries:[{}],kcal:1300,protein:190},{calories:1800,protein:180});
 assert.equal(result.kind,'balanced');
 assert.match(result.message,/protein target is covered/);
});

test('coach avoids compensatory restriction when logged calories are above target',()=>{
 const result=window.forgeNutritionNextStep({entries:[{}],kcal:2000,protein:150},{calories:1800,protein:180});
 assert.equal(result.kind,'over');
 assert.match(result.message,/no need to skip meals or compensate/);
});

test('tight remaining calories produce a non-coercive lean protein suggestion',()=>{
 const result=window.forgeNutritionNextStep({entries:[{}],kcal:1700,protein:130},{calories:1800,protein:180});
 assert.equal(result.kind,'top-up');
 assert.match(result.message,/do not force food/);
});
test('missing personal targets never fall back to generic calorie or protein figures',()=>{
 const result=window.forgeNutritionNextStep({entries:[{}],kcal:500,protein:30},null);
 assert.equal(result.kind,'setup');assert.equal(result.kcal,null);assert.equal(result.protein,null);
 assert.match(result.message,/own targets/);
});
test('nutrition coach does not contain a generic default target',()=>{
 assert.doesNotMatch(source,/calories:1800,protein:180,carbs:135,fat:60/);
 assert.match(source,/return null;/);
});
