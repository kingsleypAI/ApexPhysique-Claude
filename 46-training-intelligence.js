/* FORGE Training Intelligence — weekly review from existing workout and exercise logs.
   Read-only: this module never changes weights, reps, workout history or the schedule. */
(function(){
 'use strict';
 var WEIGHT_KEY='forge_weights_v1',REP_KEY='forge_exercise_reps_v1',DONE_KEY='apx_done_v1',MANUAL_KEY='forge_manual_sessions_v1';
 function read(key){try{var v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}}
 function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 function monday(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
 function hasDone(v){return !!(v&&typeof v==='object'&&Object.keys(v).some(function(k){return !!v[k];}));}
 function forgeBuildTrainingReview(data){
  data=data||{};var now=data.now instanceof Date?data.now:new Date(data.now||Date.now());
  var today=dateKey(now),start=dateKey(monday(now));
  var done=data.done||{},manual=data.manual||{};
  var dates=Array.from(new Set(Object.keys(done).concat(Object.keys(manual)))).filter(function(k){return k>=start&&k<=today&&(hasDone(done[k])||!!manual[k]);});
  var tips=(Array.isArray(data.exercises)?data.exercises:[]).map(function(ex){
   var logs=(Array.isArray(ex.logs)?ex.logs:[]).filter(function(x){return x&&Number(x.kg)>0&&x.date&&x.date<=today;}).slice().sort(function(a,b){return a.date===b.date?Number(a.ts||0)-Number(b.ts||0):a.date.localeCompare(b.date);});
   if(!logs.length)return null;
   var last=logs[logs.length-1],rep=(Array.isArray(ex.reps)?ex.reps:[]).filter(function(x){return x&&x.date===last.date&&Number.isInteger(Number(x.reps))&&Number(x.reps)>0;}).slice(-1)[0];
   var count=rep?Number(rep.reps):null,status='needs-data',message='Record your best-set reps next time; FORGE will then suggest a sensible next step.';
   if(rep){
    if(count>=8){status='hold-at-top';message='You reached 8 on your recorded best set. Keep this load until all working sets reach 8 with clean technique, then consider the smallest available increase.';}
    else if(count>=6){status='build-reps';message='Keep this weight next session and aim for one more clean rep, staying within the 6–8 target.';}
    else{status='build-range';message='Hold this weight for now and build your reps into the 6–8 range with controlled technique.';}
   }
   return {name:String(ex.name||'Exercise'),weight:Number(last.kg),date:last.date,reps:count,status:status,message:message,ts:Number(last.ts||0)};
  }).filter(Boolean).sort(function(a,b){return b.date.localeCompare(a.date)||b.ts-a.ts;}).slice(0,3);
  return {sessions:dates.length,tips:tips,weekStart:start,today:today};
 }
 function keyFor(name){return String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');}
 function escapeHTML(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function ensure(){
  var home=document.getElementById('tab-schedule');if(!home||document.getElementById('forgeTrainingReview'))return;
  var drawer=document.createElement('details');drawer.id='forgeTrainingReviewAccordion';drawer.className='forge-home-info-accordion';drawer.open=false;var summary=document.createElement('summary');summary.innerHTML='<span>TRAINING</span><small id="forgeTrainingReviewDrawerMeta">Weekly review</small>';drawer.appendChild(summary);var card=document.createElement('section');card.id='forgeTrainingReview';card.className='forge-training-review';
  card.innerHTML='<div class="forge-training-review-kicker">FORGE INTELLIGENCE / TRAINING</div><h3 class="forge-training-review-title">Your training this week</h3><div class="forge-training-review-summary"><strong id="forgeTrainingReviewSessions">0</strong><span>sessions logged this week</span></div><div id="forgeTrainingReviewList" class="forge-training-review-list"></div><p class="forge-training-review-note">Based on your saved lifts and best-set reps.</p>';
  drawer.appendChild(card);var anchor=document.getElementById('forgeIntelligence');
  if(anchor&&anchor.parentNode)anchor.insertAdjacentElement('afterend',drawer);else home.appendChild(drawer);
 }
 function render(){
  ensure();var card=document.getElementById('forgeTrainingReview');if(!card)return;
  var weights=read(WEIGHT_KEY),reps=read(REP_KEY),exercises=[];
  document.querySelectorAll('.wcard').forEach(function(c){
   if(!c.querySelector('.ex-weight-log'))return;
   var n=c.querySelector('.wname');if(!n)return;
   var name=n.textContent.trim(),key=keyFor(name);
   exercises.push({name:name,logs:weights[key]||[],reps:reps[key]||[]});
  });
  var review=forgeBuildTrainingReview({done:read(DONE_KEY),manual:read(MANUAL_KEY),exercises:exercises,now:new Date()});
  document.getElementById('forgeTrainingReviewSessions').textContent=String(review.sessions);var drawerMeta=document.getElementById('forgeTrainingReviewDrawerMeta');if(drawerMeta)drawerMeta.textContent=review.sessions+' sessions this week';
  var list=document.getElementById('forgeTrainingReviewList');
  if(!review.tips.length){list.innerHTML='<div class="forge-training-review-empty">Log a weighted lift and reps to see progression.</div>';return;}
  list.innerHTML=review.tips.map(function(t){var tip=t.status==='hold-at-top'?'Hold load · build clean 8s':t.status==='build-reps'?'Keep load · aim for +1 clean rep':t.status==='build-range'?'Hold load · build into 6–8 reps':'Log best-set reps next time';return '<div class="forge-training-review-item"><b>'+escapeHTML(t.name)+' · '+escapeHTML(t.weight)+'kg'+(t.reps===null?'':' × '+escapeHTML(t.reps))+'</b><p>'+tip+'</p></div>';}).join('');
 }
 window.forgeBuildTrainingReview=forgeBuildTrainingReview;window.renderForgeTrainingReview=render;
 function init(){
  render();
  window.addEventListener('storage',function(e){if(!e.key||[WEIGHT_KEY,REP_KEY,DONE_KEY,MANUAL_KEY].includes(e.key))render();});
  document.addEventListener('weightLogged',render);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)render();});
  ['logToday','logSessionForDate','logExerciseWeight'].forEach(function(name){var fn=window[name];if(typeof fn==='function'&&!fn.__forgeTrainingReviewWrapped){var wrapped=function(){var result=fn.apply(this,arguments);render();return result;};wrapped.__forgeTrainingReviewWrapped=true;window[name]=wrapped;}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();