/* FORGE persistent bottom navigation and More hub. */
(function(){
 'use strict';
 var items=[
  {id:'schedule',label:'Home',icon:'<i class="fa-solid fa-house" aria-hidden="true"></i>'},
  {id:'program',label:'Workouts',icon:'<i class="fa-solid fa-dumbbell" aria-hidden="true"></i>'},
  {id:'nutrition',label:'Nutrition',icon:'<i class="fa-solid fa-utensils" aria-hidden="true"></i>'},
  {id:'shopping',label:'Shopping',icon:'<i class="fa-solid fa-basket-shopping" aria-hidden="true"></i>'},
  {id:'more',label:'More',icon:'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}
 ];
 var secondary=['recipes','timer','tracking','calories','next','deload','strava'];
 function current(){var el=document.querySelector('.section.active');return el?el.id.replace('tab-',''):'schedule';}
 function sync(){
  var id=current();
  document.querySelectorAll('#forge-bottom-nav button').forEach(function(b){
   var target=b.dataset.target,selected=target===id||(target==='more'&&secondary.indexOf(id)!==-1);
   b.setAttribute('aria-current',selected?'page':'false');
  });
 }
 function makeMore(){
  if(document.getElementById('tab-more'))return;
  var more=document.createElement('section');more.id='tab-more';more.className='section forge-more-screen';
  more.innerHTML='<div class="forge-more-heading"><div class="forge-more-kicker">FORGE</div><h1>More</h1><p>Extra tools and app controls.</p></div>'+
   '<div class="forge-more-grid">'+
    '<button type="button" data-more-action="recipes"><span class="forge-more-icon"><i class="fa-solid fa-book-open" aria-hidden="true"></i></span><b>Recipes</b><small>Meal ideas and preparation</small></button>'+
    '<button type="button" data-more-action="timer"><span class="forge-more-icon"><i class="fa-solid fa-stopwatch" aria-hidden="true"></i></span><b>Rest timer</b><small>Set and manage workout rests</small></button>'+
    '<button type="button" data-more-action="settings" aria-controls="forgeMoreSettings" aria-expanded="false"><span class="forge-more-icon"><i class="fa-solid fa-gear" aria-hidden="true"></i></span><b>Settings & profile</b><small>Personalisation, privacy and age information</small></button>'+
    '<div class="forge-more-backup"><b>Data backup</b><small>Keep a copy of your workouts, check-ins and app data.</small><div><button type="button" data-more-action="export">Export backup</button><button type="button" data-more-action="import">Import backup</button></div></div>'+
   '</div>'+
   '<section id="forgeMoreSettings" class="forge-more-settings" aria-labelledby="forgeMoreSettingsTitle" hidden><div class="forge-more-kicker">YOUR FORGE SETUP</div><h2 id="forgeMoreSettingsTitle">Settings & personalisation</h2><p>Your profile and app records are saved in this browser on this device. You can update your nutrition profile or review the privacy controls below.</p><div class="forge-more-settings-actions"><button type="button" data-more-action="profile">EDIT PERSONAL PROFILE <span>›</span></button><button type="button" data-more-action="privacy">PRIVACY & AGE INFORMATION <span>›</span></button></div><div class="forge-more-age-note"><b>Access and age guidance</b><p>FORGE is intended for ages 16+. Age is entered by the user and is not independently verified. Ages 16–17 use a supervised beginner pathway and do not receive calorie, protein, weight-loss or bulking targets.</p></div></section>';
  var nav=document.getElementById('forge-bottom-nav');
  document.body.insertBefore(more,nav||null);
  more.addEventListener('click',function(e){
   var b=e.target.closest('[data-more-action]');if(!b)return;
   var action=b.dataset.moreAction;
   if(action==='recipes'||action==='timer'){if(typeof window.navTo==='function')window.navTo(action,action==='recipes'?'Recipes':'Timer');}
   else if(action==='settings'){var panel=document.getElementById('forgeMoreSettings'),opening=!!(panel&&panel.hidden);if(panel){panel.hidden=!opening;b.setAttribute('aria-expanded',String(opening));if(opening)panel.scrollIntoView({behavior:'smooth',block:'nearest'});}}
   else if(action==='profile'||action==='privacy'){if(typeof window.navTo==='function')window.navTo('nutrition','Nutrition');window.setTimeout(function(){var target=action==='profile'?document.getElementById('forgePersonalNutrition'):document.getElementById('forgePrivacyControls');if(action==='profile'){var form=document.getElementById('forgeProfileForm');if(form)form.hidden=false;}if(target){target.scrollIntoView({behavior:'smooth',block:'start'});if(action==='profile'){var age=target.querySelector('input[name="age"]');if(age)age.focus();}}},140);}
   else if(action==='export'){if(typeof window.exportData==='function')window.exportData();}
   else if(action==='import'){if(typeof window.importData==='function')window.importData();}
  });
 }
 function init(){
  makeMore();
  if(document.getElementById('forge-bottom-nav'))return;
  var nav=document.createElement('nav');nav.id='forge-bottom-nav';nav.setAttribute('aria-label','Primary navigation');
  nav.innerHTML=items.map(function(x){return '<button type="button" data-target="'+x.id+'" aria-label="'+x.label+'"><span class="forge-nav-icon" aria-hidden="true">'+x.icon+'</span><span>'+x.label+'</span></button>';}).join('');
  nav.addEventListener('click',function(e){
   var b=e.target.closest('button[data-target]');if(!b)return;
   if(typeof window.navTo==='function')window.navTo(b.dataset.target,b.dataset.target);
   sync();
  });
  document.body.appendChild(nav);
  if(typeof window.navTo==='function'&&!window.navTo.__forgeShellWrapped){
   var old=window.navTo;var wrapped=function(){var r=old.apply(this,arguments);sync();return r;};
   wrapped.__forgeShellWrapped=true;window.navTo=wrapped;
  }
  sync();document.addEventListener('visibilitychange',function(){if(!document.hidden)sync();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
