/* FORGE Today Only visibility guard.
   Select the session from the authoritative weekly schedule, then explicitly
   render its section and A/B variant. Do not infer the session from CSS state. */
(function(){
 'use strict';
 var DAYS=['push','pull','legs'];
 function allCards(){
  var cards=[];
  DAYS.forEach(function(day){
   var section=document.getElementById(day);
   if(section)Array.prototype.forEach.call(section.querySelectorAll('.wcard'),function(card){cards.push(card);});
  });
  return cards;
 }
 function showAllCards(){
  allCards().forEach(function(card){card.style.display='';});
 }
 function getTodaySession(){
  var now=new Date(),entry=null;
  if(typeof window.getWorkoutScheduleEntry==='function'){
   entry=window.getWorkoutScheduleEntry(now);
   if(entry&&entry.type==='rest'&&typeof window.getNextWorkoutScheduleEntry==='function'){
    entry=window.getNextWorkoutScheduleEntry(now);
   }
  }
  if(!entry||DAYS.indexOf(entry.type)===-1){
   var type=typeof window.getWorkoutForDate==='function'?window.getWorkoutForDate(now):'push';
   if(type==='rest'&&typeof window.getNextWorkoutScheduleEntry==='function'){
    entry=window.getNextWorkoutScheduleEntry(now);
   }else{
    entry={type:type,variant:typeof window.getWorkoutVariantForDate==='function'?window.getWorkoutVariantForDate(now):'a'};
   }
  }
  var sessionType=entry&&DAYS.indexOf(entry.type)!==-1?entry.type:'push';
  var variant=entry&&entry.variant==='b'?'b':'a';
  return {type:sessionType,variant:variant};
 }
 function restoreTodaySession(){
  var session=getTodaySession();
  DAYS.forEach(function(day){
   var section=document.getElementById(day);
   if(!section)return;
   var active=day===session.type;
   section.style.display=active?'block':'none';
   if(!active)return;
   Array.prototype.forEach.call(section.querySelectorAll('.wcard'),function(card){
    var name=card.querySelector('.wname');
    var isCardio=name&&/post-session cardio/i.test(name.textContent||'');
    if(isCardio){card.style.display='';return;}
    var value=card.getAttribute('data-variant');
    var matches=!value||value==='both'||value===session.variant;
    card.style.display=matches?'':'none';
   });
  });
 }
 function sync(){
  var mode=localStorage.getItem('apx_workout_view')||'today';
  if(mode==='full')showAllCards();
  else restoreTodaySession();
 }
 var original=window.applyABVariant;
 if(typeof original==='function'&&!original.__forgeVisibilityGuard){
  var wrapped=function(){
   var mode=localStorage.getItem('apx_workout_view')||'today';
   if(mode==='full'){showAllCards();return;}
   restoreTodaySession();
  };
  wrapped.__forgeVisibilityGuard=true;
  window.applyABVariant=wrapped;
 }
 var setView=window.setWorkoutView;
 if(typeof setView==='function'&&!setView.__forgeVisibilityGuard){
  var setWrapped=function(mode){var result=setView.apply(this,arguments);sync();return result;};
  setWrapped.__forgeVisibilityGuard=true;
  window.setWorkoutView=setWrapped;
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});
 else sync();
})();