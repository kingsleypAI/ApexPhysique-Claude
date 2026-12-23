// ── HOME MINI CALENDAR ────────────────────────────────────────────
var _homeCalYear  = new Date().getFullYear();
var _homeCalMonth = new Date().getMonth();

function getHomeGoalDistanceLabel(){
  var targetWeight = 85.0;
  try{
    var history = typeof getCheckinHistory==='function' ? getCheckinHistory() : [];
    var currentWeight = history.length ? Number(history[0].weight) : NaN;
    if(!Number.isFinite(currentWeight) || currentWeight <= 0) return '—';
    return currentWeight <= targetWeight ? 'Goal hit' : (currentWeight - targetWeight).toFixed(1)+'kg';
  }catch(e){
    return '—';
  }
}

function renderHomeWeeklySplit(){
  var el=document.getElementById('homeWeeklySplit');
  if(!el || typeof getWorkoutScheduleEntry!=='function') return;
  var now=new Date(),monday=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
  monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
  var days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  var labels={push:'Push',pull:'Pull',legs:'Legs',rest:'Rest'};
  var html='';
  for(var i=0;i<7;i++){
    var date=new Date(monday);date.setDate(monday.getDate()+i);
    var entry=getWorkoutScheduleEntry(date);
    var label=labels[entry.type]||'Workout';
    if(entry.type!=='rest' && entry.variant) label+=' '+entry.variant.toUpperCase();
    var dayClass=entry.type==='rest'?'rest':'train';
    var action=entry.type==='rest'?'':' onclick="goToWorkout(\''+entry.type+'\')"';
    html+='<div class="home-split-day '+dayClass+'"'+action+' aria-label="'+days[i]+' '+label+'">'
      +'<span class="home-split-d">'+days[i]+'</span><span class="home-split-t">'+label+'</span></div>';
  }
  el.innerHTML=html;
  var restRule=document.getElementById('homeRestRuleSub');
  if(restRule && typeof getWorkoutRestDayWeekday==='function'){
    var names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var restDay=getWorkoutRestDayWeekday(now);
    restRule.textContent=names[restDay]+' off. 8+ hours sleep. Muscle is built during recovery.';
  }
}


function buildHomeWeeklyStrip(){
  var el = document.getElementById('homeMiniCalGrid');
  if(!el) return;
  var expanded = localStorage.getItem('forge_cal_expanded') === 'true';
  if(expanded){ buildHomeMiniCal(); return; }

  var now = new Date();
  var jsDay = now.getDay();
  var mondayOffset = (jsDay === 0) ? -6 : 1 - jsDay;
  var monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  var allDone = typeof getAllDoneData==='function' ? getAllDoneData() : {};
  var manualSessions=forgeSafeJSON(localStorage.getItem('forge_manual_sessions_v1')||'{}',{});
  var DAY_T   = {0:'legs',1:'push',2:'pull',3:'legs',4:'rest',5:'push',6:'pull'};
  var DAY_COL = {push:'var(--accent)',pull:'#aaaaaa',legs:'#777777',rest:'transparent'};
  var DAY_LETTERS = ['M','T','W','T','F','S','S'];

  var out = '<div class="home-week-dates" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;">';

  for(var i=0;i<7;i++){
    var dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    var jsDayNum = dt.getDay();
    var dtype = getWorkoutForDate(dt);
    var col = DAY_COL[dtype] || 'transparent';
    var ds = dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
    var dayDone = allDone[ds] ? Object.values(allDone[ds]).filter(Boolean).length : 0;
    var isToday = (dt.toDateString() === now.toDateString());
    var isFuture = dt > now && !isToday;
    var trained = dayDone > 0 || !!manualSessions[ds];
    var isRest = dtype === 'rest';
    var workoutLabel = isRest ? 'REST' : String(dtype || 'TRAIN').toUpperCase();

    var bg = trained ? col : (isToday ? 'rgba(190,200,208,0.12)' : 'var(--surface)');
    var border = isToday ? '2px solid var(--accent)' : '1px solid var(--border)';
    var glow = isToday ? 'box-shadow:0 0 0 2px rgba(190,200,208,0.20);' : '';
    var numCol = trained ? '#fff' : (isToday ? 'var(--accent)' : (isFuture ? 'var(--grey)' : 'var(--mid)'));
    var op = isFuture ? '0.4' : '1';
    var canToggle = !isFuture && !isRest && (!dayDone || !!manualSessions[ds]);
    var click = canToggle ? ' onclick="forgeToggleCalendarDate(\''+ds+'\')"' : ' disabled';

    var weekDateLabel=dt.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    var weekStatus=isRest?'rest day':trained?'workout logged':isFuture?'future date':'tap to log workout';
    out += '<button class="home-week-date" type="button"'+click+' aria-pressed="'+(trained?'true':'false')+'"'+(isToday?' aria-current="date"':'')+' aria-label="'+weekDateLabel+': '+weekStatus+'" style="appearance:none;width:100%;border-radius:8px;padding:3px 1px;text-align:center;background:'+bg
      +';border:'+border+';opacity:'+op+';min-height:31px;display:flex;flex-direction:column;'
      +'align-items:center;justify-content:center;'+glow+'color:inherit;font:inherit;'+(canToggle?'cursor:pointer;':'cursor:default;')+'">'
      +'<div style="font-size:8px;font-weight:700;color:var(--grey);margin-bottom:1px;">'+DAY_LETTERS[i]+'</div>'
      +'<div style="font-size:10px;font-weight:700;color:'+numCol+';">'+dt.getDate()+'</div>'
      +'<div class="home-week-workout-label">'+workoutLabel+'</div>'
      +(!isRest ? '<div style="width:4px;height:4px;border-radius:50%;background:'
        +(trained?'rgba(255,255,255,0.6)':col)+';margin-top:1px;"></div>' : '<div style="width:5px;height:5px;margin-top:3px;"></div>')
      +'</button>';
  }
  out += '</div>';

  // Keep the goal distance in sync with the latest saved check-in.
  var toGoal = getHomeGoalDistanceLabel();

  var totalThisWeek = 0;
  for(var i2=0;i2<7;i2++){
    var dt2 = new Date(monday); dt2.setDate(monday.getDate()+i2);
    var ds2 = dt2.getFullYear()+'-'+String(dt2.getMonth()+1).padStart(2,'0')+'-'+String(dt2.getDate()).padStart(2,'0');
    if((allDone[ds2] && Object.values(allDone[ds2]).some(Boolean)) || manualSessions[ds2]) totalThisWeek++;
  }

  out += '<div class="home-week-stats" style="display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">'
    +'<div style="text-align:center;flex:1;">'
    +'<div style="font-family:Space+Grotesk,sans-serif;font-size:16px;font-weight:800;color:var(--white);">'+totalThisWeek+'</div>'
    +'<div style="font-size:9px;color:var(--grey);text-transform:uppercase;letter-spacing:0.04em;">training days</div>'
    +'</div>'
    +'<div style="width:1px;background:var(--border);"></div>'
    +'<div style="text-align:center;flex:1;">'
    +'<div style="font-family:Space+Grotesk,sans-serif;font-size:16px;font-weight:800;color:#aaaaaa;">'+toGoal+'</div>'
    +'<div style="font-size:9px;color:var(--grey);text-transform:uppercase;letter-spacing:0.04em;">to goal</div>'
    +'</div>'
    +'</div>'
    +'<div class="home-week-month-link" style="text-align:center;margin-top:10px;">'
    +'<button type="button" class="forge-calendar-view-toggle" onclick="toggleCalendarView()" aria-controls="homeMiniCalGrid" aria-expanded="false">FULL CALENDAR</button>'
    +'</div>';

  el.innerHTML = out;
}

function toggleCalendarView(){
  var expanded = localStorage.getItem('forge_cal_expanded') === 'true';
  localStorage.setItem('forge_cal_expanded', expanded ? 'false' : 'true');
  if(!expanded){
    buildHomeMiniCal();
    // Add a "back to week view" link at the bottom of the expanded month grid
    var el = document.getElementById('homeMiniCalGrid');
    if(el) el.innerHTML += '<div class="forge-calendar-back-wrap"><button type="button" class="forge-calendar-view-toggle" onclick="toggleCalendarView()" aria-controls="homeMiniCalGrid" aria-expanded="true">Back to week view</button></div>';
  } else {
    buildHomeWeeklyStrip();
  }
}

function buildHomeMiniCal(){
  var el = document.getElementById('homeMiniCalGrid');
  if(!el) return;
  var now   = new Date();
  var year  = _homeCalYear;
  var month = _homeCalMonth;
  var fullMonthNames = ['January','February','March','April','May','June',
    'July','August','September','October','November','December'];
  var firstDay    = new Date(year, month, 1).getDay();
  var daysInMonth = new Date(year, month+1, 0).getDate();
  var startOffset = (firstDay === 0) ? 6 : firstDay - 1;
  var allDone = typeof getAllDoneData==='function' ? getAllDoneData() : {};
  var manualSessions=forgeSafeJSON(localStorage.getItem('forge_manual_sessions_v1')||'{}',{});
  var DAY_T   = {0:'legs',1:'push',2:'pull',3:'legs',4:'rest',5:'push',6:'pull'};
  var DAY_COL = {push:'var(--accent)',pull:'#aaaaaa',legs:'#777777',rest:'transparent'};

  var out = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'
    +'<button type="button" class="forge-calendar-month-nav" onclick="homeCalPrev()" aria-label="Previous month">‹</button>'
    +'<div style="font-family:Space+Grotesk,sans-serif;font-size:13px;font-weight:800;color:var(--white);">'+fullMonthNames[month]+' '+year+'</div>'
    +'<button type="button" class="forge-calendar-month-nav" onclick="homeCalNext()" aria-label="Next month">›</button>'
    +'</div>';

  out += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:3px;">';
  ['M','T','W','T','F','S','S'].forEach(function(d){
    out += '<div style="text-align:center;font-size:9px;font-weight:700;color:var(--grey);padding:1px 0;">'+d+'</div>';
  });
  out += '</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;">';

  for(var i=0;i<startOffset;i++) out += '<div></div>';

  for(var d=1;d<=daysInMonth;d++){
    var dt     = new Date(year, month, d);
    var jsDay  = dt.getDay();
    var dtype  = getWorkoutForDate(dt);
    var col    = DAY_COL[dtype] || 'transparent';
    var ds     = year+'-'+String(month+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    var dayDone= allDone[ds] ? Object.values(allDone[ds]).filter(Boolean).length : 0;
    var isToday= (d===now.getDate()&&month===now.getMonth()&&year===now.getFullYear());
    var fut    = dt > new Date(now.getFullYear(),now.getMonth(),now.getDate());
    var trained= dayDone > 0 || !!manualSessions[ds];
    var isRest = dtype==='rest';
    var monthDateLabel=dt.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    var monthStatus=isRest?'rest day':trained?'workout logged':fut?'future date':'tap to log workout';

    var bg     = trained ? col : (isToday ? 'rgba(190,200,208,0.12)' : 'var(--surface)');
    var border = isToday ? '2px solid var(--accent)' : '1px solid var(--border)';
    var glow   = isToday ? 'box-shadow:0 0 0 2px rgba(190,200,208,0.20);' : '';
    var numCol = trained ? '#fff' : (isToday ? 'var(--accent)' : (fut ? 'var(--grey)' : 'var(--mid)'));
    var op     = fut ? '0.3' : '1';
    var canToggle = !fut && !isRest && (!dayDone || !!manualSessions[ds]);
    var click = canToggle ? ' onclick="forgeToggleCalendarDate(\''+ds+'\')"' : ' disabled';

    out += '<button type="button" class="home-month-date" data-date="'+ds+'"'+click+' aria-pressed="'+(trained?'true':'false')+'"'+(isToday?' aria-current="date"':'')+' aria-label="'+monthDateLabel+': '+monthStatus+'" title="'+monthDateLabel+'" style="appearance:none;width:100%;border-radius:5px;padding:3px 1px;text-align:center;background:'+bg
      +';border:'+border+';opacity:'+op+';min-height:31px;display:flex;flex-direction:column;'
      +'align-items:center;justify-content:center;'+glow+'color:inherit;font:inherit;'+(canToggle?'cursor:pointer;':'cursor:default;')+'">'
      +'<div style="font-size:11px;font-weight:700;color:'+numCol+';">'+d+'</div>'
      +(!isRest ? '<div style="width:5px;height:5px;border-radius:50%;background:'
        +(trained?'rgba(255,255,255,0.5)':col)+';margin-top:1px;"></div>' : '')
      +'</button>';
  }
  out += '</div>';

  // Stats row
  var totalThisMonth=0;
  for(var dd=1;dd<=daysInMonth;dd++){
    var dds=year+'-'+String(month+1).padStart(2,'0')+'-'+String(dd).padStart(2,'0');
    if((allDone[dds]&&Object.values(allDone[dds]).some(Boolean)) || manualSessions[dds]) totalThisMonth++;
  }

  out += '<div style="display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">'
    +'<div style="text-align:center;flex:1;">'
    +'<div style="font-family:Space+Grotesk,sans-serif;font-size:16px;font-weight:800;color:var(--white);">'+totalThisMonth+'</div>'
    +'<div style="font-size:9px;color:var(--grey);text-transform:uppercase;letter-spacing:0.04em;">training days</div>'
    +'</div>'
    +'<div style="width:1px;background:var(--border);"></div>'
    +'<div style="text-align:center;flex:1;">'
    +'<div style="font-family:Space+Grotesk,sans-serif;font-size:16px;font-weight:800;color:var(--accent-text);">'
    +(month===now.getMonth()&&year===now.getFullYear() ? (daysInMonth-now.getDate()) : '—')+'</div>'
    +'<div style="font-size:9px;color:var(--grey);text-transform:uppercase;letter-spacing:0.04em;">days left</div>'
    +'</div>'
    +'<div style="width:1px;background:var(--border);"></div>'
    +'<div style="text-align:center;flex:1;">'
    +'<div style="font-family:Space+Grotesk,sans-serif;font-size:16px;font-weight:800;color:#aaaaaa;">'+getHomeGoalDistanceLabel()+'</div>'
    +'<div style="font-size:9px;color:var(--grey);text-transform:uppercase;letter-spacing:0.04em;">to goal</div>'
    +'</div>'
    +'';

  el.innerHTML = out;
}

function homeCalPrev(){
  _homeCalMonth--;
  if(_homeCalMonth<0){_homeCalMonth=11;_homeCalYear--;}
  buildHomeMiniCal();
}
function homeCalNext(){
  _homeCalMonth++;
  if(_homeCalMonth>11){_homeCalMonth=0;_homeCalYear++;}
  buildHomeMiniCal();
}
