/* FORGE mobile-first Home: one clear next action, compact schedule, optional detail. */
(function(){
  window.forgeRefreshHomeNutritionTargets=function(){
    var t=typeof window.forgeGetNutritionTargets==='function'?window.forgeGetNutritionTargets():null;
    var kcal=document.getElementById('forgeHomeTargetCalories'),protein=document.getElementById('forgeHomeTargetProtein');
    if(kcal){kcal.textContent=t?t.calories.toLocaleString('en-GB')+' kcal':'Complete setup for targets';kcal.classList.toggle('is-unset',!t);}
    if(protein){protein.textContent=t?t.protein+'g':'Complete setup for targets';protein.classList.toggle('is-unset',!t);}
    var note=document.querySelector('.forge-home-nutrition-card .forge-home-note');
    if(note)note.textContent=t?'Saved personal targets':'No personal nutrition plan is set up yet';
  };
  function getFriendInviteUrl(){return location.origin+location.pathname+'?forge=join';}
  function copyFriendInvite(url,status,button){
    var copied=function(){if(status)status.textContent='Invite link copied. Send it to your friend.';if(button)button.textContent='COPIED';};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(copied).catch(function(){window.prompt('Copy your FORGE invite link',url);if(status)status.textContent='Copy the link from the prompt to share it.';});
    else{window.prompt('Copy your FORGE invite link',url);if(status)status.textContent='Copy the link from the prompt to share it.';}
  }
  function addFriendShareCard(nutrition){
    if(document.getElementById('forgeHomeFriendShare'))return;
    var url=getFriendInviteUrl(),card=document.createElement('section');
    card.id='forgeHomeFriendShare';card.className='forge-home-friend-share';
    card.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">GROW THE COMMUNITY</div><div class="forge-home-card-title">Bring a friend to FORGE</div></div><span aria-hidden="true">↗</span></div><p>Invite someone to create their own FORGE profile. Their details and nutrition plan stay separate from yours.</p><div class="forge-home-share-url" id="forgeHomeFriendShareUrl"></div><div class="forge-home-share-actions"><button type="button" id="forgeHomeFriendShareButton">SHARE INVITE</button><button type="button" id="forgeHomeFriendCopyButton">COPY LINK</button></div><p class="forge-home-share-status" id="forgeHomeFriendShareStatus" role="status" aria-live="polite"></p>';
    nutrition.after(card);card.querySelector('#forgeHomeFriendShareUrl').textContent=url;
    var status=card.querySelector('#forgeHomeFriendShareStatus'),copy=card.querySelector('#forgeHomeFriendCopyButton');
    copy.addEventListener('click',function(){copyFriendInvite(url,status,copy);});
    card.querySelector('#forgeHomeFriendShareButton').addEventListener('click',function(){
      if(navigator.share)navigator.share({title:'Join me on FORGE',text:'Set up your own FORGE fitness and nutrition profile.',url:url}).then(function(){status.textContent='Share sheet opened.';}).catch(function(error){if(error&&error.name!=='AbortError')copyFriendInvite(url,status,copy);});
      else copyFriendInvite(url,status,copy);
    });
  }
  function initForgeHomeDashboard(){
    var home=document.getElementById('tab-schedule'),hero=document.getElementById('homeMiniCal');
    if(!home||!hero||home.dataset.forgeDashboardReady==='true')return;
    home.dataset.forgeDashboardReady='true';
    if(localStorage.getItem('forge_cal_expanded')==='true')localStorage.setItem('forge_cal_expanded','false');
    if(typeof buildHomeWeeklyStrip==='function')buildHomeWeeklyStrip();

    var header=document.createElement('header');header.className='forge-home-header';
    var now=new Date(),hour=now.getHours(),greeting=hour<12?'GOOD MORNING':hour<18?'GOOD AFTERNOON':'GOOD EVENING';
    header.innerHTML='<div class="forge-home-kicker">FORGE / TRAINING HQ</div><div class="forge-home-heading">'+greeting+'</div><div class="forge-home-date">'+now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</div>';
    home.insertBefore(header,hero);

    var quick=document.createElement('nav');quick.id='forgeHomeQuickActions';quick.className='forge-home-quick-actions';quick.setAttribute('aria-label','Quick access');
    quick.innerHTML='<button type="button" class="forge-home-quick-action" data-forge-dest="workout"><span aria-hidden="true">🏋️</span><span>START WORKOUT</span><b>›</b></button><button type="button" class="forge-home-quick-action" data-forge-dest="nutrition"><span aria-hidden="true">🥗</span><span>FOOD &amp; LOG</span><b>›</b></button><button type="button" class="forge-home-quick-action" data-forge-dest="recipes"><span aria-hidden="true">🍽️</span><span>RECIPES</span><b>›</b></button>';
    quick.querySelectorAll('button').forEach(function(button){if(button.getAttribute('data-forge-dest')==='workout')button.classList.add('forge-home-primary-action');else button.classList.add('forge-home-secondary-action');button.addEventListener('click',function(){var dest=button.getAttribute('data-forge-dest');if(dest==='workout'){if(typeof window.goToTodayWorkout==='function')window.goToTodayWorkout();else if(typeof window.navTo==='function')window.navTo('program','Workouts');}else if(typeof window.navTo==='function')window.navTo(dest,dest==='nutrition'?'Nutrition':'Recipes');});});
    hero.before(quick);

    // The existing weekly selector remains available, but no longer competes with Start Workout.
    var restSelect=document.getElementById('weeklyRestDaySelect'),controls=restSelect&&restSelect.parentElement?restSelect.parentElement.parentElement:null,scheduleSection=null;
    if(controls){
      controls.id='forgeHomeRestDayControls';
      scheduleSection=document.createElement('section');scheduleSection.className='forge-home-rest-day-card';
      scheduleSection.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">YOUR WEEK</div><div class="forge-home-rest-title">Rest day</div></div><span class="forge-home-rest-hint">Change any time</span></div>';
      scheduleSection.appendChild(controls);hero.after(scheduleSection);
    }

    var nutrition=document.createElement('section');nutrition.className='forge-home-nutrition-card';
    nutrition.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">NUTRITION</div><div class="forge-home-card-title">Daily targets</div></div><button type="button" class="forge-home-text-action" onclick="navTo(\'nutrition\',\'Nutrition\')">OPEN LOG ›</button></div><div class="forge-home-target-grid"><div class="forge-home-target"><span>ENERGY</span><strong id="forgeHomeTargetCalories">Set up plan</strong><small>kcal / day</small></div><div class="forge-home-target"><span>PROTEIN</span><strong id="forgeHomeTargetProtein">—</strong><small>daily target</small></div></div><p class="forge-home-note">Personal targets appear after setup.</p>';
    hero.after(nutrition);addFriendShareCard(nutrition);
    if(scheduleSection&&scheduleSection.parentNode!==hero.parentNode)hero.after(scheduleSection);
    if(typeof window.refreshWeeklyRestDayControl==='function')window.refreshWeeklyRestDayControl();
    window.forgeRefreshHomeNutritionTargets();

    var moreBtn=document.getElementById('homeMoreBtn'),more=document.getElementById('homeMoreContent');
    if(moreBtn&&more){
      moreBtn.classList.add('forge-home-more-toggle');
      moreBtn.querySelector('.more-arrow').textContent='＋';
      var moreLabel=moreBtn.querySelector('span:first-child');if(moreLabel)moreLabel.textContent='PRS · RULES · SUPPLEMENTS · TARGETS';
      moreBtn.setAttribute('aria-expanded','false');
      moreBtn.onclick=function(){var open=more.style.display!=='none';more.style.display=open?'none':'block';moreBtn.setAttribute('aria-expanded',String(!open));moreBtn.querySelector('.more-arrow').textContent=open?'＋':'−';};
      // Move infrequently used dashboard panels into the optional area without deleting their IDs or data.
      var candidates=[
        document.getElementById('forgeLegacyHomeMealPlan'),
        document.getElementById('trendSparkline')&&document.getElementById('trendSparkline').closest('div[style*="background:var(--card)"]'),
        document.getElementById('nextCheckinDate')&&document.getElementById('nextCheckinDate').closest('div[style*="background:var(--surface)"]'),
        document.getElementById('homeStatWeight')&&document.getElementById('homeStatWeight').closest('div[style*="background:var(--card)"]')
      ];
      candidates.forEach(function(node){if(node&&node.parentNode!==more){node.classList.add('forge-home-secondary-panel');more.insertBefore(node,more.firstChild);}});
      var pr=document.getElementById('homePRsCard');if(pr&&pr.parentNode!==more){var label=pr.previousElementSibling;if(label&&label.classList.contains('home-section-label'))more.insertBefore(label,more.firstChild);more.appendChild(pr);}
      var split=document.getElementById('homeWeeklySplit');
      if(split&&split.parentNode!==more){var wrap=document.createElement('section');wrap.className='forge-home-weekly-card';wrap.innerHTML='<div class="forge-home-card-head"><div><div class="forge-home-card-kicker">THE PLAN</div><div class="forge-home-card-title">Weekly split</div></div></div>';split.parentNode.insertBefore(wrap,split);wrap.appendChild(split);}
      var share=document.getElementById('forgeHomeFriendShare');if(share&&share.parentNode!==more)more.appendChild(share);
    }
    if(typeof window.renderHomeWeeklySplit==='function')window.renderHomeWeeklySplit();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initForgeHomeDashboard,{once:true});else initForgeHomeDashboard();
})();