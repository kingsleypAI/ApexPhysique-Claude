/* FORGE unified weekly review — a compact read-only roll-up of training, food, recovery and weigh-ins. */
(function(){
 'use strict';
 var DAY=86400000;
 function read(key,fallback){try{var x=JSON.parse(localStorage.getItem(key)||'null');return x==null?fallback:x;}catch(e){return fallback;}}
 function key(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||'')))return false;var d=new Date(s+'T12:00:00');return Number.isFinite(d.getTime())&&key(d)===s;}
 function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function hasWorkout(v){return !!(v&&typeof v==='object'&&Object.keys(v).some(function(k){return !!v[k];}));}
 function build(data){
  data=data||{};var now=data.now instanceof Date?data.now:new Date(data.now||Date.now()),end=key(now),startDate=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6,12),start=key(startDate);
  var done=data.done||{},manual=data.manual||{};
  var sessions=Array.from(new Set(Object.keys(done).concat(Object.keys(manual)))).filter(function(d){return validDate(d)&&d>=start&&d<=end&&(hasWorkout(done[d])||!!manual[d]);}).sort();
  var food=data.food||{},foodDays=Object.keys(food).filter(function(d){return validDate(d)&&d>=start&&d<=end&&Array.isArray(food[d])&&food[d].length>0;});
  var totals=foodDays.reduce(function(t,d){food[d].forEach(function(x){t.kcal+=Number(x.kcal)||0;t.protein+=Number(x.protein)||0;});return t;},{kcal:0,protein:0});
  var recovery=(Array.isArray(data.recovery)?data.recovery:[]).filter(function(x){return x&&validDate(x.date)&&x.date>=start&&x.date<=end&&Number.isFinite(Number(x.sleepHours))&&Number.isFinite(Number(x.energy))&&Number.isFinite(Number(x.soreness));});
  var sleep=recovery.length?recovery.reduce(function(t,x){return t+Number(x.sleepHours);},0)/recovery.length:null;
  var history=(Array.isArray(data.checkins)?data.checkins:[]).filter(function(x){return x&&validDate(x.date)&&x.date>=start&&x.date<=end&&Number(x.weight)>0;}).sort(function(a,b){return a.date.localeCompare(b.date);});
  var weightChange=history.length>1?Number(history[history.length-1].weight)-Number(history[0].weight):null;
  return {start:start,end:end,sessions:sessions.length,foodDays:foodDays.length,avgKcal:foodDays.length?totals.kcal/foodDays.length:null,avgProtein:foodDays.length?totals.protein/foodDays.length:null,recoveryDays:recovery.length,avgSleep:sleep,weightReadings:history.length,weightChange:weightChange};
 }
 function getData(){
  var checkins=typeof window.getCheckinHistory==='function'?window.getCheckinHistory():[];
  return {done:read('apx_done_v1',{}),manual:read('forge_manual_sessions_v1',{}),food:read('apx_calories_v1',{}),recovery:read('forge_recovery_checkins_v1',[]),checkins:checkins};
 }
 function metric(label,value,sub){return '<div class="forge-week-review-metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong><small>'+esc(sub)+'</small></div>';}
 function render(){
  var host=document.getElementById('forgeIntelligence');if(!host)return;
  var wrap=document.getElementById('forgeUnifiedWeeklyReview');
  if(!wrap){
   wrap=document.createElement('div');wrap.id='forgeUnifiedWeeklyReview';wrap.className='forge-week-review';
   wrap.innerHTML='<button type="button" class="forge-week-review-toggle" id="forgeWeekReviewToggle" aria-expanded="false" aria-controls="forgeWeekReviewBody"><span><small>FORGE INTELLIGENCE / ALL-ROUND VIEW</small><strong>Your weekly review</strong></span><span class="forge-week-review-chevron" aria-hidden="true">＋</span></button><div id="forgeWeekReviewBody" class="forge-week-review-body" hidden><div class="forge-week-review-grid" id="forgeWeekReviewMetrics"></div><p class="forge-week-review-note" id="forgeWeekReviewNote"></p><p class="forge-week-review-foot">Based only on entries saved on this device during the last seven calendar days. Missing days are not treated as zero. This review does not change your plan or targets.</p></div>';
   var foot=host.querySelector('.forge-intelligence-foot');if(foot)foot.insertAdjacentElement('beforebegin',wrap);else host.appendChild(wrap);
   var toggle=wrap.querySelector('#forgeWeekReviewToggle');toggle.addEventListener('click',function(){var body=wrap.querySelector('#forgeWeekReviewBody'),open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));body.hidden=open;toggle.querySelector('.forge-week-review-chevron').textContent=open?'＋':'−';});
  }
  var x=build(Object.assign(getData(),{now:new Date()})),metrics=[];
  metrics.push(metric('TRAINING',x.sessions,'sessions logged'));
  metrics.push(metric('FOOD LOGGING',x.foodDays+'/7','days with entries'));
  metrics.push(metric('RECOVERY',x.recoveryDays+'/7','check-ins saved'));
  metrics.push(metric('WEIGH-INS',x.weightReadings,'valid readings'));
  if(x.foodDays)metrics.push(metric('AVG LOGGED CALORIES',Math.round(x.avgKcal),'per logged day'));
  if(x.foodDays)metrics.push(metric('AVG LOGGED PROTEIN',Math.round(x.avgProtein)+'g','per logged day'));
  if(x.recoveryDays)metrics.push(metric('AVG SLEEP',x.avgSleep.toFixed(1)+'h','per check-in'));
  if(x.weightChange!==null)metrics.push(metric('WEIGHT CHANGE',(x.weightChange>0?'+':'')+x.weightChange.toFixed(1)+'kg','between first and latest reading'));
  document.getElementById('forgeWeekReviewMetrics').innerHTML=metrics.join('');
  var notes=[];
  if(!x.sessions)notes.push('No training sessions are recorded in this seven-day window.');
  if(!x.foodDays)notes.push('Food logging is missing for this week, so there is no reliable intake average yet.');
  if(!x.recoveryDays)notes.push('No recovery check-ins are saved for this week.');
  if(x.sessions&&x.foodDays&&x.recoveryDays)notes.push('You have entries across training, nutrition and recovery. Keep logging consistently so future reviews can compare patterns over time.');
  if(x.weightReadings<2)notes.push('One or no weigh-ins means there is not enough data to describe a weekly weight change.');
  document.getElementById('forgeWeekReviewNote').textContent=notes.join(' ');
 }
 function init(){
  render();
  window.addEventListener('storage',function(e){if(!e.key||['apx_done_v1','forge_manual_sessions_v1','apx_calories_v1','forge_recovery_checkins_v1','apx_checkin_v1'].includes(e.key))render();});
  ['weightLogged','forgeRecoveryLogged'].forEach(function(n){document.addEventListener(n,render);});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)render();});
  ['logToday','logSessionForDate','calAddEntry','logExerciseWeight'].forEach(function(n){var fn=window[n];if(typeof fn==='function'&&!fn.__forgeWeeklyReviewWrapped){var wrapped=function(){var r=fn.apply(this,arguments);render();return r;};wrapped.__forgeWeeklyReviewWrapped=true;window[n]=wrapped;}});
 }
 window.forgeBuildUnifiedWeeklyReview=build;window.renderForgeUnifiedWeeklyReview=render;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();