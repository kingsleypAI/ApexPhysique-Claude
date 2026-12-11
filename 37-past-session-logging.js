/* FORGE: backdate a completed workout session without fabricating exercise-level data. */
(function(){
  'use strict';
  var KEY='forge_manual_sessions_v1';
  function read(){var v=forgeSafeJSON(localStorage.getItem(KEY)||'{}',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
  function monday(date){var d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);d.setDate(d.getDate()-((d.getDay()+6)%7));return d;}
  function dateKey(date){return forgeLocalDateKey(date);}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function selectedDate(){var input=document.getElementById('forgePastSessionDate');return input&&input.value?forgeParseLocalDate(input.value):null;}
  function getTargetWeek(date){var now=new Date(),diff=Math.round((monday(date)-monday(now))/604800000);return getCurrentWeek()+diff;}
  function preview(){
    var date=selectedDate(),hint=document.getElementById('forgePastSessionHint'),button=document.getElementById('forgePastSessionSave');
    if(!date||!hint||!button)return;
    var today=new Date();today.setHours(0,0,0,0);
    if(date>today){hint.textContent='Choose today or an earlier date.';button.disabled=true;return;}
    var entry=getWorkoutScheduleEntry(date),key=dateKey(date),saved=read();
    if(entry.type==='rest'){hint.textContent='That date is scheduled as a rest day. You cannot log a workout against it.';button.disabled=true;return;}
    if(saved[key]){hint.textContent='A session is already recorded for '+date.toLocaleDateString('en-GB')+'.';button.disabled=true;return;}
    hint.textContent=entry.type.charAt(0).toUpperCase()+entry.type.slice(1)+' session · '+date.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    button.disabled=false;
  }
  function save(){
    var date=selectedDate();if(!date)return;
    var today=new Date();today.setHours(0,0,0,0);
    if(date>today){preview();return;}
    var entry=getWorkoutScheduleEntry(date);if(entry.type==='rest'){preview();return;}
    var key=dateKey(date),manual=read();
    if(manual[key]){preview();return;}
    manual[key]={type:entry.type,variant:entry.variant||null,loggedAt:new Date().toISOString(),source:'manual'};
    localStorage.setItem(KEY,JSON.stringify(manual));
    var week=getTargetWeek(date),dayIdx=(date.getDay()+6)%7,tracker=forgeSafeJSON(localStorage.getItem('apx_tracker')||'{}',{});
    tracker['w'+week+'d'+dayIdx]=true;
    localStorage.setItem('apx_tracker',JSON.stringify(tracker));
    if(typeof buildTracker==='function')buildTracker();
    if(typeof renderTodayCard==='function')renderTodayCard();
    if(typeof buildHomeWeeklyStrip==='function')buildHomeWeeklyStrip();
    if(typeof buildHomeMiniCal==='function'&&localStorage.getItem('forge_cal_expanded')==='true')buildHomeMiniCal();
    if(typeof buildMonthCalendar==='function')buildMonthCalendar();
    if(typeof updateHomeStats==='function')updateHomeStats();
    if(typeof renderInsights==='function')renderInsights();
    var hint=document.getElementById('forgePastSessionHint');
    if(hint)hint.textContent='Session saved for '+date.toLocaleDateString('en-GB')+'. Your exercise checklist has not been altered.';
    var button=document.getElementById('forgePastSessionSave');if(button)button.disabled=true;
    if(typeof showToast==='function')showToast('Workout session backdated successfully',2500);
  }
  function init(){
    var hero=document.getElementById('homeMiniCal');if(!hero||document.getElementById('forgePastSessionCard'))return;
    var card=document.createElement('section');card.id='forgePastSessionCard';card.className='forge-past-session-card';
    var max=dateKey(new Date());
    card.innerHTML='<div class="forge-past-session-kicker">MISSED A LOG?</div><div class="forge-past-session-title">Add a past workout</div><p class="forge-past-session-copy">Forgot to log a session? Choose the day you trained and add it to your history.</p><div class="forge-past-session-controls"><input id="forgePastSessionDate" type="date" max="'+max+'" aria-label="Date you completed the workout"><button id="forgePastSessionSave" type="button" disabled>LOG SESSION</button></div><div id="forgePastSessionHint" class="forge-past-session-hint" aria-live="polite">Choose a date to check its scheduled workout.</div>';
    hero.after(card);
    var input=card.querySelector('#forgePastSessionDate'),button=card.querySelector('#forgePastSessionSave');
    input.addEventListener('change',preview);button.addEventListener('click',save);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.forgeHasManualSession=function(date){return !!read()[dateKey(date)];};
})();
