// ── CHECK-IN REMINDER ─────────────────────────────────────────────
var CHECKIN_KEY = 'apx_checkin_v1';

function getLastCheckin(){
  return getCheckinHistory()[0]||null;
}

function normalizeCheckinValue(value,min,max,label){
  if(value===null||value===undefined||String(value).trim()==='')return {value:null,error:null};
  var n=Number(value);
  if(!Number.isFinite(n)||n<min||n>max)return {value:null,error:label+' must be between '+min+' and '+max+'.'};
  return {value:Math.round(n*10)/10,error:null};
}

function logCheckin(weight, bf){
  var w=normalizeCheckinValue(weight,40,300,'Weight');
  var b=normalizeCheckinValue(bf,1,70,'Body fat');
  if(w.error)throw new Error(w.error);
  if(b.error)throw new Error(b.error);
  if(w.value===null&&b.value===null)throw new Error('Enter at least your weight or body fat percentage.');
  var today=forgeLocalDateKey(new Date());
  var data={date:today,weight:w.value,bf:b.value,ts:Date.now()};
  // Keep one current entry per calendar day; a correction replaces that day's reading.
  var history=getCheckinHistory().filter(function(item){return item.date!==today;});
  history.unshift(data);
  history.sort(function(a,b){return String(b.date).localeCompare(String(a.date));});
  localStorage.setItem(CHECKIN_KEY,JSON.stringify(history.slice(0,20)));
  // Bridge a valid weight reading to the existing body-tracking chart.
  if(w.value!==null){
    try{
      var td=typeof forgeSafeJSON==='function'?forgeSafeJSON(localStorage.getItem(TRK_KEY)||'{}',{}):JSON.parse(localStorage.getItem(TRK_KEY)||'{}');
      if(!td||typeof td!=='object'||Array.isArray(td))td={};
      if(!td.weights||typeof td.weights!=='object'||Array.isArray(td.weights))td.weights={};
      var week=typeof getCurrentWeek==='function'?Number(getCurrentWeek()):1;
      if(!Number.isInteger(week)||week<1||week>16)week=1;
      td.weights[week]=w.value;
      localStorage.setItem(TRK_KEY,JSON.stringify(td));
      if(typeof renderWeightChart==='function')renderWeightChart();
      if(typeof renderSummary==='function')renderSummary();
    }catch(e){}
  }
  renderCheckinBanner();
  try{updateHomeRealStats();}catch(e){}
  try{updateCheckinCountdown();}catch(e){}
}

function getCheckinHistory(){
  var stored=localStorage.getItem(CHECKIN_KEY);
  if(!stored)return [];
  try{
    var val=JSON.parse(stored);
    var items=Array.isArray(val)?val:[val];
    return items.filter(function(item){
      return item&&typeof item==='object'&&!Array.isArray(item)&&typeof item.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(item.date);
    });
  }catch(e){return [];}
}

function renderCheckinBanner(){
  var banner = document.getElementById('checkinBanner');
  if(!banner) return;
  var history = getCheckinHistory();
  var last = history[0];
  var today = new Date();

  if(!last){
    // Never checked in — show prompt
    banner.style.display = 'block';
    banner.innerHTML = buildCheckinBanner('first');
    return;
  }

  var lastDate = forgeParseLocalDate(last.date);
  if(!lastDate || !isFinite(lastDate.getTime())) return;
  var todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var daysSince = Math.round((Date.UTC(todayStart.getFullYear(),todayStart.getMonth(),todayStart.getDate()) - Date.UTC(lastDate.getFullYear(),lastDate.getMonth(),lastDate.getDate())) / 86400000);

  if(daysSince >= 14){
    banner.style.display = 'block';
    banner.innerHTML = buildCheckinBanner('due', daysSince, last);
  } else {
    banner.style.display = 'block';
    banner.innerHTML = buildCheckinStatus(daysSince, last, history);
  }
}

function buildCheckinBanner(type, days, last){
  if(type === 'first'){
    return '<div style="background:rgba(139,92,246,0.1);border:1px solid rgba(255,255,255,0.4);border-radius:10px;padding:14px;">'
      +'<div style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--accent-text);margin-bottom:6px;">📊 Log First Check-In</div>'
      +'<div style="font-size:12px;color:var(--mid);margin-bottom:10px;">Log your current weight and body fat % from the gym scale to start tracking your progress properly.</div>'
      +'<div style="display:flex;gap:8px;">'
      +'<input type="number" inputmode="decimal" id="ciWeightDue" placeholder="Weight (kg)" min="40" max="300" step="0.1" style="flex:1;background:var(--surface);border:1px solid var(--border2);color:var(--white);font-size:16px;padding:8px 10px;outline:none;border-radius:6px;">'
      +'<input type="number" inputmode="decimal" id="ciBFDue" placeholder="BF %" min="1" max="70" step="0.1" style="flex:1;background:var(--surface);border:1px solid var(--border2);color:var(--white);font-size:16px;padding:8px 10px;outline:none;border-radius:6px;">'
      +'</div>'
      +'<button onclick="submitCheckin()" style="width:100%;margin-top:8px;padding:10px;background:var(--accent);border:none;color:#fff;font-family:Space Grotesk,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;cursor:pointer;border-radius:6px;-webkit-tap-highlight-color:transparent;">Log Check-In</button>'
      +'</div>';
  }
  var overdue = days - 14;
  return '<div style="background:rgba(139,92,246,0.1);border:1px solid rgba(255,255,255,0.4);border-radius:10px;padding:14px;">'
    +'<div style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--accent-text);margin-bottom:6px;">⏰ Check-In Due'+(overdue>0?' ('+overdue+'d overdue)':'')+'</div>'
    +'<div style="font-size:12px;color:var(--mid);margin-bottom:4px;">Last check-in: <strong style="color:var(--white);">'+last.date+'</strong>'
    +(last.weight?' · '+last.weight+'kg':'')+(last.bf?' · '+last.bf+'% BF':'')+'</div>'
    +'<div style="font-size:11px;color:var(--mid);margin-bottom:10px;">'+days+' days since last weigh-in. Head to the gym scale and come back to log it.</div>'
    +'<div style="display:flex;gap:8px;">'
    +'<input type="number" inputmode="decimal" id="ciWeight" placeholder="Weight (kg)" min="40" max="300" step="0.1" style="flex:1;background:var(--surface);border:1px solid var(--border2);color:var(--white);font-size:16px;padding:8px 10px;outline:none;border-radius:6px;">'
    +'<input type="number" inputmode="decimal" id="ciBF" placeholder="BF %" min="1" max="70" step="0.1" style="flex:1;background:var(--surface);border:1px solid var(--border2);color:var(--white);font-size:16px;padding:8px 10px;outline:none;border-radius:6px;">'
    +'</div>'
    +'<button onclick="submitCheckin()" style="width:100%;margin-top:8px;padding:10px;background:var(--accent);border:none;color:#fff;font-family:Space Grotesk,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;cursor:pointer;border-radius:6px;-webkit-tap-highlight-color:transparent;">Log Check-In</button>'
    +'</div>';
}

function buildCheckinStatus(days, last, history){
  var next = 14 - days;
  var prevWeight = history.length > 1 ? history[1].weight : null;
  var diff = (prevWeight && last.weight) ? (last.weight - prevWeight).toFixed(1) : null;
  var diffStr = diff ? (diff > 0 ? '+'+diff : diff)+'kg' : '';

  // Milestone check
  var milestones = [
    {w:99, label:'Sub-100kg 🎯', achieved: last.weight && last.weight < 100},
    {w:95, label:'Milestone: 95kg 🎯', achieved: last.weight && last.weight <= 95},
    {w:90, label:'Milestone: 90kg 🎯', achieved: last.weight && last.weight <= 90},
    {w:85, label:'Goal weight: 85kg 🏆', achieved: last.weight && last.weight <= 85},
  ];
  var nextMilestone = milestones.find(function(m){ return !m.achieved; });
  var kmToGo = nextMilestone && last.weight ? (last.weight - nextMilestone.w).toFixed(1) : null;

  return '<div style="background:var(--surface);border-radius:10px;padding:12px 14px;">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'
    +'<div style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--grey);">Next Check-In</div>'
    +'<div style="font-size:12px;font-weight:700;color:var(--white);">'+next+' days</div>'
    +'</div>'
    +'<div style="height:4px;background:var(--border);border-radius:2px;margin-bottom:10px;">'
    +'<div style="height:100%;width:'+(days/14*100)+'%;background:var(--accent);border-radius:2px;transition:width 0.3s;"></div>'
    +'</div>'
    +'<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--mid);">'
    +'<span>Last: <strong style="color:var(--white);">'+(last.weight||'—')+'kg</strong>'+(diffStr?' <span style="color:'+(diff<0?'#aaaaaa':'var(--accent)')+';">'+diffStr+'</span>':'')+' · '+(last.bf||'—')+'% BF</span>'
    +(nextMilestone?'<span style="color:var(--accent-text);">'+kmToGo+'kg to '+nextMilestone.label+'</span>':'<span style="color:#aaaaaa;">All milestones hit! 🏆</span>')
    +'</div>'
    +'</div>';
}

function submitCheckin(){
  var wEl = document.getElementById('ciWeight')||document.getElementById('ciWeightDue');
  var bEl = document.getElementById('ciBF')||document.getElementById('ciBFDue');
  var w = parseFloat(wEl ? wEl.value : '')||null;
  var b = parseFloat(bEl ? bEl.value : '')||null;
  if(!w && !b){ alert('Enter at least your weight'); return; }
  logCheckin(w, b);

  // Check milestones — updated for current progress (past 100kg and 95kg already)
  if(w && w <= 85){
    setTimeout(function(){
      alert('🏆 GOAL WEIGHT REACHED: 85kg hit. You did it.');
    }, 300);
  } else if(w && w <= 90){
    setTimeout(function(){
      alert('🎯 MILESTONE: 90kg broken! Getting close to target now.');
    }, 300);
  }
}

// Existing check-ins are user data: initialise the UI without injecting historical demo readings.
function initCheckin(){
  renderCheckinBanner();
}
