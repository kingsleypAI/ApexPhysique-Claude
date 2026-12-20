/* FORGE six-session weekly sequence with one movable recovery day.
   Thursday is the default rest day; moving it never drops or duplicates a session. */
(function(){
  'use strict';
  var KEY='forge_weekly_rest_days_v1';
  var LEGACY_KEY='forge_schedule_overrides_v2';
  var ANCHOR=new Date(2026,10,16,12,0,0,0); // Monday: Push A
  var SESSIONS=['pushA','pullA','legsA','pushB','pullB','legsB'];
  var BASE={0:'legsB',1:'pushA',2:'pullA',3:'legsA',4:'rest',5:'pushB',6:'pullB'};
  function key(d){return forgeLocalDateKey(d);}
  function mondayOf(d){
    var m=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
    m.setDate(m.getDate()-((m.getDay()+6)%7));
    return m;
  }
  function weekKey(d){return key(mondayOf(d));}
  function readRestDays(){
    var saved=forgeSafeJSON(localStorage.getItem(KEY)||'{}',{});
    // Migrate an existing one-off rest choice without deleting its original history.
    var legacy=forgeSafeJSON(localStorage.getItem('forge_day_override')||'{}',{});
    var previous=forgeSafeJSON(localStorage.getItem(LEGACY_KEY)||'{}',{});
    function migrate(map,allowTrain){
      Object.keys(map).forEach(function(k){
        var value=map[k];
        if(value!=='rest' && !(allowTrain && value==='train')) return;
        var parsed=new Date(k+'T12:00:00');
        if(!Number.isFinite(parsed.getTime())) return;
        var wk=weekKey(parsed);
        if(saved[wk]) return;
        if(value==='rest') saved[wk]=key(parsed);
        else if(parsed.getDay()===4){parsed.setDate(parsed.getDate()+1);saved[wk]=key(parsed);}
      });
    }
    migrate(legacy,false);
    migrate(previous,true);
    return saved;
  }
  function details(id){
    if(id==='rest') return {id:'rest',type:'rest',variant:null};
    return {id:id,type:id.replace(/[AB]$/,'').toLowerCase(),variant:id.slice(-1).toLowerCase()};
  }
  function validRestDay(monday,stored){
    if(!stored) return null;
    var d=new Date(stored+'T12:00:00');
    if(!Number.isFinite(d.getTime())) return null;
    return weekKey(d)===key(monday)?d:null;
  }
  function at(date){
    var d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
    if(d<ANCHOR) return details(BASE[d.getDay()]||'rest');
    var monday=mondayOf(d),restDays=readRestDays();
    var rest=validRestDay(monday,restDays[key(monday)])||new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+3,12);
    if(key(d)===key(rest)) return details('rest');
    var queue=SESSIONS.slice(),cursor=new Date(monday);
    while(cursor<d){
      if(key(cursor)!==key(rest)) queue.shift();
      cursor.setDate(cursor.getDate()+1);
    }
    return details(queue.shift()||'rest');
  }
  function saveRestDays(restDays){
    var today=new Date();today.setHours(12,0,0,0);
    Object.keys(restDays).forEach(function(k){
      var monday=new Date(k+'T12:00:00');
      var anchorDay=new Date(ANCHOR.getFullYear(),ANCHOR.getMonth(),ANCHOR.getDate(),0,0,0,0);
      if(!Number.isFinite(monday.getTime()) || monday<anchorDay || monday-today>180*86400000) delete restDays[k];
    });
    localStorage.setItem(KEY,JSON.stringify(restDays));
  }
  window.getWorkoutScheduleEntry=function(date){return at(date instanceof Date?date:new Date(date));};
  window.getWorkoutForDate=function(date){return at(date instanceof Date?date:new Date(date)).type;};
  window.getNextWorkoutScheduleEntry=function(date){
    var d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
    for(var i=1;i<=14;i++){d.setDate(d.getDate()+1);var entry=at(d);if(entry.type!=='rest')return entry;}
    return details('pushA');
  };
  // Select the one recovery day for the date's Monday-Sunday week.
  window.setWorkoutRestDay=function(date){
    var d=date instanceof Date?date:new Date(date);
    if(!Number.isFinite(d.getTime())){alert('Choose a valid day.');return false;}
    d=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
    var today=new Date();today.setHours(0,0,0,0);
    var monday=mondayOf(d),todayMonday=mondayOf(today),restDays=readRestDays();
    var isCurrentWeek=key(monday)===key(todayMonday);
    var currentRest=validRestDay(monday,restDays[key(monday)])||new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+3,12);
    // Allow a one-time correction within the current week so the user can
    // record the rest day they actually took, even if it was yesterday.
    if(d<today && !isCurrentWeek){alert('Past weeks cannot be changed.');return false;}
    if(d<today){
      var done=forgeSafeJSON(localStorage.getItem('apx_done_v1')||'{}',{});
      if(done[key(d)] && Object.values(done[key(d)]).some(Boolean)){
        alert('A workout is already logged on that day, so it cannot be changed to a rest day.');
        return false;
      }
    }
    if(currentRest<today && d>=today && key(currentRest)!==key(d)){
      alert('This week’s rest day has already passed. You can only correct it to a day you actually rested earlier this week.');
      return false;
    }
    restDays[key(monday)]=key(d);
    saveRestDays(restDays);
    return true;
  };
  window.getWorkoutRestDayWeekday=function(date){
    var d=date instanceof Date?date:new Date(date),monday=mondayOf(d),restDays=readRestDays();
    var rest=validRestDay(monday,restDays[key(monday)])||new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+3,12);
    return rest.getDay();
  };
  window.moveWorkoutRestDayToWeekday=function(weekday){
    var n=Number(weekday);
    if(!Number.isInteger(n) || n<0 || n>6) return false;
    var today=new Date();today.setHours(0,0,0,0);
    var monday=mondayOf(today),target=new Date(monday);
    // The select stores JavaScript weekdays (Sun=0..Sat=6), while the
    // schedule engine's week starts Monday. Convert before offsetting.
    target.setDate(target.getDate()+((n+6)%7));
    if(!window.setWorkoutRestDay(target)) return false;
    // Repaint the live schedule in place; a full reload made the picker feel unreliable
    // and could leave the compact Home strip showing yesterday's assignment.
    if(typeof window.refreshWeeklyRestDayControl==='function') window.refreshWeeklyRestDayControl();
    if(typeof window.renderHomeWeeklySplit==='function') window.renderHomeWeeklySplit();
    if(typeof window.buildHomeWeeklyStrip==='function') window.buildHomeWeeklyStrip();
    else if(typeof window.buildHomeMiniCal==='function') window.buildHomeMiniCal();
    if(typeof window.initWorkoutView==='function') window.initWorkoutView();
    if(typeof window.applyABVariant==='function') window.applyABVariant();
    return true;
  };
  // Keep an in-progress dropdown choice separate from the saved value.
  // Mobile native pickers can refocus when closing; never refresh on focus.
  window.previewWeeklyRestDaySelection=function(weekday){
    var n=Number(weekday),names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var status=document.getElementById('weeklyRestDayStatus');
    if(status && Number.isInteger(n) && n>=0 && n<=6){
      status.textContent=names[n]+' selected · tap APPLY to save';
    }
  };
  window.applyWeeklyRestDaySelection=function(){
    var select=document.getElementById('weeklyRestDaySelect');
    if(!select) return false;
    var n=Number(select.value),names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var status=document.getElementById('weeklyRestDayStatus');
    if(!Number.isInteger(n) || n<0 || n>6){
      if(status) status.textContent='Choose a valid rest day, then tap APPLY';
      return false;
    }
    if(status) status.textContent='Saving '+names[n]+' as your rest day…';
    var saved=window.moveWorkoutRestDayToWeekday(n);
    if(!saved && status) status.textContent='Not saved · choose a valid day and try APPLY again';
    else if(saved && status) status.textContent=names[n]+' saved as your rest day';
    return saved;
  };
  window.refreshWeeklyRestDayControl=function(){
    var select=document.getElementById('weeklyRestDaySelect');
    if(!select) return;
    var selected=window.getWorkoutRestDayWeekday(new Date());
    select.value=String(selected);
    var status=document.getElementById('weeklyRestDayStatus');
    if(status){
      var names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      status.textContent=names[selected]+' is your rest day this week · resets to Thursday next week';
    }
    var today=new Date();today.setHours(0,0,0,0);
    var monday=mondayOf(today),restDate=new Date(monday);
    restDate.setDate(restDate.getDate()+((selected+6)%7));
    var restAlreadyPassed=restDate<today;
    // Keep the selector available throughout the current week so an
    // incorrect same-week choice can be corrected. Past days with a logged
    // workout remain disabled and the setter enforces that protection.
    select.disabled=false;
    var apply=document.getElementById('weeklyRestDayApply');
    if(apply) apply.disabled=false;
    if(status && restAlreadyPassed) status.textContent=names[selected]+' is recorded as this week’s rest day · resets to Thursday next week';
    Array.prototype.forEach.call(select.options || [],function(option){
      var day=new Date(monday);day.setDate(day.getDate()+((Number(option.value)+6)%7));
      var dayKey=key(day),done=forgeSafeJSON(localStorage.getItem('apx_done_v1')||'{}',{});
      option.disabled=day<today && !!(done[dayKey] && Object.values(done[dayKey]).some(Boolean));
    });
    select.value=String(selected);
  };
  // Compatibility API used by the existing Today toggle. Switching today's
  // rest to training moves the recovery slot to tomorrow, but never across
  // the Monday-Sunday boundary or after the weekly rest day has passed.
  // Hydrate the picker from the persisted schedule whenever the app opens.
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',window.refreshWeeklyRestDayControl,{once:true});
  else window.refreshWeeklyRestDayControl();
  window.setWorkoutRestOverride=function(date,makeRest){
    var d=date instanceof Date?date:new Date(date),monday=mondayOf(d);
    var restDays=readRestDays(),current=validRestDay(monday,restDays[key(monday)])||new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+3,12);
    if(makeRest) return window.setWorkoutRestDay(d);
    if(key(d)===key(current)){
      var moved=new Date(d);
      moved.setDate(moved.getDate()+1);
      if(weekKey(moved)!==key(monday)){
        alert('There are no training days left this week to move your rest day to. Your Sunday rest day will stay in place.');
        return false;
      }
      restDays[key(monday)]=key(moved);
      saveRestDays(restDays);
    }
    return true;
  };
  window.getWorkoutVariantForDate=function(date){
    var entry=at(date);
    return entry.variant||window.getNextWorkoutScheduleEntry(date).variant||'a';
  };
})();