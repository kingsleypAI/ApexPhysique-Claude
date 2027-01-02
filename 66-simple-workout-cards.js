/* FORGE Option A: clean nested exercise cards. Keeps the existing tick and weight logger. */
(function(){
 'use strict';
 var TIPS={
  'Dumbbell Bench Press':'Lower the dumbbells to your chest, then press up.',
  'Incline DB Press':'Keep the bench slightly tilted and press up.',
  'Overhead Press':'Press overhead without leaning back.',
  'Cable Lateral Raise':'Raise the handles out to your sides.',
  'Cable Fly':'Bring your hands together in front of your chest.',
  'Cable Tricep Pushdown':'Keep your elbows by your sides and push down.',
  "Farmer's Carry":'Stand tall and walk with the weights.',
  'Farmer’s Carry':'Stand tall and walk with the weights.',
  'Chest-Supported T-Bar Row':'Pull the handle towards your lower chest.',
  'Assisted Pull-Up':'Pull your chest towards the handles.',
  'Cable Face Pull':'Pull the rope towards your face.',
  'Barbell Curl':'Keep your elbows still and curl the bar.',
  'DB Shrugs':'Lift your shoulders, pause, then lower.',
  'Reverse Barbell Curl':'Keep your wrists straight as you curl.',
  'Goblet Squat':'Sit down between your knees, then stand.',
  'Romanian Deadlift':'Push your hips back and keep the weights close.',
  'Leg Press':'Lower the platform, then push it away.',
  'Standing Calf Raise':'Rise onto your toes, then lower.',
  'Hanging Knee Raises':'Lift your knees, then lower slowly.',
  'Wrist Curl':'Rest your forearms and move your wrists.',
  'Dips':'Lower under control, then push back up.',
  'Overhead Tricep Extension':'Bend your elbows to lower the weight behind your head.',
  'Plate Pinch Hold':'Pinch the plates and hold them steady.',
  'Lat Pulldown':'Pull the bar towards your upper chest.',
  'Hammer Curl':'Curl with your palms facing each other.',
  'Dead Hang':'Hang from the bar and keep your body still.',
  'Leg Extension':'Straighten your knees, then lower slowly.',
  'Leg Curl':'Bring your heels towards your body.',
  'Decline Bench Crunch':'Curl your shoulders up, then lower.'
 };
 function exerciseName(card){var el=card.querySelector('.wname');return el?(el.textContent||'').trim():'';}
 function makeDemo(name){
  var a=document.createElement('a');
  a.className='forge-simple-demo';
  a.href='https://www.youtube.com/results?search_query='+encodeURIComponent(name+' exercise tutorial proper form');
  a.target='_blank';a.rel='noopener noreferrer';
  a.textContent='WATCH DEMO ↗';
  a.setAttribute('aria-label','Find a '+name+' exercise demonstration on YouTube');
  return a;
 }
 function simplify(card){
  if(card.dataset.forgeSimpleCard==='true')return;
  var head=card.querySelector('.whead'),body=card.querySelector('.wbody'),name=exerciseName(card);
  if(!head||!body||!name||/post-session cardio/i.test(name))return;

  // Keep the existing completion tick, but remove any extra header demo controls.
  head.querySelectorAll('.forge-ex-demo,.forge-ex-video-link,a[aria-label*="demonstration"]').forEach(function(el){el.remove();});
  var tick=head.querySelector('.ex-tick');
  if(tick)tick.style.marginLeft='auto';

  // Preserve the real logger node and its existing event handlers/storage.
  var log=body.querySelector('.ex-weight-log');
  if(log){
   var label=log.querySelector('.ex-weight-label');
   if(label)label.textContent='YOUR WEIGHT (KG)';
   var input=log.querySelector('.ex-weight-input');
   if(input)input.placeholder='Enter kg';
   log.querySelectorAll('.wl-step,.ex-weight-pr,.ex-weight-history,.forge-rep-picker,.forge-reps-field,.forge-rep-required').forEach(function(el){el.remove();});
   var save=log.querySelector('.ex-weight-save');
   if(save)save.textContent='SAVE';
   var row=log.querySelector('.ex-weight-input-row');
   if(row&&save&&save.parentNode!==row)row.appendChild(save);
   log.querySelectorAll('.ex-weight-history,.ex-weight-pr').forEach(function(el){el.remove();});
  }

  // Rebuild the expanded area from only the useful items; discard old jargon/panels.
  body.replaceChildren();
  body.appendChild(makeDemo(name));
  var tip=document.createElement('p');
  tip.className='forge-simple-tip';
  tip.textContent=TIPS[name]||'Use a steady movement and stay in control.';
  body.appendChild(tip);
  if(log)body.appendChild(log);
  card.dataset.forgeSimpleCard='true';
 }
 function run(){
  document.querySelectorAll('#tab-program .wcard').forEach(simplify);
  var dock=document.getElementById('forgeNextDock');if(dock)dock.remove();
  document.querySelectorAll('#tab-program .forge-next-dock,#tab-program .forge-next-panel,#tab-program .forge-next-card,#tab-program .forge-next-btn,#tab-program .forge-next-label').forEach(function(el){el.remove();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 var host=document.getElementById('tab-program');
 if(host&&window.MutationObserver){
  var queued=false;
  new MutationObserver(function(){
   if(queued)return;queued=true;
   requestAnimationFrame(function(){queued=false;run();});
  }).observe(host,{childList:true,subtree:true});
 }
})();
