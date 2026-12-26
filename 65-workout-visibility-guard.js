/* FORGE workout visibility guard.
   Full Programme must show both A/B variants; Today Only must never render an empty session. */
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
 function visible(card){return window.getComputedStyle(card).display!=='none';}
 function restoreTodayCards(){
  var active=DAYS.map(function(id){return document.getElementById(id);}).filter(function(section){return section&&window.getComputedStyle(section).display!=='none';});
  active.forEach(function(section){
   var cards=Array.prototype.slice.call(section.querySelectorAll('.wcard'));
   if(!cards.length)return;
   if(!cards.some(visible)){
    var variant=typeof window.getABVariant==='function'?window.getABVariant():'a';
    var matches=cards.filter(function(card){var v=card.getAttribute('data-variant');return !v||v==='both'||v===variant;});
    (matches.length?matches:cards).forEach(function(card){card.style.display='';});
   }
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
