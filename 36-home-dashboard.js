/* FORGE home dashboard — structural presentation only.
   Keeps existing tracking IDs and workout/nutrition logic intact. */
(function(){
  window.forgeRefreshHomeNutritionTargets=function(){
    var t=typeof window.forgeGetNutritionTargets==='function'?window.forgeGetNutritionTargets():null;
    var kcal=document.getElementById('forgeHomeTargetCalories'),protein=document.getElementById('forgeHomeTargetProtein');
    if(kcal)kcal.textContent=t?t.calories.toLocaleString('en-GB'):'1,700–1,900';
    if(protein)protein.textContent=t?t.protein+'g':'180g';
  };
  function initForgeHomeDashboard(){
    var home=document.getElementById('tab-schedule');
    var hero=document.getElementById('homeMiniCal');
    if(!home||!hero||home.dataset.forgeDashboardReady==='true') return;
    home.dataset.forgeDashboardReady='true';
    // Always start Home in its compact weekly strip; users can still open the month view on demand.
    if(localStorage.getItem('forge_cal_expanded')==='true') localStorage.setItem('forge_cal_expanded','false');
    if(typeof buildHomeWeeklyStrip==='function') buildHomeWeeklyStrip();

    var header=document.createElement('header');
    header.className='forge-home-header';
    var now=new Date();
    var hour=now.getHours();
    var greeting=hour<12?'GOOD MORNING':hour<18?'GOOD AFTERNOON':'GOOD EVENING';
    header.innerHTML='<div class="forge-home-kicker">FORGE / YOUR TRAINING HQ</div>'
      +'<div class="forge-home-heading">'+greeting+'</div>'
      +'<div class="forge-home-date">'+now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</div>';
    home.insertBefore(header,hero);

    var intro=document.createElement('div');
    intro.className='forge-home-section-heading';
    intro.innerHTML='<span>YOUR DAY</span><span class="forge-home-section-line"></span>';
    home.insertBefore(intro,hero);

    // Keep the weekly rest-day control visible on Home: it was previously hidden
    // inside a collapsed accordion, making the core schedule setting hard to find.
    var scheduleSection=null;
    var restSelect=document.getElementById('weeklyRestDaySelect');
    var controls=restSelect&&restSelect.parentElement?restSelect.parentElement.parentElement:null;
    if(controls){
      controls.id='forgeHomeRestDayControls';
      scheduleSection=document.createElement('section');
      scheduleSection.className='forge-home-rest-day-card';
      scheduleSection.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">YOUR WEEK</div><div class="forge-home-rest-title">Rest day</div></div><span class="forge-home-rest-hint">Change any time</span></div>';
      scheduleSection.appendChild(controls);
    }

    // The old timetable contains fixed clock times and an obsolete evening gym slot.
    // Keep it in the document for reference, but remove it from the live dashboard.
    Array.from(home.children).forEach(function(node){
      if(node!==header&&node!==intro&&node!==hero&&node.textContent&&/Today's Meal Plan/.test(node.textContent)){
        node.classList.add('forge-home-legacy-meal-timeline');
      }
    });

    var nutrition=document.createElement('section');
    nutrition.className='forge-home-nutrition-card';
    nutrition.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">NUTRITION</div><div class="forge-home-card-title">Daily targets</div></div><button type="button" class="forge-home-text-action" onclick="navTo(\'nutrition\',\'Cut Meal Plan\')">OPEN LOG <span aria-hidden="true">›</span></button></div>'
      +'<div class="forge-home-target-grid"><div class="forge-home-target"><span>ENERGY</span><strong id="forgeHomeTargetCalories">1,700–1,900</strong><small>kcal / day</small></div><div class="forge-home-target"><span>PROTEIN</span><strong id="forgeHomeTargetProtein">180g</strong><small>daily target</small></div></div>'
      +'<p class="forge-home-note">Log what you actually eat to track progress against these targets.</p>';
    hero.after(nutrition);
    // Keep the schedule control directly under the compact week strip so it is
    // immediately discoverable rather than buried below nutrition cards.
    if(scheduleSection) hero.after(scheduleSection);
    if(typeof window.refreshWeeklyRestDayControl==='function') window.refreshWeeklyRestDayControl();
    window.forgeRefreshHomeNutritionTargets();

    // Bring the existing live weekly split and water/cardio trackers out of the
    // secondary accordion so the dashboard shows useful actions without extra data copies.
    var weekly=document.getElementById('homeWeeklySplit');
    if(weekly){
      var weeklyWrap=document.createElement('section');
      weeklyWrap.className='forge-home-weekly-card';
      weeklyWrap.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">THE PLAN</div><div class="forge-home-card-title">This week</div></div></div>';
      weeklyWrap.appendChild(weekly);
      nutrition.after(weeklyWrap);
      if(typeof renderHomeWeeklySplit==='function') renderHomeWeeklySplit();
    }
    var trackers=home.querySelector('.home-track-row');
    if(trackers){
      trackers.classList.add('forge-home-trackers');
      (weekly?weekly.parentNode:nutrition).after(trackers);
    }

    // A short section label separates the remaining progress cards from the daily actions.
    var trend=document.getElementById('trendSparkline');
    if(trend){
      var trendCard=trend.closest('div[style*="background:var(--card)"]');
      if(trendCard&&!trendCard.previousElementSibling?.classList.contains('forge-home-section-heading')){
        var progressHeading=document.createElement('div');
        progressHeading.className='forge-home-section-heading forge-home-progress-heading';
        progressHeading.innerHTML='<span>YOUR PROGRESS</span><span class="forge-home-section-line"></span>';
        trendCard.before(progressHeading);
      }
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initForgeHomeDashboard,{once:true});
  else initForgeHomeDashboard();
})();
