/* FORGE January cut plan: seven dinner recipes and the agreed one-month basket. */
(function(){
'use strict';
var recipes=[
 {n:'Smoky paprika chicken rice bowl',m:'Approx. 650 kcal · 48g protein · 25 min',i:[['150g','Chicken breast, raw'],['75g','Long-grain rice, dry'],['150g','Frozen mixed vegetables'],['5g','Oil'],['To taste','Smoked paprika, garlic, salt and pepper']],s:['Cook the rice according to the pack.','Season the chicken with paprika, garlic, salt and pepper. Pan-cook in measured oil until fully cooked and piping hot throughout.','Steam the vegetables, then serve with the chicken and rice.']},
 {n:'Chicken tomato pasta',m:'Approx. 580 kcal · 48g protein · 25 min',i:[['150g','Chicken breast, raw'],['75g','Pasta, dry'],['150g','Passata from a carton'],['½','Onion, diced'],['1 clove','Garlic'],['5g','Oil']],s:['Cook pasta until just tender; reserve a splash of pasta water.','Cook chicken and onion in measured oil. Add garlic, then passata and simmer until the chicken is cooked through.','Toss with pasta and loosen with a little pasta water.']},
 {n:'Chicken-leg potato traybake',m:'Approx. 600 kcal · 34g protein · 40 min',i:[['220g','Bone-in chicken legs'],['300g','Potatoes, diced'],['150g','Carrots'],['5g','Oil'],['To taste','Paprika, mixed herbs, salt and pepper']],s:['Heat the oven to 200°C, or 180°C fan. Toss potatoes and carrots with measured oil and seasoning.','Add chicken legs to a separate area of the tray. Roast until the vegetables are tender and the chicken is fully cooked and piping hot throughout; follow the pack guidance.','Rest briefly and serve. Bone-in portions contain less edible meat, so the protein estimate is lower.']},
 {n:'Chicken and red-lentil curry',m:'Approx. 620 kcal · 47g protein · 30 min',i:[['120g','Chicken breast, raw'],['50g','Red split lentils, dry'],['60g','Long-grain rice, dry'],['150g','Passata from a carton'],['½','Onion'],['To taste','Curry powder, garlic and turmeric']],s:['Rinse lentils. Simmer with passata, water, onion and spices until beginning to soften.','Add diced chicken and simmer, stirring, until lentils are tender and chicken is fully cooked. Add water if the sauce thickens too much.','Cook rice separately and serve with the curry.']},
 {n:'Chicken and egg fried rice',m:'Approx. 580 kcal · 45g protein · 20 min',i:[['120g','Chicken breast, raw'],['60g','Long-grain rice, dry'],['1','Egg'],['150g','Frozen mixed vegetables'],['5g','Oil'],['To taste','Garlic and low-salt soy sauce']],s:['Cook rice, spread it out and cool quickly. Refrigerate promptly and use within 24 hours, or freeze.','Stir-fry chicken until fully cooked, add vegetables, then push to one side and scramble the egg.','Add the chilled rice and sauce; stir-fry until steaming hot throughout. Reheat rice only once.']},
 {n:'Chicken-lentil chilli-style rice bowl',m:'Approx. 640 kcal · 48g protein · 30 min',i:[['120g','Chicken breast, raw'],['50g','Red split lentils, dry'],['60g','Long-grain rice, dry'],['150g','Passata from a carton'],['½','Onion'],['To taste','Smoked paprika, cumin and chilli']],s:['Rinse lentils and simmer with passata, onion, spices and water until nearly tender.','Add chicken and cook gently until fully cooked. Add a splash of water if needed and simmer until thick.','Cook rice separately and serve the chicken-lentil mixture over it.']},
 {n:'Roast-style chicken, potatoes and peas',m:'Approx. 620 kcal · 35g protein · 40 min',i:[['220g','Bone-in chicken legs'],['250g','Potatoes'],['100g','Frozen peas'],['To taste','Mixed herbs, pepper and salt']],s:['Roast chicken legs and potatoes at 200°C, or 180°C fan, until potatoes are tender and chicken is fully cooked and piping hot throughout.','Steam or boil peas according to the pack.','Serve together. The protein estimate accounts for the bone-in portion.']}
];
function esc(v){return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function recipeMarkup(r){return '<article class="recipe-card"><div class="recipe-head" onclick="toggleRecipe(this.closest(\'.recipe-card\'))"><div class="recipe-icon"><i class="fa-solid fa-drumstick-bite" aria-hidden="true"></i></div><div><div class="recipe-name">'+esc(r.n)+'</div><div class="recipe-meta">'+esc(r.m)+'</div></div></div><div class="recipe-body"><div class="recipe-ings">'+r.i.map(function(x){return '<div class="recipe-ing"><span class="recipe-ing-qty">'+esc(x[0])+'</span>'+esc(x[1])+'</div>';}).join('')+'</div><div class="recipe-steps">'+r.s.map(function(x,i){return '<div class="recipe-step-row"><div class="recipe-step-num">'+(i+1)+'</div><div class="recipe-step-text">'+esc(x)+'</div></div>';}).join('')+'</div><p class="recipe-nutrition-note">Per-serving estimate; weigh ingredients as listed. Check your own packet labels for exact macros.</p></div></article>';}
function addPlan(){
 var host=document.getElementById('recipeCollectionEveryday');
 if(!host||document.getElementById('forgeJanuaryDinnerPlan'))return;
 var panel=document.createElement('section');panel.id='forgeJanuaryDinnerPlan';
 panel.innerHTML='<div class="divider"><div class="div-line"></div><div class="div-text">January cut plan · seven chicken dinners</div><div class="div-line"></div></div><div style="background:var(--surface);border:1px solid var(--border2);border-radius:10px;padding:12px;margin-bottom:12px;font-size:10px;color:var(--mid);line-height:1.6"><strong style="color:var(--white)">YOUR JANUARY ROTATION</strong><br>These seven recipes match the January shopping basket: chicken-led, no tinned ingredients, with dry lentils and passata cartons. Macro values are estimates. The older everyday and special recipes below remain optional alternatives and are not included in this basket.</div>'+recipes.map(recipeMarkup).join('');
 host.insertBefore(panel,host.firstChild);
}
function updateShopCopy(){
 var title=document.querySelector('#tab-shopping .sec-title');
 if(title)title.textContent='£110 FOOD SHOP';
 var info=document.querySelector('#tab-shopping .shop-time-info');
 if(info)info.innerHTML='January plan: <span>seven chicken-led dinners each week</span>. Full meals are budgeted on Monday, Friday, Saturday and Sunday; Tuesday to Thursday are dinner-only office days. Protein powder and cream of rice already owned are excluded.';
 var budget=document.querySelector('#tab-shopping > div[style*="background:var(--surface)"]');
 if(budget){var nums=budget.querySelectorAll('div[style*="font-size:25px"],div[style*="font-size:18px"]');if(nums[0])nums[0].textContent='£104.32';if(nums[1])nums[1].textContent='£5.68';var note=budget.querySelector('div[style*="font-size:11px"]');if(note)note.textContent='£84.32 food basket + £20 one-off seasoning starter = £104.32. This leaves £5.68 under the £110 ceiling. Planning estimates; till prices vary.';}
 if(window.setForgeShopMode)window.setForgeShopMode('weekly');
 var support=document.getElementById('sh-supps');
 if(support){
  support.querySelectorAll('.shop-item').forEach(function(row){
   var name=row.querySelector('.shop-item-name'),detail=row.querySelector('.shop-item-detail');if(!name||!detail)return;
   if(/Monthly food ceiling/.test(name.textContent)){detail.textContent='£110 maximum. Estimated food basket £84.32 plus £20 one-off seasoning starter = £104.32, leaving £5.68 for price changes. These are planning estimates, not guaranteed till prices.';}
   if(/Daily nutrition targets/.test(name.textContent)){detail.textContent='Keep calories at 1,700–1,900 kcal. Aim for 150g protein daily; 145g is an acceptable practical minimum. Full-day included meals estimate around 120–145g; office food is not included on Tuesday to Thursday, so log what you actually eat.';}
   if(/Cream of rice already owned/.test(name.textContent)){detail.textContent='Your Toffee Biscuit and Golden Syrup tubs are already owned. Use 30g portions; check the exact flavour label. No extra shopping cost.';}
   if(/Protein powder already ordered/.test(name.textContent)){detail.textContent='Already purchased and excluded from the £110 food budget. Use the tub serving size and label macros when logging; it is not required to make the dinner recipes work.';}
  });
 }
}
function init(){addPlan();updateShopCopy();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();