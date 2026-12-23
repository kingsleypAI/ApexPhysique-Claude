/* FORGE Easy Access — clearer first steps and exercise-demo discoverability.
   Presentation-only: preserves workout data, nutrition targets, schedules and age gates. */
(function(){
 'use strict';
 var HELP_KEY='forge_easy_access_help_dismissed_v1';
 function el(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html!==undefined)n.innerHTML=html;return n;}
 function addHomeGuide(){
  var home=document.getElementById('tab-schedule'),anchor=document.getElementById('homeMiniCal');
  if(!home||!anchor||document.getElementById('forgeEasyAccessHome'))return;
  var card=el('section','forge-easy-home','<div class="forge-easy-kicker">NEW TO FORGE?</div><h2>Everything starts with today’s workout.</h2><p>Open your session, tap any exercise to expand it, then choose <strong>WATCH DEMO</strong> to see how it’s done.</p><div class="forge-easy-actions"><button type="button" class="forge-easy-primary" id="forgeEasyStart">START TODAY’S WORKOUT <span aria-hidden="true">→</span></button><button type="button" class="forge-easy-secondary" id="forgeEasyHow">HOW IT WORKS</button></div><button type="button" class="forge-easy-dismiss" id="forgeEasyDismiss">HIDE THIS TIP</button><div class="forge-easy-steps" id="forgeEasySteps" hidden><div><b>1</b><span><strong>Open your workout</strong><small>Your exercises are already in order.</small></span></div><div><b>2</b><span><strong>Tap an exercise</strong><small>Expand it to reveal its demo and instructions.</small></span></div><div><b>3</b><span><strong>Watch, train and log</strong><small>Save your weight and mark the exercise complete.</small></span></div></div>');
  card.id='forgeEasyAccessHome';home.insertBefore(card,anchor);
  card.querySelector('#forgeEasyStart').addEventListener('click',function(){if(typeof window.goToTodayWorkout==='function')window.goToTodayWorkout();else if(typeof window.navTo==='function')window.navTo('program','Workouts');});
  card.querySelector('#forgeEasyDismiss').addEventListener('click',function(){localStorage.setItem(HELP_KEY,'1');card.remove();});
  card.querySelector('#forgeEasyHow').addEventListener('click',function(){var steps=card.querySelector('#forgeEasySteps'),open=steps.hidden;steps.hidden=!open;this.textContent=open?'HIDE GUIDE':'HOW IT WORKS';});
  if(localStorage.getItem(HELP_KEY)==='1')card.classList.add('is-returning');
 }
 function addWorkoutGuide(){
  var program=document.getElementById('tab-program');
  if(!program||document.getElementById('forgeEasyWorkoutGuide'))return;
  var guide=el('aside','forge-easy-workout-guide','<span class="forge-easy-guide-icon" aria-hidden="true">ⓘ</span><div><strong>Need to see how an exercise is done?</strong><p>Tap the exercise card or its <b>VIEW DEMO</b> button. The video and coaching tips are inside.</p></div>');
  guide.id='forgeEasyWorkoutGuide';
  var header=program.querySelector('#todayWorkoutHeader');
  if(header)header.insertAdjacentElement('afterend',guide);else program.insertBefore(guide,program.firstChild);
 }
 function enhanceExerciseCards(){
  document.querySelectorAll('#tab-program .wcard').forEach(function(card){
   var head=card.querySelector('.whead'),body=card.querySelector('.wbody');
   if(!head||!body||head.querySelector('.forge-easy-demo-button'))return;
   head.setAttribute('role','group');
   head.setAttribute('aria-label',(head.querySelector('.wname')?.textContent||'Exercise')+' — expand for demonstration and instructions');
   var btn=el('button','forge-easy-demo-button','VIEW DEMO');
   btn.type='button';btn.setAttribute('aria-label','Expand exercise to view demonstration');
   btn.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    var wasOpen=card.classList.contains('open');
    if(!wasOpen&&typeof window.toggleCard==='function')window.toggleCard(card);
    else if(!wasOpen){card.classList.add('open');}
    var demo=body.querySelector('[onclick*="openYT("], .ex-img, video');
    if(demo)setTimeout(function(){demo.scrollIntoView({behavior:'smooth',block:'center'});},80);
   });
   var arrow=head.querySelector('.warrow');
   if(arrow)head.insertBefore(btn,arrow);else head.appendChild(btn);
   head.setAttribute('aria-expanded',card.classList.contains('open')?'true':'false');
   var videos=body.querySelectorAll('[onclick*="openYT("]');
   videos.forEach(function(v){
    v.setAttribute('role','button');v.setAttribute('tabindex','0');
    if(!v.getAttribute('aria-label'))v.setAttribute('aria-label','Play exercise demonstration');
    v.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();v.click();}});
   });
  });
 }
 function syncExpanded(){
  document.querySelectorAll('#tab-program .wcard').forEach(function(card){
   var h=card.querySelector('.whead');if(h)h.setAttribute('aria-expanded',card.classList.contains('open')?'true':'false');
  });
 }
 function init(){
  addHomeGuide();addWorkoutGuide();enhanceExerciseCards();
  var program=document.getElementById('tab-program');
  if(program&&!program.dataset.forgeEasyObserver){
   program.dataset.forgeEasyObserver='1';
   new MutationObserver(function(){enhanceExerciseCards();syncExpanded();}).observe(program,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.forgeEasyAccessInit=init;
})();