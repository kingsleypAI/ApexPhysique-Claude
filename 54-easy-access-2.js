/* FORGE Easy Access 2.0 — friend-first onboarding and guided training.
   Invite-only presentation layer. Existing profile validation, age gates and storage remain authoritative. */
(function(){
 'use strict';
 var invite=new URLSearchParams(location.search).get('forge')==='join';
 function node(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html!==undefined)n.innerHTML=html;return n;}
 function nav(id,label){if(typeof window.navTo==='function')window.navTo(id,label);}
 function setupInvite(){
  if(!invite)return;
  var panel=document.getElementById('forgePersonalNutrition'),form=document.getElementById('forgeProfileForm');
  if(!panel||!form||document.getElementById('forgeInviteWelcome'))return;
  var welcome=node('section','forge-invite-welcome','<div class="forge-invite-eyebrow">WELCOME TO FORGE</div><h2>Your training, made simple.</h2><p>Set up your own profile, then we’ll take you straight to your first workout. You can change your preferences later.</p><div class="forge-invite-steps"><span><b>01</b> Set up your profile</span><span><b>02</b> Open today’s workout</span><span><b>03</b> Tap <strong>VIEW DEMO</strong> to learn each exercise</span></div><button type="button" class="forge-invite-primary" id="forgeInviteBegin">SET UP MY PROFILE <span>→</span></button>');
  welcome.id='forgeInviteWelcome';panel.insertBefore(welcome,form);
  var grid=form.querySelector('.forge-profile-form-grid');
  if(grid&&!grid.querySelector('.forge-invite-optional')){
   var details=node('details','forge-invite-optional','<summary>OPTIONAL PREFERENCES <span>Change these if you want</span></summary>');
   ['sex','goalWeight','activity','goal','diet','budget'].forEach(function(name){
    var field=form.elements[name],label=field&&field.closest('label');
    if(label){if(name==='sex')field.value='male';details.appendChild(label);}
   });
   grid.appendChild(details);
  }
  welcome.querySelector('#forgeInviteBegin').addEventListener('click',function(){var saved=typeof window.forgeGetNutritionProfile==='function'?window.forgeGetNutritionProfile():null;if(saved){nav('program','Workouts');return;}form.scrollIntoView({behavior:'smooth',block:'start'});var age=form.elements.age;if(age)age.focus({preventScroll:true});});
  var age=form.elements.age;
  if(age){
   age.setAttribute('aria-describedby','forgeInviteAgeHelp');
   var help=node('small','forge-invite-field-help','FORGE is for ages 16+. People aged 16–17 receive a separate beginner experience without weight-loss or calorie targets.');
   help.id='forgeInviteAgeHelp';age.closest('label')?.appendChild(help);
  }
  form.addEventListener('submit',function(){
   setTimeout(function(){
    if(!form.hidden)return;
    var profile=typeof window.forgeGetNutritionProfile==='function'?window.forgeGetNutritionProfile():null;
    if(!profile)return;
    welcome.innerHTML='<div class="forge-invite-eyebrow">YOU’RE ALL SET</div><h2>Your FORGE profile is ready.</h2><p>Your profile is separate from the person who invited you. Let’s get you into your programme.</p><div class="forge-invite-complete"><span>✓</span><div><strong>Profile saved on this device</strong><small>Your details and plan stay in this browser.</small></div></div><button type="button" class="forge-invite-primary" id="forgeInviteStart">GO TO MY PROGRAMME <span>→</span></button>';
    welcome.querySelector('#forgeInviteStart').addEventListener('click',function(){nav('program','Workouts');setTimeout(function(){var first=document.querySelector('#tab-program .wcard');if(first){first.scrollIntoView({behavior:'smooth',block:'start'});}},150);});
   },0);
  });
  var existing=typeof window.forgeGetNutritionProfile==='function'?window.forgeGetNutritionProfile():null;
  if(existing){
   welcome.querySelector('h2').textContent='Welcome back to FORGE.';
   welcome.querySelector('p').textContent='Your profile is ready. Head straight to your programme or review your setup.';
   welcome.querySelector('.forge-invite-steps').hidden=true;
   welcome.querySelector('#forgeInviteBegin').textContent='OPEN MY PROGRAMME →';
  }
 }
 function enhanceNextExercise(){
  var cards=Array.prototype.slice.call(document.querySelectorAll('#tab-program .wcard'));
  cards.forEach(function(card,index){
   var body=card.querySelector('.wbody');if(!body||body.querySelector('.forge-next-exercise'))return;
   var next=cards[index+1];if(!next)return;
   var button=node('button','forge-next-exercise','NEXT EXERCISE <span aria-hidden="true">→</span>');
   button.type='button';button.addEventListener('click',function(){
    if(!next.classList.contains('open')&&typeof window.toggleCard==='function')window.toggleCard(next);
    next.scrollIntoView({behavior:'smooth',block:'start'});
   });
   body.appendChild(button);
  });
 }
 function addWorkoutProgress(){
  var host=document.getElementById('tab-program');if(!host||host.querySelector('.forge-workout-howto')||document.getElementById('forgeEasyWorkoutGuide')||localStorage.getItem('forge_easy_access_help_dismissed_v1')==='true')return;
  var guide=node('aside','forge-workout-howto','<span aria-hidden="true">ⓘ</span><div><strong>First time here?</strong><p>Each exercise is a card. Tap <b>VIEW DEMO</b> to open it and find the video, coaching tips and logging controls. Use <b>NEXT EXERCISE</b> to move through your session.</p></div>');
  var header=host.querySelector('#todayWorkoutHeader');if(header)header.insertAdjacentElement('afterend',guide);
 }
 function init(){setupInvite();addWorkoutProgress();enhanceNextExercise();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 var observer=new MutationObserver(function(){if(invite)setupInvite();enhanceNextExercise();});
 if(document.documentElement)observer.observe(document.documentElement,{childList:true,subtree:true});
})();
