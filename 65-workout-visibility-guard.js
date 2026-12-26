/* FORGE workout visibility controller.
   Owns both view modes and re-applies the selected view after programme renders. */
(function(){
 'use strict';
 var DAYS=['push','pull','legs'];
 var running=false;
 function cardsIn(section){
  return Array.prototype.slice.call(section.querySelectorAll('.wcard'));
 }
 function allCards(){
  var cards=[];
  DAYS.forEach(function(day){
   var section=document.getElementById(day);
   if(section)cards=cards.concat(cardsIn(section));
  });
  return cards;
 }
 function getTodaySession(){
  var now=new Date(),entry=null;
  if(typeof window.getWorkoutScheduleEntry==='function'){
   entry=window.getWorkoutScheduleEntry(now);
   if(entry&&entry.type==='rest'&&typeof window.getNextWorkoutScheduleEntry==='function')entry=window.getNextWorkoutScheduleEntry(now);
  }
  if(!entry||DAYS.indexOf(entry.type)===-1){
   var type=typeof window.getWorkoutForDate==='function'?window.getWorkoutForDate(now):'push';
   entry=type==='rest'&&typeof window.getNextWorkoutScheduleEntry==='function'
    ?window.getNextWorkoutScheduleEntry(now)
    :{type:type,variant:typeof window.getWorkoutVariantForDate==='function'?window.getWorkoutVariantForDate(now):'a'};
  }
  return {type:entry&&DAYS.indexOf(entry.type)!==-1?entry.type:'push',variant:entry&&entry.variant==='b'?'b':'a'};
 }
 function setSectionMode(mode,session){
  DAYS.forEach(function(day){
   var section=document.getElementById(day);
   if(!section)return;
   var active=mode==='full'||day===session.type;
   section.style.display=active?'block':'none';
   cardsIn(section).forEach(function(card){
    var name=card.querySelector('.wname'),isCardio=name&&/post-session cardio/i.test(name.textContent||'');
    if(mode==='full'||!active){card.style.display=active?'':'none';return;}
    var value=card.getAttribute('data-variant');
    card.style.display=isCardio||!value||value==='both'||value===session.variant?'':'none';
   });
  });
  document.querySelectorAll('#tab-program .phase').forEach(function(phase){phase.style.display=mode==='full'?'':'none';});
 }
 function render(){
  if(running)return;
  running=true;
  try{
   var mode=localStorage.getItem('apx_workout_view')||'today';
   setSectionMode(mode==='full'?'full':'today',getTodaySession());
  }finally{running=false;}
 }
 function wrap(name){
  var original=window[name];
  if(typeof original!=='function'||original.__forgeVisibilityController)return;
  var wrapped=function(){
   var result=original.apply(this,arguments);
   render();
   return result;
  };
  wrapped.__forgeVisibilityController=true;
  window[name]=wrapped;
 }
 // Wrap both the user-facing view switch and the lower-level renderer.
 // The controller runs last, after legacy A/B logic has finished.
 wrap('applyWorkoutView');
 wrap('setWorkoutView');
 wrap('applyABVariant');
 function observeProgramme(){
  DAYS.forEach(function(day){
   var section=document.getElementById(day);
   if(section&&window.MutationObserver){
    var observer=new MutationObserver(function(records){
     if(records.some(function(record){return record.addedNodes.length||record.removedNodes.length;}))render();
    });
    observer.observe(section,{childList:true,subtree:true});
   }
  });
 }
 function sync(){
  render();
  observeProgramme();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});
 else sync();
 window.addEventListener('pageshow',render);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)render();});
 window.forgeRenderWorkoutVisibility=render;
})();