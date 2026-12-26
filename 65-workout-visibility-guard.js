/* FORGE workout visibility guard.
   Full Programme shows every A/B exercise; Today Only explicitly restores the
   matching session cards so a stray visible cardio card cannot mask a blank day. */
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
 function isExerciseCard(card){
  var name=card.querySelector('.wname');
  return !name||!/post-session cardio/i.test(name.textContent||'');
 }
 function restoreTodayCards(){
  var variant=typeof window.getABVariant==='function'?window.getABVariant():'a';
  var active=DAYS.map(function(id){return document.getElementById(id);}).filter(function(section){
   return section&&window.getComputedStyle(section).display!=='none';
  });
  active.forEach(function(section){
   var cards=Array.prototype.slice.call(section.querySelectorAll('.wcard'));
   var exerciseCards=cards.filter(isExerciseCard);
   if(!exerciseCards.length)return;
   var matches=exerciseCards.filter(function(card){
    var value=card.getAttribute('data-variant');
    return !value||value==='both'||value===variant;
   });
   // If markup ever drifts from the A/B registry, prefer showing the session
   // over hiding every exercise. Otherwise enforce the complete matching set.
   var visibleTargets=matches.length?matches:exerciseCards;
   exerciseCards.forEach(function(card){
    card.style.display=visibleTargets.indexOf(card)!==-1?'':'none';
   });
   // Cardio is supplementary and should not decide whether the workout is empty.
   cards.filter(function(card){return !isExerciseCard(card);}).forEach(function(card){card.style.display='';});
  });
 }
 function sync(){
  var mode=localStorage.getItem('apx_workout_view')||'today';
  if(mode==='full')showAllCards();
  else restoreTodayCards();
 }
 var original=window.applyABVariant;
 if(typeof original==='function'&&!original.__forgeVisibilityGuard){
  var wrapped=function(){
   var mode=localStorage.getItem('apx_workout_view')||'today';
   if(mode==='full'){showAllCards();return;}
   original.apply(this,arguments);
   restoreTodayCards();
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