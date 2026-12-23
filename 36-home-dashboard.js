/* FORGE home dashboard — structural presentation only.
   Keeps existing tracking IDs and workout/nutrition logic intact. */
(function(){
  window.forgeRefreshHomeNutritionTargets=function(){
    var t=typeof window.forgeGetNutritionTargets==='function'?window.forgeGetNutritionTargets():null;
    var kcal=document.getElementById('forgeHomeTargetCalories'),protein=document.getElementById('forgeHomeTargetProtein');
    if(kcal){kcal.textContent=t?t.calories.toLocaleString('en-GB')+' kcal':'Set up plan';kcal.classList.toggle('is-unset',!t);}
    if(protein){protein.textContent=t?t.protein+'g':'—';protein.classList.toggle('is-unset',!t);}
    var note=document.querySelector('.forge-home-nutrition-card .forge-home-note');
    if(note)note.textContent=t?'Personal targets from your saved nutrition profile. Log what you eat to track your day.':'No personal nutrition plan is set up yet. Open Nutrition to enter your details and see your own targets.';
  };
  function getFriendInviteUrl(){return location.origin+location.pathname+'?forge=join';}
  function copyFriendInvite(url,status,button){
    var copied=function(){if(status)status.textContent='Invite link copied. Send it to your friend.';if(button)button.textContent='COPIED';};
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(copied).catch(function(){window.prompt('Copy your FORGE invite link',url);if(status)status.textContent='Copy the link from the prompt to share it.';});
    }else{
      window.prompt('Copy your FORGE invite link',url);
      if(status)status.textContent='Copy the link from the prompt to share it.';
    }
  }
  function addFriendShareCard(home,nutrition){
    if(document.getElementById('forgeHomeFriendShare'))return;
    var url=getFriendInviteUrl(),card=document.createElement('section');
    card.id='forgeHomeFriendShare';
    card.className='forge-home-friend-share';
    card.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">GROW THE COMMUNITY</div><div class="forge-home-card-title">Bring a friend to FORGE</div></div><span class="forge-home-share-mark" aria-hidden="true">↗</span></div>'
      +'<p>Invite someone to create their own FORGE profile. Their details and nutrition plan stay separate from yours.</p>'
      +'<div class="forge-home-share-url" id="forgeHomeFriendShareUrl"></div>'
      +'<div class="forge-home-share-actions"><button type="button" id="forgeHomeFriendShareButton">SHARE INVITE</button><button type="button" id="forgeHomeFriendCopyButton">COPY LINK</button></div>'
      +'<p class="forge-home-share-status" id="forgeHomeFriendShareStatus" role="status" aria-live="polite"></p>';
    nutrition.after(card);
    card.querySelector('#forgeHomeFriendShareUrl').textContent=url;
    var status=card.querySelector('#forgeHomeFriendShareStatus');
    var copy=card.querySelector('#forgeHomeFriendCopyButton');
    copy.addEventListener('click',function(){copyFriendInvite(url,status,copy);});
    card.querySelector('#forgeHomeFriendShareButton').addEventListener('click',function(){
      if(navigator.share){
        navigator.share({title:'Join me on FORGE',text:'Set up your own FORGE fitness and nutrition profile.',url:url})
          .then(function(){status.textContent='Share sheet opened.';})
          .catch(function(error){if(error&&error.name!=='AbortError')copyFriendInvite(url,status,copy);});
      }else copyFriendInvite(url,status,copy);
    });
  }
  function initForgeHomeDashboard(){
    var home=document.getElementById('tab-schedule');
    var hero=document.getElementById('homeMiniCal');
    if(!home||!hero||home.dataset.forgeDashboardReady==='true') return;
    home.dataset.forgeDashboardReady='true';
    if(localStorage.getItem('forge_cal_expanded')==='true') localStorage.setItem('forge_cal_expanded','false');
    if(typeof buildHomeWeeklyStrip==='function') buildHomeWeeklyStrip();

    var header=document.createElement('header');
    header.className='forge-home-header';
    var now=new Date(),hour=now.getHours();
    var greeting=hour<12?'GOOD MORNING':hour<18?'GOOD AFTERNOON':'GOOD EVENING';
    header.innerHTML='<div class="forge-home-kicker">FORGE / YOUR TRAINING HQ</div>'
      +'<div class="forge-home-heading">'+greeting+'</div>'
      +'<div class="forge-home-date">'+now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</div>';
    home.insertBefore(header,hero);

    var intro=document.createElement('div');
    intro.className='forge-home-section-heading';
    intro.innerHTML='<span>YOUR DAY</span><span class="forge-home-section-line"></span>';
    home.insertBefore(intro,hero);

    // Three high-frequency destinations, kept compact and available without scrolling through cards.
    if(!document.getElementById('forgeHomeQuickActions')){
      var quick=document.createElement('nav');
      quick.id='forgeHomeQuickActions';quick.className='forge-home-quick-actions';
      quick.setAttribute('aria-label','Quick actions');
      quick.innerHTML='<button type="button" class="forge-home-quick-action" data-forge-dest="workout"><span aria-hidden="true">🏋️</span><span>TODAY’S WORKOUT</span></button>'
        +'<button type="button" class="forge-home-quick-action" data-forge-dest="nutrition"><span aria-hidden="true">🥗</span><span>FOOD &amp; LOG</span></button>'
        +'<button type="button" class="forge-home-quick-action" data-forge-dest="recipes"><span aria-hidden="true">🍽️</span><span>RECIPES</span></button>';
      quick.querySelectorAll('button').forEach(function(button){button.addEventListener('click',function(){
        var dest=button.getAttribute('data-forge-dest');
        if(dest==='workout'){if(typeof window.goToTodayWorkout==='function')window.goToTodayWorkout();else if(typeof window.navTo==='function')window.navTo('program','Workouts');}
        else if(typeof window.navTo==='function')window.navTo(dest,dest==='nutrition'?'Nutrition':'Recipes');
      });});
      hero.before(quick);
    }

    var scheduleSection=null,restSelect=document.getElementById('weeklyRestDaySelect');
    var controls=restSelect&&restSelect.parentElement?restSelect.parentElement.parentElement:null;
    if(controls){
      controls.id='forgeHomeRestDayControls';
      scheduleSection=document.createElement('section');
      scheduleSection.className='forge-home-rest-day-card';
      scheduleSection.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">YOUR WEEK</div><div class="forge-home-rest-title">Rest day</div></div><span class="forge-home-rest-hint">Change any time</span></div>';
      scheduleSection.appendChild(controls);
    }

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
    addFriendShareCard(home,nutrition);
    if(scheduleSection) hero.after(scheduleSection);
    if(typeof window.refreshWeeklyRestDayControl==='function') window.refreshWeeklyRestDayControl();
    window.forgeRefreshHomeNutritionTargets();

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
