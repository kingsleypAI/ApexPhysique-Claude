(function(){
'use strict';
var recipes={
'Smoky Beef Chilli & Loaded Potatoes':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2020/08/baked-chilli-jacket-potatoes-a88282c.jpg?quality=90&resize=880%2C800',alt:'Chilli-topped baked potato, reference image',macros:[760,65,79,19,13,6,1.2],note:'Includes 1 tsp cooking oil per serving; mince assumed 5% fat.'},
'Spiced Beef & Tomato Rice Bowl':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2022/03/spicy-beef-taco-2cd04fc.jpg?quality=90&resize=880%2C800',alt:'Spiced beef rice bowl, reference image',macros:[775,65,74,19,11,6,1.1],note:'Includes 1 tsp cooking oil per serving; mince assumed 5% fat.'},
'Piri-Piri Paprika Chicken & Crispy Potatoes':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2026/04/cropped-peri-peri-chickenstrong-roots-b9d5609.jpg?quality=90&resize=880%2C800',alt:'Piri-piri chicken traybake, reference image',macros:[670,69,71,10,9,2,1.0],note:'Chicken breast weighed raw; includes 1 tsp oil per serving.'},
'Roopa-Style Tomato Chicken Curry & Rice':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2020/08/recipe-image-legacy-id-373533_12-2bf8e87.jpg?quality=90&resize=880%2C800',alt:'Tomato chicken curry, reference image',macros:[710,70,74,10,4,2,1.0],note:'Chicken weighed raw; rice weighed dry; includes 1 tsp oil per serving.'},
'Sirloin with Herb Chimichurri & Charred Asparagus':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2020/08/recipe-image-legacy-id-329465_10-8971934.jpg?quality=90&resize=880%2C800',alt:'Seared steak with chimichurri, reference image',macros:[430,48,5,24,2,8,0.8],note:'Per serving without optional potatoes. Add approx. 115 kcal, 3g protein, 26g carbs, 0g fat and 2.5g fibre for 150g potatoes.'},
'Hot Honey Beef & Sweet Potato Bowls':{image:'https://ichef.bbci.co.uk/food/ic/food_16x9_1600/recipes/hot_honey_beef_bowl_28395_16x9.jpg',alt:'Hot honey beef bowl, reference image',macros:[540,55,40,17,5,6,1.0],note:'Assumes 5% beef mince and 1 tbsp honey total; exact mince fat percentage changes the result.'},
'Garlic-Herb Steak Bites & Crispy Potatoes':{image:'https://images.immediate.co.uk/production/volatile/sites/30/2020/08/rib-eye-with-steak-pan-potatoes-peas-bd770a7.jpg?quality=90&resize=880%2C800',alt:'Steak and pan potatoes, reference image',macros:[580,48,44,23,4,8,1.2],note:'Assumes 200g raw steak and 250g raw potatoes per serving, with half the listed oil.'},
'Steakhouse Peppercorn Sauce, Garlic Mushrooms & Greens':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2017/02/peppercorn-sauce-d9ce3f8.jpg?quality=90&resize=880%2C800',alt:'Steak with peppercorn sauce, reference image',macros:[430,46,7,25,2,10,1.2],note:'Per serving without optional butter or any potato/chip side; steak cut and cream alter the totals.'},
'Cajun Chicken & Chorizo Jambalaya':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2020/08/recipe-image-legacy-id-1274503_8-05ae02b.jpg?quality=90&resize=500%2C454',alt:'Chicken and chorizo jambalaya, reference image',macros:[575,50,68,12,4,4,1.8],note:'Per serving using passata, 25g chorizo, 150g raw chicken breast and 60g dry rice; stock and chorizo salt vary.'},
'Takeaway-Style Chinese Chicken Curry':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2020/08/chicken-curry-9117113.jpg?quality=90&resize=500%2C454',alt:'Chinese chicken curry with rice, reference image',macros:[570,53,70,9,5,2,1.2],note:'Per serving including 60g dry rice; assumes 200g raw chicken breast, measured oil and low-salt soy.'},
'Crispy Chilli Turkey Noodles':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2020/08/crispy-chilli-turkey-noodles-9b735d1.jpg?quality=90&resize=440%2C400',alt:'Crispy chilli turkey noodles, reference image',macros:[610,42,75,13,6,2,2.0],note:'Per serving using lean turkey mince, 75g dry noodles, ½ tbsp honey and low-salt soy; noodle and sauce brands change salt.'},
'Creamy Peanut Satay Chicken Curry':{image:'https://images.production.immediate.co.uk/volatile/sites/30/2025/07/Satay-Curry-9f24f27.jpg?quality=90&resize=708%2C643',alt:'Peanut satay chicken curry with rice, reference image',macros:[610,50,55,20,6,6,1.1],note:'Per serving including 50g dry rice; assumes chicken breast, light coconut milk and 1 tbsp peanut butter.'}
};
function macroMarkup(m){
var labels=['kcal','Protein','Carbs','Fat','Fibre','Sat fat','Salt'];
var units=['','g','g','g','g','g','g'];
return '<div class="recipe-full-macros" aria-label="Estimated nutrition per serving">'+m.map(function(v,i){return '<div><b>'+v+(units[i]?' '+units[i]:'')+'</b><span>'+labels[i]+'</span></div>';}).join('')+'</div>';
}
function enhance(){
document.querySelectorAll('#recipeCollectionEveryday .recipe-card,#recipeCollectionSpecial .recipe-card').forEach(function(card){
if(card.dataset.fullMacros==='1')return;
var name=card.querySelector('.recipe-name');
if(!name)return;
var data=recipes[name.textContent.trim()];
if(!data)return;
var head=card.querySelector('.recipe-head'),body=card.querySelector('.recipe-body');
if(!head||!body)return;
var img=document.createElement('img');img.className='recipe-photo';img.src=data.image;img.alt=data.alt;img.loading='lazy';img.decoding='async';
head.insertBefore(img,head.firstChild);
var panel=document.createElement('div');panel.className='recipe-nutrition-detail';
panel.innerHTML='<div class="recipe-nutrition-heading">ESTIMATED MACROS · PER SERVING</div>'+macroMarkup(data.macros)+'<p>'+data.note+'</p><small>Estimates based on the listed ingredients and stated assumptions. Check your exact pack labels and log the amounts you use for the most accurate total.</small>';
body.insertBefore(panel,body.firstChild);
card.dataset.fullMacros='1';
});
}
document.addEventListener('DOMContentLoaded',enhance);
window.addEventListener('load',enhance);
})();