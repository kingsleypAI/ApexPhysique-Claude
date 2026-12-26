// ── TODAY'S WORKOUT VIEW ─────────────────────────────────────────
var DAY_LABELS = {
  push: {name:'Push Day', sub:'Chest · Shoulders · Triceps', icon:'fa-dumbbell',emoji:'🏋️'},
  pull: {name:'Pull Day', sub:'Back · Lats · Biceps', icon:'fa-people-pulling',emoji:'💪'},
  legs: {name:'Leg Day', sub:'Quads · Hamstrings · Glutes', icon:'fa-person-running',emoji:'🦵'},
  rest: {name:'Rest Day', sub:'Recovery · Eat well · Sleep', icon:'fa-bed',emoji:'😴'}
};

var DAY_NAMES_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function getTodayWorkout(){
  return getWorkoutForDate(new Date());
}

function toggleTodayRest(){
  try{
    var today=new Date();
    var isRest=getTodayWorkout()==='rest';
    if(setWorkoutRestOverride(today,!isRest)===false) return;
    location.reload();
  }catch(e){}
}

function setWorkoutView(mode){
  localStorage.setItem('apx_workout_view', mode);
  applyWorkoutView(mode);
  // Update button styles
  var btnToday = document.getElementById('btnTodayOnly');
  var btnFull  = document.getElementById('btnFullPlan');
  if(btnToday && btnFull){
    if(mode === 'today'){
      btnToday.style.background = 'var(--accent)';
      btnToday.style.color = '#fff';
      btnToday.style.border = 'none';
      btnFull.style.background = 'var(--surface)';
      btnFull.style.color = 'var(--mid)';
      btnFull.style.border = '1px solid var(--border)';
    } else {
      btnFull.style.background = 'var(--accent)';
      btnFull.style.color = '#fff';
      btnFull.style.border = 'none';
      btnToday.style.background = 'var(--surface)';
      btnToday.style.color = 'var(--mid)';
      btnToday.style.border = '1px solid var(--border)';
    }
  }
}

function applyWorkoutView(mode){
  var todayType = getTodayWorkout();
  var scheduleEntry = typeof window.getWorkoutScheduleEntry==='function' ? window.getWorkoutScheduleEntry(new Date()) : null;
  if(scheduleEntry && scheduleEntry.type) todayType = scheduleEntry.type;
  var pushDiv = document.getElementById('push');
  var pullDiv = document.getElementById('pull');
  var legsDiv = document.getElementById('legs');
  var phases   = document.querySelectorAll('.phase');
  var header   = document.getElementById('todayWorkoutHeader');
  var card     = document.getElementById('todayWorkoutCard');
  var jsDay    = new Date().getDay();
  var dayLabel = DAY_LABELS[todayType];
  var week     = getCurrentWeek();

  // Failsafe: on rest day, show tomorrow's workout type instead of nothing
  var displayType = todayType;
  var displayVariant = scheduleEntry && scheduleEntry.variant ? scheduleEntry.variant : (typeof window.getWorkoutVariantForDate==='function' ? window.getWorkoutVariantForDate(new Date()) : 'a');
  if(todayType === 'rest'){
    var nextEntry = getNextWorkoutScheduleEntry(new Date());
    displayType = nextEntry.type || 'push';
    displayVariant = nextEntry.variant || displayVariant;
  }

  if(mode === 'today'){
    // Show today's workout, or tomorrow's if resting (never blank)
    if(pushDiv) pushDiv.style.display = displayType==='push'?'block':'none';
    if(pullDiv) pullDiv.style.display = displayType==='pull'?'block':'none';
    if(legsDiv) legsDiv.style.display = displayType==='legs'?'block':'none';
    phases.forEach(function(p){ p.style.display='none'; });

    // Update header
    if(header) header.textContent = DAY_NAMES_SHORT[jsDay].toUpperCase() + ' — ' + (dayLabel?dayLabel.name:'Workouts');

    // Build today summary card
    if(card && dayLabel){
      if(todayType === 'rest'){
        var tomLabel = DAY_LABELS[displayType];
        card.innerHTML = '<div style="background:var(--surface);border-radius:10px;overflow:hidden;">'
          +'<div style="height:3px;background:linear-gradient(90deg,#aaaaaa,#dddddd);"></div>'
          +'<div style="padding:14px;">'
          +'<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">'
          +'<div style="font-size:32px;"><i class="fa-solid fa-bed"></i></div>'
          +'<div><div style="font-family:Space+Grotesk,sans-serif;font-size:16px;font-weight:800;color:var(--white);">Rest Day</div>'
          +'<div style="font-size:11px;color:var(--mid);">Recovery is where muscle is built</div></div></div>'
          +'<div style="display:flex;flex-direction:column;gap:8px;">'
          +'<div style="display:flex;gap:10px;align-items:flex-start;font-size:12px;color:var(--mid);"><span style="color:var(--accent-text);flex-shrink:0;">①</span><span><strong style="color:var(--white);">Protein target: '+(typeof window.forgeGetNutritionTargets==='function'?window.forgeGetNutritionTargets().protein:150)+'g</strong> — Keep your usual target on rest days too.</span></div>'
          +'<div style="display:flex;gap:10px;align-items:flex-start;font-size:12px;color:var(--mid);"><span style="color:var(--accent-text);flex-shrink:0;">②</span><span><strong style="color:var(--white);">Walk if you can</strong> — An easy walk or normal daily movement is enough if it feels good.</span></div>'
          +'<div style="display:flex;gap:10px;align-items:flex-start;font-size:12px;color:var(--mid);"><span style="color:var(--accent-text);flex-shrink:0;">③</span><span><strong style="color:var(--white);">Prioritise sleep tonight</strong> — tomorrow is '+(tomLabel?tomLabel.name:'training day')+'. Recovery supports your next training session.</span></div>'
          +'<div style="display:flex;gap:10px;align-items:flex-start;font-size:12px;color:var(--mid);"><span style="color:var(--accent-text);flex-shrink:0;">④</span><span><strong style="color:var(--white);">Your usual evening routine</strong> — No supplement is required for recovery.</span></div>'
          +'</div>'
          +'<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);font-size:11px;color:var(--grey);">Showing tomorrow\'s '+(tomLabel?tomLabel.name:'workout')+' below so you can preview it ↓</div>'
          +'</div></div>';
      } else {
        card.innerHTML = '<div style="background:var(--surface);border:1px solid var(--border2);border-radius:10px;padding:12px 14px;">'
          +'<div style="display:flex;align-items:center;gap:10px;">'
          +'<div style="font-size:28px;line-height:1;" role="img" aria-label="'+dayLabel.name+'">'+(dayLabel.emoji||'🏋️')+'</div>'
          +'<div>'
          +'<div style="font-family:Space+Grotesk,sans-serif;font-size:15px;font-weight:800;color:var(--white);">'+dayLabel.name+'</div>'
          +'<div style="font-size:11px;color:var(--mid);">'+dayLabel.sub+'</div>'
          +'</div>'
          +'<div style="margin-left:auto;text-align:right;">'
          +'<div style="font-size:11px;font-weight:700;color:var(--accent-text);">Week '+week+'</div>'
          +'<div style="font-size:10px;color:var(--grey);">'+getCurrentPhase(week).name+'</div>'
          +'</div>'
          +'</div>'
          +'</div>';
      }
    }
  } else {
    // Full view — show everything
    if(pushDiv) pushDiv.style.display = 'block';
    if(pullDiv) pullDiv.style.display = 'block';
    if(legsDiv) legsDiv.style.display = 'block';
    phases.forEach(function(p){ p.style.display=''; });
    if(header) header.textContent = 'TRAINING PLAN';
    if(card) card.innerHTML = '';
  }
  // Apply card visibility here, after section visibility, as one authoritative state.
  // Full Programme always exposes every A/B card; Today Only shows the scheduled variant.
  document.querySelectorAll('#tab-program .wcard').forEach(function(exerciseCard){
    var section=exerciseCard.closest('#push,#pull,#legs');
    var active=mode==='full' || !!(section && section.id===displayType);
    var variant=exerciseCard.getAttribute('data-variant');
    exerciseCard.style.display=!active ? 'none' : (mode==='full' || !variant || variant==='both' || variant===displayVariant ? '' : 'none');
  });
  try{updateWorkoutBanners();}catch(e){}
}

function initWorkoutView(){
  var saved = localStorage.getItem('apx_workout_view') || 'today';
  setWorkoutView(saved === 'full' ? 'full' : 'today');
}

// Initialise once after every workout module and the programme markup are ready.
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initWorkoutView,{once:true});
else initWorkoutView();
window.addEventListener('pageshow',function(){
  var saved=localStorage.getItem('apx_workout_view')||'today';
  applyWorkoutView(saved==='full'?'full':'today');
});
