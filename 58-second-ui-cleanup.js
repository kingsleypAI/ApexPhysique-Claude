/* FORGE second UI cleanup — presentation only; existing state, records and handlers remain intact. */
(function(){
 'use strict';
 function byId(id){return document.getElementById(id);}
 function wrapAccordion(card,id,title,subtitle){
  if(!card||card.closest('details[data-forge-cleanup-accordion]'))return;
  var details=document.createElement('details');details.className='forge-cleanup-accordion';details.dataset.forgeCleanupAccordion='1';details.id=id;
  var summary=document.createElement('summary');summary.innerHTML='<span>'+title+'</span>'+(subtitle?'<small>'+subtitle+'</small>':'');
  card.parentNode.insertBefore(details,card);details.appendChild(summary);details.appendChild(card);details.open=false;
 }
 function cleanMore(){
  var grid=document.querySelector('#tab-more .forge-more-grid');if(!grid)return;
  var quick=byId('forgeHomeQuickActions');if(quick)quick.remove();
  var backup=grid.querySelector('.forge-more-backup');
  if(backup){
   var children=Array.from(grid.children),backupIndex=children.indexOf(backup);
   children.slice(backupIndex+1).forEach(function(node){node.remove();});
  }
  grid.querySelectorAll('[data-forge-dest],.forge-more-quick-links').forEach(function(node){node.remove();});
  var settings=byId('forgeMoreSettings'),share=byId('forgeNutritionShareControl');
  if(settings&&share&&!settings.contains(share))settings.appendChild(share);
  var friend=byId('forgeHomeFriendShare');
  if(settings&&friend&&!settings.contains(friend))settings.appendChild(friend);
 }
 function cleanHome(){
  var training=byId('forgeTrainingReview'),recovery=byId('forgeRecoveryIntelligence');
  wrapAccordion(training,'forgeTrainingReviewAccordion','FORGE INTELLIGENCE / TRAINING','Your training this week');
  wrapAccordion(recovery,'forgeRecoveryIntelligenceAccordion','FORGE INTELLIGENCE / RECOVERY','How are you recovering?');
  var fuel=byId('forgeHomeFuelGroup'),t=byId('forgeTrainingReviewAccordion'),r=byId('forgeRecoveryIntelligenceAccordion');
  if(fuel&&(t||r)){
   var group=byId('forgeIntelligenceCompactGroup');
   if(!group){group=document.createElement('section');group.id='forgeIntelligenceCompactGroup';group.className='forge-intelligence-compact-group';fuel.parentNode.insertBefore(group,fuel);}
   if(r&&r.parentNode!==group)group.appendChild(r);
   if(t&&t.parentNode!==group)group.appendChild(t);
  }
 }
 function cleanWorkout(){
  var drawer=byId('forgeStrengthPlanDrawer');
  if(drawer){
   var label=drawer.querySelector('summary span');if(label)label.textContent='PROGRAMME GUIDE';
   var sub=drawer.querySelector('summary small');if(sub)sub.textContent='Progression, strength guidance and Zone 2';
   drawer.open=false;
  }
  function collapseDone(){
   if(localStorage.getItem('apx_workout_view')!=='full')return;
   document.querySelectorAll('#tab-program .phase').forEach(function(phase){
    var badge=phase.querySelector('.phase-badge'),state=(badge?badge.textContent:phase.textContent).trim().toUpperCase();
    if(state.includes('DONE')){phase.classList.remove('open');phase.setAttribute('aria-expanded','false');}
    else if(state.includes('ACTIVE')||state.includes('CURRENT')){phase.classList.add('open');phase.setAttribute('aria-expanded','true');}
   });
  }
  collapseDone();
  var full=byId('btnFullPlan');if(full&&!full.dataset.forgeCleanupBound){full.dataset.forgeCleanupBound='1';full.addEventListener('click',function(){setTimeout(collapseDone,0);});}
  if(typeof window.applyWorkoutView==='function'&&!window.applyWorkoutView.__forgeCleanupWrapped){
   var original=window.applyWorkoutView;
   var wrapped=function(){var result=original.apply(this,arguments);setTimeout(collapseDone,0);return result;};
   wrapped.__forgeCleanupWrapped=true;window.applyWorkoutView=wrapped;
  }
 }
 function cleanNutrition(){
  var profile=byId('forgePersonalNutrition'),settings=byId('forgeMoreSettings');
  var share=byId('forgeNutritionShareControl');
  if(profile&&settings&&share&&!settings.contains(share))settings.appendChild(share);
  var has=typeof window.forgeGetNutritionTargets==='function'&&!!window.forgeGetNutritionTargets();
  if(has)return;
  var nutritionRoots=[byId('tab-nutrition'),byId('tab-schedule')].filter(Boolean);
  nutritionRoots.forEach(function(nutrition){nutrition.querySelectorAll('*').forEach(function(node){
   if(node.children.length)return;
   var value=(node.textContent||'').trim();
   if(/^Targets:\\s*1,?700[–-]1,?900 kcal\\s*·\\s*180g\\+? protein/i.test(value))node.textContent='Complete setup for targets';
   if(/^(1,?700[–-]1,?900|180g\\+?)$/.test(value))node.textContent='Complete setup for targets';
  });});
 }
 function cleanShopping(){
  var top=Array.from(document.querySelectorAll('#tab-shopping *')).find(function(n){return n.children.length===0&&n.textContent.trim()==='Budget remaining';});
  if(top)top.textContent='30-day remaining';
  var bottom=byId('forgeShopBudgetLabel');if(bottom)bottom.textContent='This basket remaining';
 }
 function run(){cleanMore();cleanHome();cleanWorkout();cleanNutrition();cleanShopping();}
 function init(){
  run();
  var observer=new MutationObserver(function(){run();});
  observer.observe(document.body,{childList:true,subtree:true});
  setTimeout(function(){observer.disconnect();run();},5000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();