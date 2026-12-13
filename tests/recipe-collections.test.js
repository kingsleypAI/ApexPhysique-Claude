const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'forge-premium-suite.css'),'utf8');
const script=fs.readFileSync(path.join(root,'42-recipe-collections.js'),'utf8');
const worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');

test('Recipes has accessible everyday and special collection tabs',()=>{
  assert.match(html,/id="recipeTabEveryday" role="tab"/);
  assert.match(html,/id="recipeTabSpecial" role="tab"/);
  assert.match(html,/id="recipeCollectionEveryday" class="recipe-collection-panel"/);
  assert.match(html,/id="recipeCollectionSpecial" class="recipe-collection-panel"[^>]*hidden/);
  assert.match(html,/EVERYDAY MEALS/);
  assert.match(html,/SPECIAL DINNERS/);
  assert.match(html,/42-recipe-collections\.js/);
});

test('collection switching toggles panels and accessible selected state',()=>{
  assert.match(script,/function showRecipeCollection\(collection\)/);
  assert.match(script,/everydayPanel\.hidden=!everyday/);
  assert.match(script,/panels\[key\]\.hidden=key!==collection/);
  assert.match(script,/aria-selected/);
  assert.match(css,/\.recipe-collection-switch/);
  assert.match(css,/\.recipe-collection-panel\[hidden\]/);
});

test('all twelve recipes remain in their intended collections',()=>{
  const everyday=html.slice(html.indexOf('id="recipeCollectionEveryday"'),html.indexOf('id="recipeCollectionSpecial"'));
  const special=html.slice(html.indexOf('id="recipeCollectionSpecial"'),html.indexOf('<!-- ===== SHOPPING ===== -->'));
  for(const name of ['Smoky Beef Chilli & Loaded Potatoes','Spiced Beef & Tomato Rice Bowl','Piri-Piri Paprika Chicken & Crispy Potatoes','Roopa-Style Tomato Chicken Curry & Rice']) assert.ok(everyday.includes(name),name);
  for(const name of ['Sirloin with Herb Chimichurri & Charred Asparagus','Hot Honey Beef & Sweet Potato Bowls','Garlic-Herb Steak Bites & Crispy Potatoes','Steakhouse Peppercorn Sauce, Garlic Mushrooms & Greens','Cajun Chicken & Chorizo Jambalaya','Takeaway-Style Chinese Chicken Curry','Crispy Chilli Turkey Noodles','Creamy Peanut Satay Chicken Curry']) assert.ok(special.includes(name),name);
  assert.match(special,/aren't included in your weekly Aldi shopping totals/);
});

test('service worker cache includes the new recipe collection script',()=>{
  assert.match(worker,/forge-static-v60/);
  assert.match(worker,/\.\/42-recipe-collections\.js/);
});
