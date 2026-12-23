/* FORGE nutrition coach — turns today's actual food log into a calm next step.
   Uses the saved personal targets and existing calorie log; never auto-adds food. */
(function(){
 'use strict';
 var LOG_KEY='apx_calories_v1';
 function read(){try{return JSON.parse(localStorage.getItem(LOG_KEY)||'{}')||{};}catch(e){return {};}}
 function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 function getTargets(){
  var t=typeof window.forgeGetNutritionTargets==='function'?window.forgeGetNutritionTargets():null;
  if(t&&Number(t.calories)>0&&Number(t.protein)>0)return {calories:Number(t.calories),protein:Number(t.protein),carbs:Number(t.carbs)||0,fat:Number(t.fat)||0};
  return null;
 }
 function totals(entries){
  return (Array.isArray(entries)?entries:[]).reduce(function(t,e){
   t.kcal+=Number(e.kcal)||0;t.protein+=Number(e.protein)||0;
   t.carbs+=Number(e.carbs!=null?e.carbs:e.carb)||0;t.fat+=Number(e.fats!=null?e.fats:e.fat)||0;
   return t;
  },{kcal:0,protein:0,carbs:0,fat:0});
 }
 function forgeNutritionNextStep(logged,target){
  if(!target||!(Number(target.calories)>0)||!(Number(target.protein)>0))return {title:'Set up your nutrition plan',message:'Enter your details in Personal Nutrition to create your own targets. FORGE will not estimate what remains until a valid personal plan is saved.',kcal:null,protein:null,kind:'setup'};
  if(!logged||!logged.entries)return {title:'Start with your food log',message:'Log what you actually eat today. FORGE will then calculate what remains against your personal targets.',kcal:null,protein:null,kind:'empty'};
  var remainingKcal=target.calories-logged.kcal,remainingProtein=target.protein-logged.protein;
  if(remainingKcal< -100)return {title:'Return to your normal routine',message:'You are above the estimated calorie target so far. There is no need to skip meals or compensate; follow your usual plan and use the weekly trend rather than one day.',kcal:remainingKcal,protein:remainingProtein,kind:'over'};
  if(remainingProtein<=0&&remainingKcal<100)return {title:'Targets are covered',message:'Your logged protein target is reached and calories are close to your target. Keep hydrated and finish the day according to hunger and your usual routine.',kcal:remainingKcal,protein:remainingProtein,kind:'done'};
  if(remainingProtein>25&&remainingKcal>300)return {title:'Prioritise a protein-rich meal',message:'You have room in your calorie target and protein is still to come. Choose a lean protein with vegetables and a portion of carbs that suits your remaining energy needs.',kcal:remainingKcal,protein:remainingProtein,kind:'protein'};
  if(remainingProtein>0)return {title:'A lean protein top-up could help',message:'Protein is still below target, but your remaining calorie allowance is tighter. If you are hungry, choose a lean protein option and check its label; do not force food just to hit an exact number.',kcal:remainingKcal,protein:remainingProtein,kind:'top-up'};
  if(remainingKcal>100)return {title:'Keep the rest of the day balanced',message:'Your protein target is covered. If you are hungry, use the remaining energy for a balanced meal or snack rather than adding protein unnecessarily.',kcal:remainingKcal,protein:remainingProtein,kind:'balanced'};
  return {title:'You are close to your targets',message:'Your logged intake is close to the estimated calorie and protein targets. Small differences are normal; focus on consistency across the week.',kcal:remainingKcal,protein:remainingProtein,kind:'close'};
 }
 function ensure(){
  var host=document.getElementById('forgeNutritionTracker');if(!host||document.getElementById('forgeNutritionNextStep'))return;
  var card=document.createElement('section');card.id='forgeNutritionNextStep';card.className='forge-nutrition-next-step';
  card.innerHTML='<div class="forge-nutrition-next-kicker">FORGE INTELLIGENCE / NUTRITION</div><h3 class="forge-nutrition-next-title" id="forgeNutritionNextTitle">Your next best move</h3><p class="forge-nutrition-next-copy" id="forgeNutritionNextCopy"></p><div class="forge-nutrition-next-stats"><div><span>CALORIES REMAINING</span><strong id="forgeNutritionNextKcal">—</strong></div><div><span>PROTEIN REMAINING</span><strong id="forgeNutritionNextProtein">—</strong></div></div><p class="forge-nutrition-next-note">Estimates are based only on food you have logged today and your saved profile targets. They are guidance, not a requirement to eat to an exact number.</p>';
  var anchor=document.getElementById('forgeNutMeals')||document.getElementById('forgeNutStatus');
  if(anchor&&anchor.parentNode)anchor.insertAdjacentElement('afterend',card);else host.appendChild(card);
 }
 function render(){
  ensure();var card=document.getElementById('forgeNutritionNextStep');if(!card)return;
  var entries=read()[today()]||[],logged=totals(entries),target=getTargets();
  var advice=forgeNutritionNextStep({entries:entries.length?entries:null,kcal:logged.kcal,protein:logged.protein},target);
  document.getElementById('forgeNutritionNextTitle').textContent=advice.title;
  document.getElementById('forgeNutritionNextCopy').textContent=advice.message;
  document.getElementById('forgeNutritionNextKcal').textContent=advice.kcal===null?'—':(advice.kcal>=0?Math.round(advice.kcal)+' kcal':Math.abs(Math.round(advice.kcal))+' kcal over');
  document.getElementById('forgeNutritionNextProtein').textContent=advice.protein===null?'—':(advice.protein>=0?Math.round(advice.protein)+'g':Math.abs(Math.round(advice.protein))+'g over');
  card.dataset.guidance=advice.kind;
 }
 window.forgeNutritionNextStep=forgeNutritionNextStep;
 window.renderForgeNutritionNextStep=render;
 function init(){
  ensure();render();
  window.addEventListener('storage',function(e){if(!e.key||e.key===LOG_KEY||e.key==='forge_nutrition_profile_v1')render();});
  var original=window.calAddEntry;
  if(typeof original==='function'&&!original.__forgeNutritionNextWrapped){
   var wrapped=function(){var result=original.apply(this,arguments);render();return result;};
   wrapped.__forgeNutritionNextWrapped=true;window.calAddEntry=wrapped;
  }
  document.addEventListener('visibilitychange',function(){if(!document.hidden)render();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();