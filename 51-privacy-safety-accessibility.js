(function(){
'use strict';
var INVITE=new URLSearchParams(location.search).get('forge')==='join';
var FRIEND_KEY='forge_friend_nutrition_profile_v1';
var OWNER_KEY='forge_nutrition_profile_v1';
function readProfile(){try{return JSON.parse(localStorage.getItem(INVITE?FRIEND_KEY:OWNER_KEY)||'null');}catch(e){return null;}}
function isTeen(){var p=readProfile();return !!(INVITE&&p&&Number(p.age)>=16&&Number(p.age)<18);}
function addPrivacyControls(){
 var panel=document.getElementById('forgePersonalNutrition'),host=document.getElementById('tab-nutrition');
 if(!panel||document.getElementById('forgePrivacyControls')||!host)return;
 var box=document.createElement('section');
 box.id='forgePrivacyControls';
 box.className='forge-privacy-controls';
 box.setAttribute('aria-labelledby','forgePrivacyTitle');
 box.innerHTML='<h3 id="forgePrivacyTitle">Privacy & profile data</h3><p>Your profile is stored in this browser on this device. FORGE does not need your name, date of birth or contact details for these estimates. Clearing this profile removes only the active FORGE nutrition profile; it does not erase workout history or other app data.</p><button type="button" id="forgeClearProfile" class="forge-profile-secondary">CLEAR THIS NUTRITION PROFILE</button><p class="forge-profile-note">FORGE uses a self-entered age and does not verify identity or age. The 16+ gate is a basic access check, not proof of age. Do not use this app as a substitute for advice from a qualified health professional.</p>';
 host.appendChild(box);
 box.querySelector('#forgeClearProfile').addEventListener('click',function(){
  if(!window.confirm('Clear only the active FORGE nutrition profile saved on this device? Workout history and other app data will remain.'))return;
  try{localStorage.removeItem(INVITE?FRIEND_KEY:OWNER_KEY);}catch(e){}
  location.reload();
 });
}
function isolateTeenInvite(){
 if(!isTeen())return;
 document.documentElement.classList.add('forge-teen-invite-mode');
 var allowed=['nav-program','nav-nutrition'];
 document.querySelectorAll('.nav-item').forEach(function(el){if(allowed.indexOf(el.id)===-1)el.hidden=true;});
 document.querySelectorAll('.section').forEach(function(el){if(el.id!=='tab-program'&&el.id!=='tab-nutrition')el.hidden=true;});
 var oldNav=window.navTo;
 if(typeof oldNav==='function'&&!oldNav.__forgeTeenGuard){
  var guarded=function(id,label){
   if(id!=='program'&&id!=='nutrition'){oldNav('nutrition','Nutrition');return;}
   return oldNav(id,label);
  };
  guarded.__forgeTeenGuard=true;
  window.navTo=guarded;
 }
 var homeCal=document.getElementById('homeMiniCal');if(homeCal)homeCal.hidden=true;
 var legacy=document.getElementById('forgeLegacyHomeMealPlan');if(legacy)legacy.hidden=true;
 var nutrition=document.getElementById('forgeNutritionTracker');if(nutrition)nutrition.hidden=true;
}
function addTeenNavigation(){
 if(!isTeen())return;
 var guide=document.getElementById('forgeTeenTrainingGuide');
 if(guide&&!guide.querySelector('[data-forge-teen-home]')){
  var back=document.createElement('button');back.type='button';back.className='forge-profile-secondary';back.dataset.forgeTeenHome='1';back.textContent='BACK TO MY FOUNDATIONS';back.addEventListener('click',function(){window.navTo('nutrition','Nutrition');});guide.appendChild(back);
 }
 var output=document.getElementById('forgeProfileOutput');
 if(output&&!output.querySelector('[data-forge-teen-program]')){
  var open=document.createElement('button');open.type='button';open.className='forge-profile-primary';open.dataset.forgeTeenProgram='1';open.textContent='OPEN BEGINNER PROGRAMME';open.addEventListener('click',function(){window.navTo('program','Workouts');});output.appendChild(open);
 }
}
function init(){
 addPrivacyControls();
 isolateTeenInvite();
 addTeenNavigation();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
var observer=new MutationObserver(function(){if(document.getElementById('forgePersonalNutrition'))addPrivacyControls();if(isTeen()){isolateTeenInvite();addTeenNavigation();}});
if(document.documentElement)observer.observe(document.documentElement,{childList:true,subtree:true});
})();