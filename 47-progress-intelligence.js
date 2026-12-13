/* FORGE Progress Intelligence — evidence-led bodyweight trends and recent strength bests.
   Read-only analytics over existing local check-ins and exercise logs. */
(function(){
 'use strict';
 function number(v){var n=Number(v);return Number.isFinite(n)?n:null;}
 function dateValue(v){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(v||'')))return null;var p=v.split('-').map(Number);var d=new Date(p[0],p[1]-1,p[2],12);return Number.isFinite(d.getTime())?d:null;}
 function forgeBuildProgressInsights(data){
  data=data||{};var history=Array.isArray(data.history)?data.history:[],target=number(data.target);
  var rows=history.map(function(x){return x&&{date:String(x.date||''),weight:number(x.weight),bf:number(x.bf)};}).filter(function(x){return x&&dateValue(x.date)&&x.weight>0;});
  var byDate={};rows.forEach(function(x){byDate[x.date]=x;});
  rows=Object.keys(byDate).sort().map(function(k){return byDate[k];});
  var latest=rows.length?rows[rows.length-1]:null,previous=rows.length>1?rows[rows.length-2]:null;
  var delta=latest&&previous?latest.weight-previous.weight:null;
  var recent=rows.filter(function(x){return latest&&(dateValue(latest.date)-dateValue(x.date))/86400000<=28;});
  var span=recent.length>1?(dateValue(recent[recent.length-1].date)-dateValue(recent[0].date))/86400000:0;
  var weeklyRate=span>=7?(recent[recent.length-1].weight-recent[0].weight)/span*7:null;
  var plateau=recent.length>=3&&span>=21&&Math.abs(recent[recent.length-1].weight-recent[0].weight)<=0.3;
  var remaining=latest&&target&&target>0?Math.max(0,latest.weight-target):null;
  var weeks=weeklyRate!==null&&weeklyRate< -0.1&&remaining>0?remaining/Math.abs(weeklyRate):null;
  var bfRows=history.filter(function(x){return x&&number(x.bf)>0;}).slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date));});
  var bfDelta=bfRows.length>1?number(bfRows[bfRows.length-1].bf)-number(bfRows[bfRows.length-2].bf):null;
  return {latest:latest,previous:previous,delta:delta,weeklyRate:weeklyRate,plateau:plateau,remaining:remaining,weeks:weeks,bfDelta:bfDelta,checkins:rows.length,spanDays:span};
 }
 function read(key){try{var x=JSON.parse(localStorage.getItem(key)||'{}');return x&&typeof x==='object'?x:{};}catch(e){return {};}}
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function goal(){try{var p=typeof window.forgeGetNutritionProfile==='function'?window.forgeGetNutritionProfile():null;var n=p&&Number(p.goalWeight);return Number.isFinite(n)&&n>=35&&n<=300?n:85;}catch(e){return 85;}}
 function strengthBests(){
  var log=read('forge_weights_v1'),names={};
  document.querySelectorAll('.wcard .wname').forEach(function(el){var n=el.textContent.trim();if(n)names[n.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')]=n;});
  var today=new Date(),cut=new Date(today.getFullYear(),today.getMonth(),today.getDate()-13),out=[];
  Object.keys(names).forEach(function(k){var a=Array.isArray(log[k])?log[k].filter(function(x){return x&&number(x.kg)>0;}):[];if(a.length<2)return;a.sort(function(x,y){return Number(x.ts||0)-Number(y.ts||0);});var last=a[a.length-1],prior=a.slice(0,-1),best=Math.max.apply(null,prior.map(function(x){return Number(x.kg);}));var d=last.date?dateValue(last.date):null;if(d&&d>=cut&&Number(last.kg)>best)out.push({name:names[k],kg:Number(last.kg),previous:best});});
  return out.sort(function(a,b){return b.kg-b.previous-(a.kg-a.previous);}).slice(0,3);
 }
 function ensure(){
  var page=document.getElementById('tab-tracker'),stats=document.getElementById('forgeProgressStats');if(!page||!stats||document.getElementById('forgeProgressIntelligence'))return;
  var card=document.createElement('section');card.id='forgeProgressIntelligence';card.className='forge-progress-intelligence';
  card.innerHTML='<div class="forge-progress-intel-kicker">FORGE INTELLIGENCE / YOUR TREND</div><h2>What your progress is telling us</h2><div id="forgeProgressIntelBody"></div><div id="forgeProgressIntelStrength"></div><p>Trends are calculated only from your saved readings and logs. They are indicators, not guaranteed forecasts.</p>';
  stats.insertAdjacentElement('afterend',card);
 }
 function render(){
  ensure();var body=document.getElementById('forgeProgressIntelBody');if(!body)return;
  var data=forgeBuildProgressInsights({history:typeof getCheckinHistory==='function'?getCheckinHistory():[],target:goal()});
  if(!data.latest){body.innerHTML='<div class="forge-progress-intel-empty">Add a weight check-in to start seeing your progress trend.</div>';}
  else{
   var change=data.delta===null?'Not enough readings yet':(data.delta>0?'+':'')+data.delta.toFixed(1)+'kg since your previous check-in';
   var rate=data.weeklyRate===null?'Log readings across at least 7 days to calculate a weekly trend':(data.weeklyRate<0?Math.abs(data.weeklyRate).toFixed(2)+'kg lost per week on average':data.weeklyRate>0?data.weeklyRate.toFixed(2)+'kg gained per week on average':'Weight is unchanged across the recent window');
   var status=data.plateau?'Your readings have been broadly stable for at least three weeks. Check consistency and measurement conditions before changing your plan.':data.weeklyRate!==null&&data.weeklyRate<0?'Your recorded trend is moving down. Keep prioritising consistent meals, protein and recovery.':data.weeklyRate!==null&&data.weeklyRate>0?'Your recent readings are trending up. Check the longer-term pattern before making any changes.':'More consistent check-ins will make this trend more useful.';
   var eta=data.weeks!==null?'At this recent rate, the remaining '+data.remaining.toFixed(1)+'kg would take roughly '+Math.ceil(data.weeks)+' weeks. This is a simple trend calculation, not a promised date.':'';
   body.innerHTML='<div class="forge-progress-intel-metrics"><div><span>LAST CHECK-IN</span><strong>'+esc(data.latest.weight.toFixed(1))+'kg</strong></div><div><span>CHANGE</span><strong>'+esc(change)+'</strong></div><div><span>AVERAGE PACE</span><strong>'+esc(data.weeklyRate===null?'—':(data.weeklyRate<0?'−':'+')+Math.abs(data.weeklyRate).toFixed(2)+'kg/wk')+'</strong></div></div><div class="forge-progress-intel-copy">'+esc(status)+(eta?'<br>'+esc(eta):'')+'</div><div class="forge-progress-intel-sub">'+esc(rate)+(data.bfDelta===null?'':' · Body-fat reading '+(data.bfDelta>0?'+':'')+data.bfDelta.toFixed(1)+' percentage points since previous reading')+'</div>';
  }
  var bests=strengthBests(),strength=document.getElementById('forgeProgressIntelStrength');
  strength.innerHTML='<div class="forge-progress-intel-strength-title">RECENT STRENGTH BESTS</div>'+(bests.length?bests.map(function(x){return '<div class="forge-progress-intel-best"><span>'+esc(x.name)+'</span><strong>'+esc(x.kg)+'kg <small>(+'+esc((x.kg-x.previous).toFixed(1))+'kg)</small></strong></div>';}).join(''):'<div class="forge-progress-intel-empty">No new exercise bests in the last 14 days. Keep logging your weights to build a reliable comparison.</div>');
 }
 window.forgeBuildProgressInsights=forgeBuildProgressInsights;window.renderForgeProgressIntelligence=render;
 function init(){render();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 document.addEventListener('weightLogged',render);
 window.addEventListener('storage',function(e){if(!e.key||['apx_checkin_v1','forge_weights_v1'].includes(e.key))render();});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)render();});
})();
