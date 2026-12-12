/* FORGE: tap calendar dates to toggle a completed workout session. */
(function(){
  'use strict';
  var KEY='forge_manual_sessions_v1';
  function read(){
    var value=forgeSafeJSON(localStorage.getItem(KEY)||'{}',{});
    return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  }
  function monday(date){
    var d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return d;
  }
  function trackerKey(date){
    var today=new Date(),thisMonday=monday(today),targetMonday=monday(date);
    var week=getCurrentWeek()+Math.round((targetMonday-thisMonday)/604800000);
    if(week<1)return null;
    return 'w'+week+'d'+jsToIdx(date.getDay());
  }
  function refreshCalendars(){
    if(typeof buildHomeWeeklyStrip==='function')buildHomeWeeklyStrip();
    if(typeof buildMonthCalendar==='function')buildMonthCalendar();
    if(typeof updateHomeStats==='function')updateHomeStats();
    if(typeof renderInsights==='function')renderInsights();
  }
  window.forgeToggleCalendarDate=function(value){
    var date=forgeParseLocalDate(value);
    if(!date||!Number.isFinite(date.getTime()))return false;
    date.setHours(12,0,0,0);
    var today=new Date();today.setHours(12,0,0,0);
    if(date>today)return false;
    if(typeof getWorkoutForDate!=='function'||getWorkoutForDate(date)==='rest')return false;
    var key=forgeLocalDateKey(date),manual=read(),done=typeof getAllDoneData==='function'?getAllDoneData():{};
    var exerciseDone=!!(done[key]&&Object.values(done[key]).some(Boolean));
    if(exerciseDone&&!manual[key])return false;
    var tKey=trackerKey(date);
    if(!tKey)return false;
    if(manual[key]){
      delete manual[key];
      localStorage.setItem(KEY,JSON.stringify(manual));
      if(!exerciseDone&&typeof tData==='object'&&tData)tData[tKey]=false;
      if(typeof saveAndRefresh==='function')saveAndRefresh();
      if(typeof renderTodayCard==='function')renderTodayCard();
      if(typeof showToast==='function')showToast('Workout unmarked for '+date.toLocaleDateString('en-GB'),2200);
    }else{
      if(!(typeof tData==='object'&&tData&&tData[tKey])){
        if(typeof logSessionForDate!=='function'||!logSessionForDate(date))return false;
      }
      manual[key]={type:getWorkoutForDate(date),loggedAt:new Date().toISOString(),source:'calendar'};
      localStorage.setItem(KEY,JSON.stringify(manual));
      if(typeof showToast==='function')showToast('Workout marked for '+date.toLocaleDateString('en-GB'),2200);
    }
    refreshCalendars();
    return true;
  };
})();
