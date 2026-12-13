/* FORGE Progress dashboard — reads existing check-ins, workout logs and exercise PRs. */
(function(){
 'use strict';
 function goalTarget(){var p=typeof window.forgeGetNutritionProfile==='function'?window.forgeGetNutritionProfile():null;var n=p&&Number(p.goalWeight);return Number.isFinite(n)&&n>=35&&n<=300?n:85;}
 function safe(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function localDate(date){var p=String(date||'').split('-').map(Number);return p.length===3?new Date(p[0],p[1]-1,p[2],12):null;}
 function fmtDate(date){var d=localDate(date);return d&&Number.isFinite(d.getTime())?d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):safe(date);}
 function num(v){var n=Number(v);return Number.isFinite(n)?n:null;}
 function getHistory(){return typeof getCheckinHistory==='function'?getCheckinHistory():[];}
 function getActivity(){
  var done=typeof getAllDoneData==='function'?getAllDoneData():{};
  var manual={};try{manual=JSON.parse(localStorage.getItem('forge_manual_sessions_v1')||'{}')||{};}catch(e){}
  var dates=Array.from(new Set(Object.keys(done||{}).concat(Object.keys(manual||{}))));
  return dates.filter(function(date){var d=done[date];return !!(d&&Object.values(d).some(Boolean))||!!manual[date];}).sort();
 }
 function chart(history){
  var entries=history.slice().reverse().filter(function(x){return num(x.weight)>0;});
  if(entries.length<2)return '<div class="forge-progress-empty">Log at least two weight check-ins to build your trend.</div>';
  var vals=entries.map(function(x){return num(x.weight);}),min=Math.min.apply(null,vals),max=Math.max.apply(null,vals),range=max-min||1;
  var W=640,H=190,p=24;
  var points=vals.map(function(v,i){return {x:p+(i/(vals.length-1))*(W-p*2),y:H-p-((v-min)/range)*(H-p*2),v:v};});
  var path=points.map(function(pt,i){return (i?'L':'M')+pt.x.toFixed(1)+' '+pt.y.toFixed(1);}).join(' ');
  var circles=points.map(function(pt,i){return '<circle cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="'+(i===points.length-1?5:3)+'" fill="#d7dde2"/>';}).join('');
  var grid=[0,1,2,3].map(function(i){var y=p+i*(H-p*2)/3;var v=max-i*(max-min)/3;return '<line x1="'+p+'" y1="'+y.toFixed(1)+'" x2="'+(W-p)+'" y2="'+y.toFixed(1)+'" stroke="#303941" stroke-width="1"/><text x="4" y="'+(y+4).toFixed(1)+'" fill="#8e9aa3" font-size="11">'+v.toFixed(1)+'</text>';}).join('');
  return '<svg class="forge-progress-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Weight trend from '+safe(fmtDate(entries[0].date))+' to '+safe(fmtDate(entries[entries.length-1].date))+'">'+grid+'<path d="'+path+'" fill="none" stroke="#d7dde2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+circles+'</svg><div class="forge-progress-chart-range"><span>'+safe(fmtDate(entries[0].date))+'</span><span>'+safe(fmtDate(entries[entries.length-1].date))+'</span></div>';
 }
 function ensure(){
  if(document.getElementById('tab-tracker'))return document.getElementById('tab-tracker');
  var nutrition=document.getElementById('tab-nutrition');if(!nutrition)return null;
  var page=document.createElement('section');page.id='tab-tracker';page.className='section forge-progress-page';
  page.innerHTML='<div class="forge-progress-header"><div class="forge-progress-kicker">FORGE / YOUR DATA</div><h1 class="sec-title">PROGRESS</h1><p>Real check-ins, training history and strength records. Nothing estimated or filled in for you.</p></div>'+
   '<div id="forgeProgressStats" class="forge-progress-stat-grid"></div>'+
   '<section class="forge-progress-panel"><div class="forge-progress-panel-head"><div><div class="forge-progress-kicker">BODYWEIGHT</div><h2>Weight trend</h2></div><span class="forge-progress-muted">Saved check-ins</span></div><div id="forgeProgressWeightChart"></div></section>'+
   '<div id="forgeProgressBodyStats" class="forge-progress-stat-grid forge-progress-stat-grid-3"></div>'+
   '<section class="forge-progress-panel"><div class="forge-progress-panel-head"><div><div class="forge-progress-kicker">STRENGTH</div><h2>Personal records</h2></div><span class="forge-progress-muted">From workout logs</span></div><div id="forgeProgressPRs" class="forge-progress-pr-grid"></div></section>'+
   '<section class="forge-progress-panel"><div class="forge-progress-panel-head"><div><div class="forge-progress-kicker">CHECK-INS</div><h2>Recent history</h2></div><button type="button" class="forge-progress-action" id="forgeProgressCheckin">LOG CHECK-IN ›</button></div><div id="forgeProgressHistory"></div></section>'+
   '<div class="forge-progress-footnote">Progress reflects data saved on this device. Weight and body-fat trends use your check-ins; training totals use completed workout logs and manual calendar entries.</div>';
  nutrition.parentNode.insertBefore(page,nutrition);
  page.addEventListener('click',function(e){if(e.target.closest('#forgeProgressCheckin')){if(typeof navTo==='function')navTo('schedule','Home');setTimeout(function(){var el=document.getElementById('checkinBanner');if(el){el.scrollIntoView({behavior:'smooth',block:'center'});var input=el.querySelector('input');if(input)input.focus();}},120);}});
  return page;
 }
 function render(){
  var page=ensure();if(!page)return;
  var history=getHistory(),latest=history[0]||null,valid=history.filter(function(x){return num(x.weight)>0;}),first=valid.length?valid[valid.length-1]:null;
  var weight=latest?num(latest.weight):null,bf=latest?num(latest.bf):null,change=weight!==null&&first&&num(first.weight)!==null?weight-num(first.weight):null;
  var target=goalTarget(),toGoal=weight===null?null:Math.max(0,weight-target);
  var sessions=getActivity(),now=new Date(),monday=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
  var weekCount=sessions.filter(function(date){var d=localDate(date);return d&&d>=monday&&d<=now;}).length;
  var stats=[
   {label:'CURRENT WEIGHT',value:weight===null?'—':weight.toFixed(1)+'kg',note:latest?fmtDate(latest.date):'No check-in yet'},
   {label:'TO '+target+'KG GOAL',value:toGoal===null?'—':toGoal.toFixed(1)+'kg',note:toGoal===0?'Goal reached':'Remaining'},
   {label:'TOTAL SESSIONS',value:String(sessions.length),note:weekCount+' this week'},
   {label:'CHECK-INS',value:String(history.length),note:'Saved readings'}
  ];
  document.getElementById('forgeProgressStats').innerHTML=stats.map(function(x){return '<div class="forge-progress-stat"><span>'+x.label+'</span><strong>'+safe(x.value)+'</strong><small>'+safe(x.note)+'</small></div>';}).join('');
  document.getElementById('forgeProgressWeightChart').innerHTML=chart(history);
  var lean=weight!==null&&bf!==null?weight*(1-bf/100):null,fat=weight!==null&&bf!==null?weight*bf/100:null;
  var body=[{label:'BODY FAT',value:bf===null?'—':bf.toFixed(1)+'%'},{label:'LEAN MASS',value:lean===null?'—':lean.toFixed(1)+'kg'},{label:'FAT MASS',value:fat===null?'—':fat.toFixed(1)+'kg'}];
  document.getElementById('forgeProgressBodyStats').innerHTML=body.map(function(x){return '<div class="forge-progress-stat"><span>'+x.label+'</span><strong>'+x.value+'</strong><small>Latest check-in</small></div>';}).join('');
  var prs=typeof getAllExercisePRs==='function'?getAllExercisePRs():[];
  document.getElementById('forgeProgressPRs').innerHTML=prs.length?prs.slice(0,8).map(function(x){return '<div class="forge-progress-pr"><span>'+safe(x.name)+'</span><strong>'+safe(x.pr)+'<small>kg</small></strong><small>'+safe(x.count)+' logs</small></div>';}).join(''):'<div class="forge-progress-empty">No weighted exercise records yet. Log an exercise in Workouts and your records will appear here.</div>';
  document.getElementById('forgeProgressHistory').innerHTML=history.length?history.slice(0,8).map(function(x){var w=num(x.weight),b=num(x.bf);return '<div class="forge-progress-history-row"><span>'+safe(fmtDate(x.date))+'</span><strong>'+(w===null?'—':w.toFixed(1)+'kg')+'</strong><span>'+(b===null?'—':b.toFixed(1)+'% BF')+'</span></div>';}).join(''):'<div class="forge-progress-empty">No check-ins saved yet. Use Log check-in to record your first reading.</div>';
 }
 function init(){if(!ensure())return;render();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.renderForgeProgressDashboard=render;
 document.addEventListener('weightLogged',render);
 window.addEventListener('storage',function(e){if(['apx_checkin_v1','apx_done_v1','forge_manual_sessions_v1','forge_weights_v1'].includes(e.key))render();});
})();
