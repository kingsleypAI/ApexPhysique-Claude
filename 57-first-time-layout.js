/* FORGE first-time layout pass — presentation only; existing records and feature handlers remain authoritative. */
(function(){
 'use strict';
 var NOTES_KEY='apx_notes_v1',NOTE_DAYS=['push','pull','legs'];
 function el(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html!==undefined)n.innerHTML=html;return n;}
 function dateKey(){return typeof window.forgeLocalDateKey==='function'?window.forgeLocalDateKey(new Date()):(function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})(new Date());}
 function readNotes(){try{return JSON.parse(localStorage.getItem(NOTES_KEY)||'{}')||{};}catch(e){return {};}}
 function setupHome(){
  var home=document.getElementById('tab-schedule'),hero=document.getElementById('homeMiniCal'),more=document.getElementById('forgeMoreSettings');
  if(!home||!hero||!more||home.dataset.forgeFirstRunLayout==='1')return;
  home.dataset.forgeFirstRunLayout='1';
  // The bottom navigation and Home workout CTA already cover these destinations.
  // Keep More to one entry per destination instead of duplicating quick-action tiles.
  var quick=document.getElementById('forgeHomeQuickActions');
  if(quick)quick.remove();
  var actionRow=document.getElementById('todayLogBtn')?.parentElement;
  if(actionRow){
   var log=document.getElementById('todayLogBtn'),workout=Array.from(actionRow.querySelectorAll('button')).find(function(b){return b!==log;});
   var actions=el('section','forge-home-session-actions','<div class="forge-home-session-copy"><b>Ready when you are</b><span>Start your planned session or log training you have completed.</span></div>');
   actions.id='forgeHomeSessionActions';
   if(workout){workout.className='forge-home-start-button';workout.textContent='START WORKOUT';workout.setAttribute('aria-label','Start today’s workout');actions.appendChild(workout);}
   if(log){log.classList.add('forge-home-log-button');actions.appendChild(log);}
   hero.insertAdjacentElement('afterend',actions);
   actionRow.remove();
  }
  var rest=document.getElementById('forgeHomeRestDayControls');
  if(rest){var oldCard=rest.closest('.forge-home-rest-day-card');if(oldCard)oldCard.remove();var moreScreen=document.getElementById('tab-more');var heading=el('section','forge-more-setting-group forge-more-rest-day','<div class="forge-more-kicker">TRAINING SCHEDULE</div><b>Weekly rest day</b><p>Choose one recovery day. FORGE keeps six training sessions each week and resets to Thursday by default.</p>');heading.id='forgeMoreRestDay';heading.appendChild(rest);if(moreScreen){var grid=moreScreen.querySelector('.forge-more-grid');if(grid)grid.insertAdjacentElement('afterend',heading);else moreScreen.appendChild(heading);}else more.appendChild(heading);}
  var friend=document.getElementById('forgeHomeFriendShare');if(friend)more.appendChild(friend);
  var profileShare=document.querySelector('#forgePersonalNutrition .forge-profile-share');
  if(profileShare&&!document.getElementById('forgeNutritionShareControl')){
   var share=el('details','forge-nutrition-share-control','<summary>SHARE <span>Invite a friend to create their own FORGE profile</span></summary>');
   share.id='forgeNutritionShareControl';
   profileShare.replaceWith(share);
   share.appendChild(profileShare);
  }
  var briefingHost=home;
  var intelligence=document.getElementById('forgeIntelligence'),intelligenceAccordion=null;
  if(intelligence){
   var training=intelligence.querySelector('#forgeIntelligenceTraining'),nutritionBrief=intelligence.querySelector('#forgeIntelligenceNutrition');
   var brief=el('section','forge-daily-briefing','<div class="forge-daily-briefing-kicker">DAILY BRIEFING</div><h2>Today at a glance</h2>');
   brief.id='forgeDailyBriefing';
   if(training)brief.appendChild(training);
   if(nutritionBrief)brief.appendChild(nutritionBrief);
   var action=home.querySelector('#forgeHomeSessionActions');
   if(action)action.insertAdjacentElement('afterend',brief);else hero.insertAdjacentElement('afterend',brief);
   intelligenceAccordion=el('details','forge-intelligence-accordion');
   intelligenceAccordion.id='forgeIntelligenceAccordion';
   var summary=el('summary','','<span>FORGE INTELLIGENCE</span><small>Insights from your training, food logs and check-ins</small>');
   intelligenceAccordion.appendChild(summary);intelligenceAccordion.appendChild(intelligence);
   intelligenceAccordion.open=false;
   intelligence.replaceWith(intelligenceAccordion);
  }
  var fuel=document.getElementById('forgeHomeNutritionSnapshot'),targets=home.querySelector('.forge-home-nutrition-card');
  var fuelGroup=el('section','forge-home-fuel-group');fuelGroup.id='forgeHomeFuelGroup';
  if(fuel){fuelGroup.appendChild(fuel);}
  if(targets){fuelGroup.appendChild(targets);}
  if(fuelGroup.children.length){var anchor=document.getElementById('forgeDailyBriefing')||document.getElementById('forgeHomeSessionActions')||hero;anchor.insertAdjacentElement('afterend',fuelGroup);}
  if(intelligenceAccordion){var accordionAnchor=fuelGroup.children.length?fuelGroup:(document.getElementById('forgeDailyBriefing')||document.getElementById('forgeHomeSessionActions')||hero);accordionAnchor.insertAdjacentElement('afterend',intelligenceAccordion);}
  var moreBtn=document.getElementById('homeMoreBtn'),moreContent=document.getElementById('homeMoreContent');
  if(moreBtn&&moreContent){var label=moreBtn.querySelector('span:first-child');if(label)label.textContent='PRS · RULES · SUPPLEMENTS · TARGETS';moreContent.style.display='none';moreBtn.setAttribute('aria-expanded','false');}
  var settingsShare=more.querySelector('#forgeHomeFriendShare');
  if(settingsShare){settingsShare.id='forgeMoreFriendShare';}
  if(!more.querySelector('#forgeClearNutritionProfile')){
   var reset=el('div','forge-more-setting-group forge-profile-reset','<b>Nutrition profile</b><p>Clear the saved profile on this device. Your food logs and workout history will not be changed.</p><button type="button" id="forgeClearNutritionProfile">CLEAR THIS NUTRITION PROFILE</button>');
   more.appendChild(reset);
   reset.querySelector('button').addEventListener('click',function(){
    if(!window.confirm('Clear this nutrition profile from this device? Your food logs and workout history will remain.'))return;
    var cleared=typeof window.forgeClearNutritionProfile==='function'&&window.forgeClearNutritionProfile();
    reset.querySelector('p').textContent=cleared?'Nutrition profile cleared. Your food logs and workout history are unchanged.':'Could not clear the nutrition profile. Please try again.';
   });
  }
  var shareButton=more.querySelector('#forgeHomeFriendShareButton');
  if(shareButton)shareButton.textContent='SHARE INVITE';
  var copyButton=more.querySelector('#forgeHomeFriendCopyButton');
  if(copyButton)copyButton.textContent='COPY INVITE LINK';
 }
 function openSettings(section){
  var panel=document.getElementById('forgeMoreSettings'),button=document.querySelector('[data-more-action="settings"]');
  if(typeof window.navTo==='function')window.navTo('more','More');
  if(panel){panel.hidden=false;if(button)button.setAttribute('aria-expanded','true');}
  var target=section==='share'?document.getElementById('forgeMoreFriendShare'):document.getElementById('forgeMoreRestDay');
  if(target)target.scrollIntoView({behavior:'smooth',block:'center'});
 }
 function setupWorkout(){
  var program=document.getElementById('tab-program');if(!program||program.dataset.forgeFirstRunLayout==='1')return;program.dataset.forgeFirstRunLayout='1';
  var duplicate=program.querySelector('.forge-workout-howto');
  if(duplicate&&document.getElementById('forgeEasyWorkoutGuide'))duplicate.remove();
  var plan=program.querySelector('.forge-strength-plan');
  if(plan&&!document.getElementById('forgeStrengthPlanDrawer')){
   var drawer=el('details','forge-strength-plan-drawer');
   drawer.id='forgeStrengthPlanDrawer';
   drawer.appendChild(el('summary','','<span>8-WEEK STRENGTH FOCUS</span><small>Progression, main lifts and Zone 2 guidance</small>'));
   plan.parentNode.insertBefore(drawer,plan);drawer.appendChild(plan);drawer.open=false;
  }
  // Keep the current phase visible as one compact chip; retain all phase cards
  // inside a collapsed disclosure so their guidance remains available.
  var phases=Array.from(program.querySelectorAll('.phase'));
  if(phases.length&&!document.getElementById('forgeProgrammePhases')){
   var week=(document.getElementById('todayWeekBig')||{}).textContent||'';
   var weekMatch=week.match(/\d+/),weekNumber=weekMatch?parseInt(weekMatch[0],10):null;
   var cycleWeek=weekNumber?((weekNumber-1)%8)+1:null;
   var phaseRanges=[{name:'Foundation',start:1,end:2},{name:'Strength',start:3,end:6},{name:'Definition',start:7,end:8}];
   var activeRange=cycleWeek?phaseRanges.find(function(range){return cycleWeek>=range.start&&cycleWeek<=range.end;}):null;
   if(activeRange){
    phases.forEach(function(phase,index){
     var range=phaseRanges[index],badge=phase.querySelector('.phase-badge');
     if(!badge||!range)return;
     var state=cycleWeek>range.end?'DONE':cycleWeek<range.start?'UPCOMING':'CURRENT';
     badge.textContent=state==='CURRENT'?'Current':state==='DONE'?'Done':'Upcoming';
     badge.className='phase-badge '+(state==='CURRENT'?'now':state==='DONE'?'done':'next');
    });
   }
   var current=activeRange?phases[phaseRanges.indexOf(activeRange)]:phases.find(function(phase){var badge=phase.querySelector('.phase-badge');return badge&&/current|active|now/i.test(badge.textContent);})||phases.find(function(phase){return phase.classList.contains('open');});
   var phaseName=current&&current.querySelector('.phase-name');
   var chip=el('div','forge-current-phase-chip','<span>NOW TRAINING</span><strong></strong>');
   chip.querySelector('strong').textContent=(week.trim()?week.trim()+' · ':'')+(phaseName?phaseName.textContent.trim():'Current phase');
   var guide=el('details','forge-programme-phases');
   guide.id='forgeProgrammePhases';
   guide.appendChild(el('summary','','<span>Programme phases</span><small>Open for phase guidance</small>'));
   phases[0].parentNode.insertBefore(chip,phases[0]);
   chip.insertAdjacentElement('afterend',guide);
   phases.forEach(function(phase){phase.classList.remove('open');phase.setAttribute('aria-expanded','false');guide.appendChild(phase);});
   guide.open=false;
  }
  var notes=NOTE_DAYS.map(function(day){var ta=document.getElementById('note-'+day);return ta&&ta.closest('div[style*="margin-top:16px"]');}).filter(Boolean);
  if(document.getElementById('forgeActiveSessionNotes'))return;
  var archive=el('div');archive.id='forgeSessionNotesArchive';archive.hidden=true;
  notes.forEach(function(n){n.hidden=true;archive.appendChild(n);});
  var card=el('section','forge-active-session-notes','<div class="forge-active-notes-head"><div><div class="forge-active-notes-kicker">WORKOUT JOURNAL</div><h3>SESSION NOTES</h3></div><label for="forgeSessionNotesDay">Session</label><select id="forgeSessionNotesDay"><option value="push">Push</option><option value="pull">Pull</option><option value="legs">Legs</option></select></div><textarea id="forgeSessionNotesInput" placeholder="How did it feel? Any PRs? Anything tight or sore? Notes save automatically..."></textarea><p id="forgeSessionNotesStatus" role="status" aria-live="polite"></p>');
  card.id='forgeActiveSessionNotes';program.appendChild(archive);program.appendChild(card);
  var select=card.querySelector('#forgeSessionNotesDay'),input=card.querySelector('#forgeSessionNotesInput'),status=card.querySelector('#forgeSessionNotesStatus');
  var today=(document.getElementById('todayName')?.textContent||'').toLowerCase(),planned=typeof window.getWorkoutForDate==='function'?String(window.getWorkoutForDate(new Date())).toLowerCase():today,initial=planned.includes('pull')?'pull':planned.includes('leg')?'legs':planned.includes('push')?'push':today.includes('pull')?'pull':today.includes('leg')?'legs':'push';select.value=initial;
  function load(){var all=readNotes(),entry=all[dateKey()]||{};input.value=entry[select.value]||'';status.textContent='';}
  select.addEventListener('change',load);
  input.addEventListener('input',function(){var day=select.value,value=input.value;var save=function(){if(typeof window.saveSessionNote==='function')window.saveSessionNote(day,value);status.textContent='Saved '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});};if(typeof window.debounce==='function')window.debounce('forge-active-session-notes',save,300);else save();});
  load();
 }
 function setupShopping(){
  var spendLabel=document.getElementById('forgeShopSpendLabel'),budgetLabel=document.getElementById('forgeShopBudgetLabel');
  if(spendLabel)spendLabel.textContent='Checked';
  if(budgetLabel)budgetLabel.textContent='Remaining allowance';
  var spend=document.getElementById('forgeShopSpendValue');if(spend&&!spend.textContent.trim())spend.textContent='£0.00';
 }
 function init(){setupHome();setupWorkout();setupShopping();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
