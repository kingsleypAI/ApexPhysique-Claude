/* FORGE nutrition adherence: meal-plan shortcuts, daily targets and weekly consistency. */
(function(){
 'use strict';
 var KEY='forge_nutrition_meals_v1',CAL='apx_calories_v1';
 var TARGET={min:1700,max:1900,protein:150,proteinFloor:145,carbs:135,fat:60,mid:1800};
 var MEALS=[
  {id:'paprikaChicken',name:'Dinner · smoky paprika chicken rice bowl',kcal:650,protein:48,carbs:75,fats:12,detail:'150g chicken breast · 75g dry rice · 150g mixed vegetables · 5g oil'},
  {id:'chickenPasta',name:'Dinner · chicken tomato pasta',kcal:580,protein:48,carbs:72,fats:10,detail:'150g chicken breast · 75g dry pasta · 150g passata · onion and garlic'},
  {id:'chickenLegTray',name:'Dinner · chicken-leg potato traybake',kcal:600,protein:34,carbs:58,fats:20,detail:'220g bone-in chicken legs · 300g potatoes · 150g carrots · 5g oil'},
  {id:'chickenLentilCurry',name:'Dinner · chicken and red-lentil curry',kcal:620,protein:47,carbs:78,fats:12,detail:'120g chicken · 50g dry red lentils · 60g dry rice · passata'},
  {id:'chickenEggRice',name:'Dinner · chicken and egg fried rice',kcal:580,protein:45,carbs:66,fats:14,detail:'120g chicken · 60g dry rice · 1 egg · 150g mixed vegetables'},
  {id:'chickenLentilChilli',name:'Dinner · chicken-lentil chilli rice bowl',kcal:640,protein:48,carbs:82,fats:11,detail:'120g chicken · 50g dry lentils · 60g dry rice · passata and paprika'},
  {id:'roastChickenLegs',name:'Dinner · roast chicken, potatoes and peas',kcal:620,protein:35,carbs:60,fats:20,detail:'220g bone-in chicken legs · 250g potatoes · 100g peas'}
 ];
 function read(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){return {};}}
 function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
 function day(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 function cal(){return read(CAL);}
 function entries(){return cal()[day()]||[];}
 function activeTargets(){var p=typeof window.forgeGetNutritionTargets==='function'?window.forgeGetNutritionTargets():null;return p?{min:p.calories-100,max:p.calories+100,protein:p.protein,proteinFloor:Math.round(p.protein*145/150),carbs:p.carbs,fat:p.fat,mid:p.calories}:TARGET;}
 function totals(list){return list.reduce(function(t,e){t.kcal+=Number(e.kcal)||0;t.protein+=Number(e.protein)||0;t.carbs+=Number(e.carbs!=null?e.carbs:e.carb)||0;t.fat+=Number(e.fats!=null?e.fats:e.fat)||0;return t;},{kcal:0,protein:0,carbs:0,fat:0});}
 // Shared read-only selectors: Home, Nutrition and the calorie logger use the same targets and food-log totals.
 window.forgeGetUnifiedNutritionTargets=function(){var t=activeTargets();return {min:t.min,max:t.max,calories:t.mid,mid:t.mid,protein:t.protein,proteinFloor:t.proteinFloor||t.protein,carbs:t.carbs,fat:t.fat};};
 window.forgeGetNutritionTotals=totals;
 window.forgeGetNutritionDayTotals=function(dateKey){return totals(cal()[dateKey||day()]||[]);};
 function ensureHomeSnapshot(){
  var anchor=document.getElementById('homeMiniCal');
  if(!anchor||document.getElementById('forgeHomeNutritionSnapshot'))return;
  var card=document.createElement('section');
  card.id='forgeHomeNutritionSnapshot';
  card.style.cssText='background:var(--surface);border:1px solid var(--border2);border-radius:12px;padding:13px 14px;margin:0 0 14px;';
  card.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:11px"><div><div style="font-size:9px;font-weight:800;letter-spacing:.1em;color:var(--accent-text)">TODAY\'S FUEL</div><div style="font-size:14px;font-weight:800;color:var(--white)">Nutrition at a glance</div></div><div id="forgeHomeMealCount" style="font-size:10px;font-weight:800;color:var(--accent-text);white-space:nowrap">0 / 1 dinner</div></div>'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:9px;padding:10px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Calories</div><div id="forgeHomeKcal" style="font-size:21px;font-weight:800;color:var(--white)">0</div><div style="font-size:9px;color:var(--grey)"><span id="forgeHomeKcalTarget">of target</span></div><div style="height:4px;background:var(--border);border-radius:4px;margin-top:7px;overflow:hidden"><div id="forgeHomeKcalBar" role="progressbar" aria-label="Calories toward your upper target" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" style="height:100%;width:0;background:var(--accent)"></div></div></div>'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:9px;padding:10px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Protein</div><div id="forgeHomeProtein" style="font-size:21px;font-weight:800;color:var(--white)">0g</div><div style="font-size:9px;color:var(--grey)"><span id="forgeHomeProteinTarget">of target</span></div><div style="height:4px;background:var(--border);border-radius:4px;margin-top:7px;overflow:hidden"><div id="forgeHomeProteinBar" role="progressbar" aria-label="Protein toward your daily target" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" style="height:100%;width:0;background:var(--accent)"></div></div></div></div>'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:9px;padding:10px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Carbs</div><div id="forgeHomeCarbs" style="font-size:21px;font-weight:800;color:var(--white)">0g</div><div style="font-size:9px;color:var(--grey)"><span id="forgeHomeCarbsTarget">of target</span></div><div style="height:4px;background:var(--border);border-radius:4px;margin-top:7px;overflow:hidden"><div id="forgeHomeCarbsBar" style="height:100%;width:0;background:var(--accent)"></div></div></div>'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:9px;padding:10px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Fat</div><div id="forgeHomeFat" style="font-size:21px;font-weight:800;color:var(--white)">0g</div><div style="font-size:9px;color:var(--grey)"><span id="forgeHomeFatTarget">of target</span></div><div style="height:4px;background:var(--border);border-radius:4px;margin-top:7px;overflow:hidden"><div id="forgeHomeFatBar" style="height:100%;width:0;background:var(--accent)"></div></div></div></div>'+
   '<div id="forgeHomeNutritionStatus" aria-live="polite" style="font-size:10px;color:var(--mid);line-height:1.5;margin-top:9px">Log food to see today\'s progress.</div>';
  anchor.insertAdjacentElement('afterend',card);
 }
 function renderHomeSnapshot(t,done){
  var target=activeTargets();
  var card=document.getElementById('forgeHomeNutritionSnapshot');if(!card)return;
  var kcal=document.getElementById('forgeHomeKcal'),protein=document.getElementById('forgeHomeProtein');
  if(!kcal||!protein)return;
  kcal.textContent=Math.round(t.kcal).toLocaleString();protein.textContent=Math.round(t.protein)+'g';
  var hk=document.getElementById('forgeHomeKcalTarget'),hp=document.getElementById('forgeHomeProteinTarget'),hc=document.getElementById('forgeHomeCarbsTarget'),hf=document.getElementById('forgeHomeFatTarget');
  if(hk)hk.textContent='of '+target.min.toLocaleString()+'–'+target.max.toLocaleString()+' kcal';if(hp)hp.textContent='Aim '+target.protein+'g · minimum '+target.proteinFloor+'g';
  document.getElementById('forgeHomeCarbs').textContent=Math.round(t.carbs)+'g';document.getElementById('forgeHomeFat').textContent=Math.round(t.fat)+'g';
  if(hc)hc.textContent='of '+target.carbs+'g target';if(hf)hf.textContent='of '+target.fat+'g target';
  [['forgeHomeKcalBar',t.kcal,target.max],['forgeHomeProteinBar',t.protein,target.protein],['forgeHomeCarbsBar',t.carbs,target.carbs],['forgeHomeFatBar',t.fat,target.fat]].forEach(function(x){var el=document.getElementById(x[0]);if(el)el.style.width=Math.min(100,x[1]/Math.max(1,x[2])*100)+'%';});
  var kcalBar=document.getElementById('forgeHomeKcalBar'),proteinBar=document.getElementById('forgeHomeProteinBar');if(kcalBar)kcalBar.setAttribute('aria-valuemax',target.max);if(proteinBar)proteinBar.setAttribute('aria-valuemax',target.protein);
  var count=MEALS.filter(function(m){return !!done[m.id];}).length;
  document.getElementById('forgeHomeMealCount').textContent=count+' / 1 dinner';
  var msg=t.kcal<target.min?Math.round(target.min-t.kcal)+' kcal to reach your range':t.kcal>target.max?Math.round(t.kcal-target.max)+' kcal above your range':'Inside your calorie range';
  msg+=' · '+(t.protein>=target.protein?'Protein aim reached':t.protein>=target.proteinFloor?'Practical protein minimum reached':Math.round(target.proteinFloor-t.protein)+'g to practical minimum');
  document.getElementById('forgeHomeNutritionStatus').textContent=count+' of 2 dinner options added · '+msg;
 }
 function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function ensure(){
  var host=document.getElementById('tab-nutrition');if(!host||document.getElementById('forgeNutritionTracker'))return;
  var box=document.createElement('section');box.id='forgeNutritionTracker';box.style.cssText='background:var(--surface);border:1px solid var(--border2);border-radius:14px;padding:14px;margin:0 0 16px;';
  box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px"><div><div style="font-size:10px;color:var(--accent-text);font-weight:800;letter-spacing:.1em">DAILY ADHERENCE</div><div style="font-size:18px;font-weight:800;color:var(--white)">Nutrition tracker</div></div><div id="forgeNutritionDate" style="font-size:10px;color:var(--grey)"></div></div>'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:11px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Calories logged</div><div id="forgeNutKcal" style="font-size:23px;font-weight:800;color:var(--white)">0</div><div style="font-size:10px;color:var(--grey)"><span id="forgeNutKcalTarget">Target —</span></div><div style="height:5px;background:var(--border);border-radius:4px;margin-top:8px;overflow:hidden"><div id="forgeNutKcalBar" style="height:100%;width:0;background:var(--accent)"></div></div></div>'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:11px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Protein logged</div><div id="forgeNutProtein" style="font-size:23px;font-weight:800;color:var(--white)">0g</div><div style="font-size:10px;color:var(--grey)"><span id="forgeNutProteinTarget">Aim 150g · 145g minimum</span></div><div style="height:5px;background:var(--border);border-radius:4px;margin-top:8px;overflow:hidden"><div id="forgeNutProteinBar" style="height:100%;width:0;background:var(--accent)"></div></div></div></div>'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:11px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Carbs logged</div><div id="forgeNutCarbs" style="font-size:23px;font-weight:800;color:var(--white)">0g</div><div style="font-size:10px;color:var(--grey)"><span id="forgeNutCarbsTarget">Target —</span></div><div style="height:5px;background:var(--border);border-radius:4px;margin-top:8px;overflow:hidden"><div id="forgeNutCarbsBar" style="height:100%;width:0;background:var(--accent)"></div></div></div>'+
   '<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:11px"><div style="font-size:9px;color:var(--grey);text-transform:uppercase">Fat logged</div><div id="forgeNutFat" style="font-size:23px;font-weight:800;color:var(--white)">0g</div><div style="font-size:10px;color:var(--grey)"><span id="forgeNutFatTarget">Target —</span></div><div style="height:5px;background:var(--border);border-radius:4px;margin-top:8px;overflow:hidden"><div id="forgeNutFatBar" style="height:100%;width:0;background:var(--accent)"></div></div></div></div>'+
   '<div id="forgeNutStatus" style="font-size:11px;color:var(--mid);margin:10px 0 12px;line-height:1.5"></div>'+
   '<div style="font-size:10px;font-weight:800;color:var(--grey);letter-spacing:.08em;margin:8px 0">DINNER OPTIONS · CHOOSE THE ONE YOU EAT</div><div id="forgeNutMeals" style="display:flex;flex-direction:column;gap:7px"></div>'+
   '<div style="border-top:1px solid var(--border);margin-top:14px;padding-top:12px"><div style="font-size:12px;font-weight:800;color:var(--white)">Weekly consistency</div><div style="font-size:10px;color:var(--grey);margin:3px 0 8px">Based on actual entries saved in your food log. Empty days are not counted as zero.</div><div id="forgeNutWeek" style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px"></div><div id="forgeNutWeekSummary" style="font-size:11px;color:var(--mid);margin-top:9px"></div></div>'+
   '<div style="font-size:9px;color:var(--grey);line-height:1.5;margin-top:10px">Dinner shortcuts add estimated portions to your existing food log. Log your actual office breakfast and lunch manually, and log your protein powder using the serving values printed on your tub. Choose only the dinner you actually eat; adjust entries if your portion differs. Estimates vary by brand and packet label.</div>';
  var first=host.querySelector('.sec-title');if(first&&first.parentNode)first.parentNode.insertBefore(box,first.nextSibling);else host.insertBefore(box,host.firstChild);
 }
 function render(){
  var target=activeTargets();
  var log=cal(),today=log[day()]||[],t=window.forgeGetNutritionTotals?window.forgeGetNutritionTotals(today):totals(today),state=read(KEY),done=state[day()]||{};
  var rangeText=target.min.toLocaleString()+'–'+target.max.toLocaleString()+' kcal';
  var targetLabels={forgeLegacyCaloriesTarget:rangeText,forgeLegacyProteinTarget:target.protein+'g',forgeLegacyProteinFloor:(target.proteinFloor||target.protein)+'g',forgeNutritionCaloriesTarget:rangeText,forgeNutritionProteinTarget:target.protein+'g',forgeNutritionCarbsTarget:target.carbs+'g'};
  Object.keys(targetLabels).forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=targetLabels[id];});
  renderHomeSnapshot(t,done);
  var kcal=document.getElementById('forgeNutKcal'),prot=document.getElementById('forgeNutProtein');
  if(!kcal||!prot)return;
  document.getElementById('forgeNutritionDate').textContent=new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  kcal.textContent=Math.round(t.kcal).toLocaleString();prot.textContent=Math.round(t.protein)+'g';
  var kt=document.getElementById('forgeNutKcalTarget'),pt=document.getElementById('forgeNutProteinTarget'),ct=document.getElementById('forgeNutCarbsTarget'),ft=document.getElementById('forgeNutFatTarget');
  if(kt)kt.textContent='Target '+target.min.toLocaleString()+'–'+target.max.toLocaleString()+' kcal';if(pt)pt.textContent='Aim '+target.protein+'g · minimum '+target.proteinFloor+'g';if(ct)ct.textContent='Target '+target.carbs+'g';if(ft)ft.textContent='Target '+target.fat+'g';
  document.getElementById('forgeNutCarbs').textContent=Math.round(t.carbs)+'g';document.getElementById('forgeNutFat').textContent=Math.round(t.fat)+'g';
  [['forgeNutKcalBar',t.kcal,target.max],['forgeNutProteinBar',t.protein,target.protein],['forgeNutCarbsBar',t.carbs,target.carbs],['forgeNutFatBar',t.fat,target.fat]].forEach(function(x){var el=document.getElementById(x[0]);if(el)el.style.width=Math.min(100,x[1]/Math.max(1,x[2])*100)+'%';});
  var status=t.kcal<target.min?'Below calorie range by '+Math.round(target.min-t.kcal)+' kcal':t.kcal>target.max?'Above calorie range by '+Math.round(t.kcal-target.max)+' kcal':'Inside your calorie range';
  status+=' · '+(t.protein>=target.protein?'Protein aim reached':t.protein>=target.proteinFloor?'Practical protein minimum reached':Math.round(target.proteinFloor-t.protein)+'g to practical minimum');status+=' · Carbs '+Math.round(t.carbs)+'/'+target.carbs+'g · Fat '+Math.round(t.fat)+'/'+target.fat+'g';
  document.getElementById('forgeNutStatus').textContent=status;
  document.getElementById('forgeNutMeals').innerHTML=MEALS.map(function(m){
   var on=!!done[m.id];return '<div style="display:flex;align-items:center;gap:9px;background:var(--card);border:1px solid '+(on?'var(--accent)':'var(--border)')+';border-radius:9px;padding:10px"><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:700;color:var(--white)">'+esc(m.name)+'</div><div style="font-size:9px;color:var(--grey);margin-top:3px">'+esc(m.detail)+'</div><div style="font-size:10px;color:var(--accent-text);margin-top:4px">'+m.kcal+' kcal · '+m.protein+'g protein</div></div><button type="button" data-meal="'+m.id+'" style="flex-shrink:0;border:1px solid '+(on?'var(--accent)':'var(--border2)')+';background:'+(on?'var(--card)':'var(--surface)')+';color:var(--white);border-radius:8px;padding:8px 10px;font-size:10px;font-weight:800">'+(on?'✓ ADDED':'+ ADD')+'</button></div>';
  }).join('');
  var days=[],weekK=0,weekP=0;
  for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');var arr=log[k]||[],v=totals(arr),has=arr.length>0;days.push({label:d.toLocaleDateString('en-GB',{weekday:'short'}),has:has,kcal:v.kcal,protein:v.protein});if(has){weekK+=v.kcal;weekP+=v.protein;}}
  document.getElementById('forgeNutWeek').innerHTML=days.map(function(d){var good=d.has&&d.kcal>=target.min&&d.kcal<=target.max&&d.protein>=target.protein;return '<div style="text-align:center"><div style="height:48px;border-radius:6px;background:var(--card);border:1px solid var(--border);display:flex;align-items:end;overflow:hidden"><div style="width:100%;height:'+(d.has?Math.max(5,Math.min(100,d.kcal/target.max*100)):0)+'%;background:'+(good?'var(--accent)':'var(--border2)')+'"></div></div><div style="font-size:8px;color:var(--grey);margin-top:4px">'+d.label+'</div><div style="font-size:8px;color:var(--mid)">'+(d.has?Math.round(d.kcal/100)/10+'k':'—')+'</div></div>';}).join('');
  var count=days.filter(function(d){return d.has;}).length;
  document.getElementById('forgeNutWeekSummary').textContent=count?count+' logged day'+(count===1?'':'s')+' · average '+Math.round(weekK/count)+' kcal and '+Math.round(weekP/count)+'g protein · '+days.filter(function(d){return d.has&&d.kcal>=target.min&&d.kcal<=target.max&&d.protein>=target.protein;}).length+' days hit both targets':'No food entries logged this week yet.';
 }
 function toggle(id){
  var state=read(KEY),done=state[day()]||{},log=cal(),arr=log[day()]||[],m=MEALS.find(function(x){return x.id===id;});if(!m)return;
  if(done[id]){arr=arr.filter(function(e){return e.id!==done[id];});delete done[id];}
  else{
   MEALS.forEach(function(other){if(done[other.id]){arr=arr.filter(function(e){return e.id!==done[other.id];});delete done[other.id];}});
   var eid='forge-meal-'+id+'-'+day();arr.push({id:eid,name:m.name,kcal:m.kcal,protein:m.protein,carbs:m.carbs,fats:m.fats,time:new Date().toTimeString().slice(0,5),source:'forge-meal-plan'});done[id]=eid;
  }
  log[day()]=arr;state[day()]=done;write(CAL,log);write(KEY,state);render();
 }
 function init(){
  ensure();ensureHomeSnapshot();var box=document.getElementById('forgeNutritionTracker');if(!box)return;
  box.addEventListener('click',function(e){var b=e.target.closest('button[data-meal]');if(b)toggle(b.dataset.meal);});
  render();
  window.addEventListener('storage',function(e){if(e.key===CAL||e.key===KEY)render();});
  var old=window.calAddEntry;if(typeof old==='function'&&!old.__forgeWrapped){window.calAddEntry=function(){old.apply(this,arguments);render();};window.calAddEntry.__forgeWrapped=true;}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 window.renderForgeNutrition=render;
})();