/* FORGE canonical workout renderer and focused UI corrections.
   Presentation-only: never clears or rewrites workout, profile, food-log or backup data. */
(function(){
 'use strict';
 var PROGRAMMES={
  pushA:{type:'push',variant:'a',section:'push',title:'Push Day',subtitle:'Chest · Shoulders · Triceps',days:'Mon & Fri'},
  pullA:{type:'pull',variant:'a',section:'pull',title:'Pull Day',subtitle:'Back · Lats · Biceps · Forearms',days:'Tue & Sat'},
  legsA:{type:'legs',variant:'a',section:'legs',title:'Leg Day',subtitle:'Quads · Hamstrings · Glutes · Calves',days:'Wed & Sun'},
  pushB:{type:'push',variant:'b',section:'push',title:'Push Day',subtitle:'Chest · Shoulders · Triceps',days:'Mon & Fri'},
  pullB:{type:'pull',variant:'b',section:'pull',title:'Pull Day',subtitle:'Back · Lats · Biceps · Forearms',days:'Tue & Sat'},
  legsB:{type:'legs',variant:'b',section:'legs',title:'Leg Day',subtitle:'Quads · Hamstrings · Glutes · Calves',days:'Wed & Sun'}
 };
 var DAY=['SUN','MON','TUE','WED','THU','FRI','SAT'];
 function activeProgramme(){
  var date=new Date(),entry=typeof window.getWorkoutScheduleEntry==='function'?window.getWorkoutScheduleEntry(date):null;
  if(!entry)return PROGRAMMES[(window.getWorkoutForDate&&window.getWorkoutForDate(date)||'push')+'A']||PROGRAMMES.pushA;
  if(entry.type==='rest'&&typeof window.getNextWorkoutScheduleEntry==='function')entry=window.getNextWorkoutScheduleEntry(date);
  return PROGRAMMES[entry.id]||PROGRAMMES[(entry.type||'push')+(entry.variant||'a').toUpperCase()]||PROGRAMMES.pushA;
 }
 function setDisplay(el,show){if(el)el.style.setProperty('display',show?'block':'none','important');}
 function render(mode){
  var full=mode==='full'||localStorage.getItem('apx_workout_view')==='full',p=activeProgramme(),week=typeof window.getCurrentWeek==='function'?window.getCurrentWeek():1;
  ['push','pull','legs'].forEach(function(id){setDisplay(document.getElementById(id),full||id===p.section);});
  document.querySelectorAll('#tab-program .phase').forEach(function(el){el.style.setProperty('display',full?'':'none','important');});
  document.querySelectorAll('#tab-program #push .wcard,#tab-program #pull .wcard,#tab-program #legs .wcard,#tab-program .forge-session-heading').forEach(function(card){
   var section=card.closest('#push,#pull,#legs');
   var variant=card.classList.contains('forge-session-heading')?card.getAttribute('data-forge-session'):card.getAttribute('data-variant');
   var show=full||(section&&section.id===p.section&&(!variant||variant==='both'||variant===p.variant));
   card.style.setProperty('display',show?'block':'none','important');
  });
  var header=document.getElementById('todayWorkoutHeader');
  if(header)header.textContent=full?'TRAINING PLAN':DAY[new Date().getDay()]+' — '+p.title;
  var summary=document.getElementById('todayWorkoutCard');
  if(summary){
   if(full)summary.innerHTML='';
   else summary.innerHTML='<div class="forge-active-programme-summary"><div><strong>'+p.title+'</strong><span>'+p.subtitle+' · '+p.days+'</span></div><small>WEEK '+week+' · '+(typeof window.getCurrentPhase==='function'?window.getCurrentPhase(week).name:'TRAINING')+'</small></div>';
  }
  var today=document.getElementById('tab-program');
  if(today){today.dataset.forgeActiveProgram=p.section+p.variant.toUpperCase();today.dataset.forgeActiveDay=DAY[new Date().getDay()];}
  var a=document.getElementById('btnTodayOnly'),b=document.getElementById('btnFullPlan');
  if(a&&b){a.style.background=full?'var(--surface)':'var(--accent)';a.style.color=full?'var(--mid)':'#fff';b.style.background=full?'var(--accent)':'var(--surface)';b.style.color=full?'#fff':'var(--mid)';}
 }
 window.forgeRenderWorkoutProgramme=render;
 window.applyWorkoutView=function(mode){render(mode||localStorage.getItem('apx_workout_view')||'today');};
 window.setWorkoutView=function(mode){mode=mode==='full'?'full':'today';localStorage.setItem('apx_workout_view',mode);render(mode);};
 window.initWorkoutView=function(){render(localStorage.getItem('apx_workout_view')||'today');};
 window.applyABVariant=function(){render(localStorage.getItem('apx_workout_view')||'today');};
 function removeNotes(){
  var host=document.getElementById('tab-program');if(!host)return;
  host.querySelectorAll('.forge-active-session-notes,#forgeActiveSessionNotes,#forgeSessionNotesArchive').forEach(function(el){el.remove();});
  host.querySelectorAll('textarea[id^="note-"]').forEach(function(area){
   var wrap=area.closest('div[style*="margin-top:16px"]')||area.parentElement;
   if(wrap&&wrap!==host)wrap.remove();else area.remove();
  });
  host.querySelectorAll('*').forEach(function(el){
   if(el.children.length===0&&/^SESSION NOTES$/i.test((el.textContent||'').trim())){
    var card=el.closest('.forge-active-session-notes')||el.parentElement;
    if(card&&card!==host)card.remove();
   }
  });
 }
 function dedupeDemoButtons(){
  document.querySelectorAll('#tab-program .wcard .whead').forEach(function(head){
   var buttons=Array.from(head.querySelectorAll('button,a,[role="button"]')).filter(function(b){return /^(VIEW\s+)?DEMO$/i.test((b.textContent||'').trim())||b.classList.contains('forge-ex-demo');});
   if(buttons.length>1){var keep=buttons.find(function(b){return b.classList.contains('forge-ex-demo');})||buttons[0];buttons.forEach(function(b){if(b!==keep)b.remove();});}
  });
 }
 function consolidateBriefing(){
  var home=document.getElementById('tab-schedule');if(!home)return;
  var daily=document.getElementById('forgeDailyBriefing'),intelligence=document.getElementById('forgeIntelligence');
  var accordion=document.getElementById('forgeIntelligenceAccordion');
  if(daily&&intelligence){
   var title=intelligence.querySelector('.forge-intelligence-title');
   if(title)title.textContent='Your day, in focus';
   Array.from(daily.children).forEach(function(node){
    if(node.classList.contains('forge-daily-briefing-kicker')||node.tagName==='H2')return;
    if(title)title.insertAdjacentElement('afterend',node);
    else intelligence.appendChild(node);
   });
   daily.remove();
  }
  if(intelligence&&accordion){accordion.replaceWith(intelligence);intelligence.open=undefined;}
  if(intelligence){
   var action=document.getElementById('forgeHomeSessionActions'),hero=document.getElementById('homeMiniCal');
   var anchor=action||hero;if(anchor&&intelligence.previousElementSibling!==anchor)anchor.insertAdjacentElement('afterend',intelligence);
  }
  // The old fuel snapshot and the new target card duplicated the same briefing.
  var fuel=document.getElementById('forgeHomeNutritionSnapshot'),targets=home.querySelector('.forge-home-nutrition-card');
  if(fuel&&targets)fuel.remove();
 }
 function syncNutrition(){
  if(typeof window.forgeGetNutritionTargets!=='function')return;
  var t=window.forgeGetNutritionTargets();if(!t)return;
  var min=Number(t.calorieMin!=null?t.calorieMin:t.calories-100),max=Number(t.calorieMax!=null?t.calorieMax:t.calories+100);
  var kcal='Target '+min.toLocaleString('en-GB')+'–'+max.toLocaleString('en-GB')+' kcal';
  var protein='Aim '+t.protein+'g';var carbs='Target '+t.carbs+'g';var fat='Target '+t.fat+'g';
  var values={forgeNutKcalTarget:kcal,forgeNutProteinTarget:protein,forgeNutCarbsTarget:carbs,forgeNutFatTarget:fat,forgeHomeKcalTarget:'of '+min.toLocaleString('en-GB')+'–'+max.toLocaleString('en-GB')+' kcal',forgeHomeProteinTarget:protein,forgeHomeCarbsTarget:'of '+t.carbs+'g target',forgeHomeFatTarget:'of '+t.fat+'g target'};
  Object.keys(values).forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=values[id];});
  document.querySelectorAll('#tab-nutrition [data-forge-target-copy]').forEach(function(el){var key=el.getAttribute('data-forge-target-copy');if(values[key])el.textContent=values[key];});
 }
 function fixCardioLayout(){
  document.querySelectorAll('#tab-program .wcard').forEach(function(card){
   var name=(card.querySelector('.wname')||{}).textContent||'';
   if(/post-session cardio/i.test(name))card.classList.add('forge-cardio-row');
  });
 }
 function run(){
  render(localStorage.getItem('apx_workout_view')||'today');
  removeNotes();dedupeDemoButtons();consolidateBriefing();syncNutrition();fixCardioLayout();
  var log=document.getElementById('todayLogBtn');
  if(log){log.style.setProperty('background','#dce3e8','important');log.style.setProperty('color','#10171b','important');log.style.setProperty('opacity','1','important');log.style.setProperty('filter','none','important');}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 window.addEventListener('pageshow',run);
 window.addEventListener('storage',function(e){if(e.key==='forge_nutrition_profile_v1'||e.key==='forge_friend_nutrition_profile_v1')syncNutrition();});
 var program=document.getElementById('tab-program');
 if(program&&window.MutationObserver){var pending=false,observer=new MutationObserver(function(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;removeNotes();dedupeDemoButtons();fixCardioLayout();});});observer.observe(program,{childList:true,subtree:true});}
 var home=document.getElementById('tab-schedule');
 if(home&&window.MutationObserver){var hp=false,ho=new MutationObserver(function(){if(hp)return;hp=true;requestAnimationFrame(function(){hp=false;consolidateBriefing();syncNutrition();});});ho.observe(home,{childList:true,subtree:true});}
})();
