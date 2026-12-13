const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');

test('special dinner collection is separate from budget recipes and contains eight detailed recipes',()=>{
  const start=html.indexOf('Special dinners · when you fancy something nicer');
  const end=html.indexOf('<!-- ===== SHOPPING ===== -->',start);
  assert.ok(start>=0 && end>start,'special dinner collection exists inside Recipes');
  const section=html.slice(start,end);
  for(const name of ['Sirloin with Herb Chimichurri & Charred Asparagus','Hot Honey Beef & Sweet Potato Bowls','Garlic-Herb Steak Bites & Crispy Potatoes','Steakhouse Peppercorn Sauce, Garlic Mushrooms & Greens','Cajun Chicken & Chorizo Jambalaya','Takeaway-Style Chinese Chicken Curry','Crispy Chilli Turkey Noodles','Creamy Peanut Satay Chicken Curry']) assert.ok(section.includes(name),name+' is present');
  assert.equal((section.match(/class="recipe-card"/g)||[]).length,8);
  assert.match(section,/toggleRecipe/);
  assert.match(section,/Sarah Cook/);
  assert.match(section,/Helen Upshall/);
  assert.match(section,/Tom Kerridge/);
  assert.match(section,/Good Food team/);\n  assert.match(section,/Lulu Grimes/);\n  assert.match(section,/Esther Clark/);\n  assert.match(section,/Dominique Woolf/);\n  assert.match(section,/passata \(carton, not tinned\)/);
  assert.match(section,/aren't included in your weekly Aldi shopping totals/);
});

test('service worker cache advances for the new Recipes content',()=>{
  assert.match(worker,/forge-static-v53/);
  assert.match(worker,/\.\/index\.html/);
});
