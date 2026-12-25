/* FORGE Intelligence — an evidence-led daily briefing built from the user's own logs. */
(function(){
 'use strict';
 function safeJSON(key,fallback){try{var v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'?v:fallback;}catch(e){return fallback;}}
 function dateKey(d){return typeof forgeLocalDateKey==='function'?forgeLocalDateKey(d):d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
 function monday(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
 function hasWorkout(value){return !!(value&&typeof value==='object'&&Object.keys(value).some(function(k){return !!value[k];}));}
 function nutritionFor(log,date){var a=Array.isArray(log[date])?log[date]:[];return a.reduce(function(t,e){t.kcal+=Number(e.kcal)||0;t.protein+=Number(e.protein)||0;return t;},{kcal:0,protein:0});}
 function forgeBuildIntelligenceSummary(data){
  var plan=data.todayRest?'Recovery day':(data.todayWorkout||'Today\'s session');
  var training=data.todayRest?'Today is your planned recovery day. Keep activity comfortable and let recovery support your next session.':data.todayComplete?'Your planned '+plan+' is logged. Nice work — consistency is built one session at a time.':'Your next planned session is '+plan+'. Open Workouts when you are ready and log it when finished.';
  var nutrition=data.profileReady?(data.loggedFoodDays?data.loggedFoodDays+' food-log day'+(data.loggedFoodDays===1?'':'s')+' recorded this week. Your logged average is '+Math.round(data.avgCalories)+' kcal and '+Math.round(data.avgProtein)+'g protein.':'No food entries logged this week yet. A few consistent entries will make your nutrition trends more useful.'):'Set up your personal nutrition profile to make calorie and macro guidance reflect your details.';
  return {training:training,nutrition:nutrition,goalRemaining:data.weight===null?null:Math.max(0,data.weight-data.goalWeight),plan:plan};
 }
 function snapshot(){
  var now=new Date(),today=dateKey(now),weekStart=dateKey(monday(now));
  var done=typeof window.getAllDoneData==='function'?window.getAllDoneData():safeJSON('apx_done_v1',{});
  var manual=safeJSON('forge_manual_sessions_v1',{});
  var sessionDates=Array.from(new Set(Object.keys(done||{}).concat(Object.keys(manual||{})))).filter(function(k){return k>=weekStart&&k<=today&&(hasWorkout(done[k])||!!manual[k]);});
  var food=safeJSON('apx_calories_v1',{}),foodDays=Object.keys(food||{}).filter(function(k){return k>=weekStart&&k<=today&&Array.isArray(food[k])&&food[k].length>0;});
  var totals=foodDays.reduce(function(t,k){var d=nutritionFor(food,k);t.kcal+=d.kcal;t.protein+=d.protein;return t;},{kcal:0,protein:0});
  var profile=typeof window.forgeGetNutritionProfile==='function'?window.forgeGetNutritionProfile():null;
  var checkins=typeof window.getCheckinHistory==='function'?window.getCheckinHistory():[];
  var latest=checkins.find(function(x){return Number(x.weight)>0;})||null;
  var target=profile&&Number(profile.goalWeight)>=35?Number(profile.goalWeight):85;
  var entry=typeof window.getWorkoutScheduleEntry==='function'?window.getWorkoutScheduleEntry(now):null;
  var labels={pushA:'Push A',pullA:'Pull A',legsA:'Legs A',pushB:'Push B',pullB:'Pull B',legsB:'Legs B'};
  return {todayRest:!!(entry&&entry.type==='rest'),todayWorkout:entry?labels[entry.id]||'Training session':'Training session',todayComplete:hasWorkout(done[today])||!!manual[today],sessions:sessionDates.length,loggedFoodDays:foodDays.length,avgCalories:foodDays.length?totals.kcal/foodDays.length:0,avgProtein:foodDays.length?totals.protein/foodDays.length:0,profileReady:!!profile,weight:latest?Number(latest.weight):null,goalWeight:target};
 }
 function ensure(){
  var home=document.getElementById('tab-schedule');if(!home||document.getElementById('forgeIntelligence'))return;
  var card=document.createElement('section');card.id='forgeIntelligence';card.className='forge-intelligence-card';
  card.innerHTML='<div class="forge-intelligence-kicker">DAILY BRIEFING</div><div class="forge-intelligence-title">Your day, in focus</div><p id="forgeIntelligenceTraining" class="forge-intelligence-message"></p><div class="forge-intelligence-stats"><div class="forge-intelligence-stat"><span>SESSIONS</span><strong id="forgeIntelligenceSessions">0</strong><small>this week</small></div><div class="forge-intelligence-stat"><span>FOOD LOG</span><strong id="forgeIntelligenceFoodDays">0 / 7</strong><small>days this week</small></div><div class="forge-intelligence-stat"><span>TO GOAL</span><strong id="forgeIntelligenceGoal">—</strong><small id="forgeIntelligenceGoalNote">Latest check-in</small></div></div><p id="forgeIntelligenceNutrition" class="forge-intelligence-message forge-intelligence-nutrition-line"></p><div class="forge-intelligence-actions"><button type="button" data-forge-intelligence="workout">WORKOUT</button><button type="button" data-forge-intelligence="progress">PROGRESS</button><button type="button" data-forge-intelligence="nutrition">NUTRITION</button></div>';
  var anchor=home.querySelector('.forge-home-rest-day-card')||document.getElementById('homeMiniCal')||home.firstChild;
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(card,anchor.nextSibling);else home.appendChild(card);
  card.addEventListener('click',function(e){var b=e.target.closest('button[data-forge-intelligence]');if(!b)return;var id=b.dataset.forgeIntelligence;if(typeof window.navTo==='function')window.navTo(id==='workout'?'program':id==='progress'?'tracker':'nutrition',id);});
 }
 function render(){
  ensure();var card=document.getElementById('forgeIntelligence');if(!card)return;
  var s=snapshot(),summary=forgeBuildIntelligenceSummary(s);
  document.getElementById('forgeIntelligenceTraining').textContent=s.todayRest?'Recovery day · Keep movement easy':s.todayComplete?'Session logged · '+summary.plan+' complete':summary.plan+' · Ready when you are';
  document.getElementById('forgeIntelligenceNutrition').textContent=!s.profileReady?'Set up targets in Nutrition':!s.loggedFoodDays?'No food logs this week':s.loggedFoodDays+' food days · '+Math.round(s.avgCalories)+' kcal avg · '+Math.round(s.avgProtein)+'g protein avg';
  document.getElementById('forgeIntelligenceSessions').textContent=String(s.sessions);
  document.getElementById('forgeIntelligenceFoodDays').textContent=s.loggedFoodDays+' / 7';
  document.getElementById('forgeIntelligenceGoal').textContent=summary.goalRemaining===null?'—':summary.goalRemaining.toFixed(1)+'kg';
  document.getElementById('forgeIntelligenceGoalNote').textContent=s.weight===null?'Log a check-in':'To '+s.goalWeight+'kg goal';
  var title=card.querySelector('.forge-intelligence-title');if(title)title.textContent=s.todayRest?'Recovery comes first':s.todayComplete?'Session logged':'Your day, in focus';
  var workoutButton=card.querySelector('[data-forge-intelligence="workout"]');if(workoutButton)workoutButton.textContent=s.todayRest?'VIEW WORKOUT PLAN':'OPEN WORKOUT';
 }
 window.forgeRenderIntelligence=render;window.forgeBuildIntelligenceSummary=forgeBuildIntelligenceSummary;
 function init(){
  render();
  window.addEventListener('storage',function(e){if(!e.key||['apx_done_v1','forge_manual_sessions_v1','apx_calories_v1','apx_checkin_v1','forge_nutrition_profile_v1'].includes(e.key))render();});
  document.addEventListener('weightLogged',render);
  ['logToday','logSessionForDate','logExerciseWeight','calAddEntry'].forEach(function(name){var fn=window[name];if(typeof fn==='function'&&!fn.__forgeIntelligenceWrapped){var wrapped=function(){var result=fn.apply(this,arguments);render();return result;};wrapped.__forgeIntelligenceWrapped=true;window[name]=wrapped;}});
  var original=window.navTo;if(typeof original==='function'&&!original.__forgeIntelligenceWrapped){var wrapped=function(){var result=original.apply(this,arguments);render();return result;};wrapped.__forgeIntelligenceWrapped=true;window.navTo=wrapped;}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();