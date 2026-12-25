/* FORGE Recovery Intelligence — optional daily self-check, connected to logged training and nutrition context.
   Local-only, advisory and read-only with respect to workout plans and food logs. */
(function(){
 'use strict';
 var KEY='forge_recovery_checkins_v1';
 function dateKey(d){return typeof window.forgeLocalDateKey==='function'?window.forgeLocalDateKey(d):d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 function safeRead(){try{var v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}}
 function validEntry(x){return !!(x&&/^\d{4}-\d{2}-\d{2}$/.test(String(x.date||''))&&Number.isFinite(Number(x.sleepHours))&&Number(x.sleepHours)>=0&&Number(x.sleepHours)<=16&&Number.isInteger(Number(x.energy))&&Number(x.energy)>=1&&Number(x.energy)<=5&&Number.isInteger(Number(x.soreness))&&Number(x.soreness)>=1&&Number(x.soreness)<=5);}
 function forgeBuildRecoveryInsight(data){
  data=data||{};var c=data.checkin&&validEntry(data.checkin)?data.checkin:null;
  var sessions=Math.max(0,Number(data.sessions7d)||0),foodDays=Math.max(0,Number(data.foodDays7d)||0),rest=!!data.todayRest;
  var status='no-checkin',message='Add a quick check-in to see how sleep, energy and soreness line up with your planned training.';
  if(c){
   var sleep=Number(c.sleepHours),energy=Number(c.energy),soreness=Number(c.soreness);
   if(rest){status='planned-rest';message='Today is your planned rest day. Keep movement comfortable and give recovery priority.';}
   else if(sleep<6||energy<=2||soreness>=5){status='ease-off';message='Your recovery signals look low today. Consider reducing load or volume, extend your warm-up and avoid forcing a max-effort session.';}
   else if(sleep<7||energy===3||soreness>=3){status='flexible';message='Your recovery signals are mixed. Keep the plan flexible, warm up thoroughly and adjust if performance or technique feels off.';}
   else{status='steady';message='Your check-in looks steady. Follow your planned session, keep technique first and continue monitoring how you feel.';}
  }
  return {status:status,message:message,sessions7d:sessions,foodDays7d:foodDays,hasCheckin:!!c,checkin:c};
 }
 function getSessions(){
  var done={},manual={};try{done=JSON.parse(localStorage.getItem('apx_done_v1')||'{}')||{};}catch(e){}try{manual=JSON.parse(localStorage.getItem('forge_manual_sessions_v1')||'{}')||{};}catch(e){}
  var now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6,12),end=dateKey(now);
  return Array.from(new Set(Object.keys(done).concat(Object.keys(manual)))).filter(function(k){var d=new Date(k+'T12:00:00');var v=done[k];return k<=end&&d>=start&&((v&&typeof v==='object'&&Object.keys(v).some(function(key){return !!v[key];}))||!!manual[k]);}).length;
 }
 function getFoodDays(){
  var food={};try{food=JSON.parse(localStorage.getItem('apx_calories_v1')||'{}')||{};}catch(e){}
  var now=new Date(),start=dateKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-6,12)),end=dateKey(now);
  return Object.keys(food).filter(function(k){return k>=start&&k<=end&&Array.isArray(food[k])&&food[k].length>0;}).length;
 }
 function todayEntry(){var today=dateKey(new Date());return safeRead().filter(validEntry).find(function(x){return x.date===today;})||null;}
 function todayRest(){var e=typeof window.getWorkoutScheduleEntry==='function'?window.getWorkoutScheduleEntry(new Date()):null;return !!(e&&e.type==='rest');}
 function ensure(){
  var home=document.getElementById('tab-schedule');if(!home||document.getElementById('forgeRecoveryIntelligence'))return;
  var drawer=document.createElement('details');drawer.id='forgeRecoveryIntelligenceAccordion';drawer.className='forge-home-info-accordion';drawer.open=false;var summary=document.createElement('summary');summary.innerHTML='<span>RECOVERY</span><small>Sleep · energy · soreness</small>';drawer.appendChild(summary);var card=document.createElement('section');card.id='forgeRecoveryIntelligence';card.className='forge-recovery-card';
  card.innerHTML='<div class="forge-recovery-entry"><div class="forge-recovery-fields"><label>Sleep (h)<input id="forgeRecoverySleep" type="number" min="0" max="16" step="0.5" inputmode="decimal" placeholder="7.5"></label><label>Energy<select id="forgeRecoveryEnergy"><option value="">—</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select></label><label>Soreness<select id="forgeRecoverySoreness"><option value="">—</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select></label></div><button type="button" id="forgeRecoverySave">SAVE</button></div><div id="forgeRecoveryResult" class="forge-recovery-result" aria-live="polite"></div><div id="forgeRecoveryContext" class="forge-recovery-context"></div>';
  drawer.appendChild(card);var anchor=document.getElementById('forgeTrainingReviewAccordion')||document.getElementById('forgeIntelligence')||home.querySelector('#homeMiniCal');
  if(anchor&&anchor.parentNode)anchor.insertAdjacentElement('afterend',drawer);else home.appendChild(drawer);
  card.querySelector('#forgeRecoverySave').addEventListener('click',save);
 }
 function save(){
  var sleep=document.getElementById('forgeRecoverySleep'),energy=document.getElementById('forgeRecoveryEnergy'),soreness=document.getElementById('forgeRecoverySoreness');
  var s=Number(sleep.value),e=Number(energy.value),m=Number(soreness.value);
  if(sleep.value.trim()===''||!Number.isFinite(s)||s<0||s>16||!energy.value||!soreness.value){var out=document.getElementById('forgeRecoveryResult');if(out)out.textContent='Enter sleep hours, energy and soreness to save your check-in.';return;}
  var today=dateKey(new Date()),history=safeRead().filter(function(x){return x&&x.date!==today;});
  history.push({date:today,sleepHours:Math.round(s*2)/2,energy:e,soreness:m,ts:Date.now()});history.sort(function(a,b){return b.date.localeCompare(a.date);});
  try{localStorage.setItem(KEY,JSON.stringify(history.filter(validEntry).slice(0,30)));document.dispatchEvent(new CustomEvent('forgeRecoveryLogged'));render();}
  catch(err){var out=document.getElementById('forgeRecoveryResult');if(out)out.textContent='Could not save this check-in on this device.';}
 }
 function render(){
  ensure();var card=document.getElementById('forgeRecoveryIntelligence');if(!card)return;
  var entry=todayEntry(),insight=forgeBuildRecoveryInsight({checkin:entry,sessions7d:getSessions(),foodDays7d:getFoodDays(),todayRest:todayRest()});
  var sleep=document.getElementById('forgeRecoverySleep'),energy=document.getElementById('forgeRecoveryEnergy'),soreness=document.getElementById('forgeRecoverySoreness');
  if(entry){if(sleep&&document.activeElement!==sleep)sleep.value=entry.sleepHours;if(energy&&document.activeElement!==energy)energy.value=entry.energy;if(soreness&&document.activeElement!==soreness)soreness.value=entry.soreness;}
  var result=document.getElementById('forgeRecoveryResult');if(result)result.textContent=insight.status==='no-checkin'?'Add today’s check-in':insight.status==='planned-rest'?'Rest day · keep movement easy':insight.status==='ease-off'?'Recovery low · reduce effort':insight.status==='flexible'?'Mixed signals · train flexibly':'Recovery steady · follow the plan';
  var context=document.getElementById('forgeRecoveryContext');if(context)context.textContent=insight.sessions7d+' sessions · '+insight.foodDays7d+' food-log days'+(entry?' · Saved today':'');
  var button=document.getElementById('forgeRecoverySave');if(button)button.textContent=entry?'UPDATE TODAY’S CHECK-IN':'SAVE CHECK-IN';
 }
 window.forgeBuildRecoveryInsight=forgeBuildRecoveryInsight;window.renderForgeRecoveryIntelligence=render;
 function init(){
  render();window.addEventListener('storage',function(e){if(!e.key||[KEY,'apx_done_v1','forge_manual_sessions_v1','apx_calories_v1'].includes(e.key))render();});
  document.addEventListener('forgeRecoveryLogged',render);document.addEventListener('visibilitychange',function(){if(!document.hidden)render();});
  ['logToday','logSessionForDate','calAddEntry'].forEach(function(name){var fn=window[name];if(typeof fn==='function'&&!fn.__forgeRecoveryWrapped){var wrapped=function(){var result=fn.apply(this,arguments);render();return result;};wrapped.__forgeRecoveryWrapped=true;window[name]=wrapped;}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
