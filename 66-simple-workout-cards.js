/* FORGE simple nested exercise cards — presentation only; preserves all stored logs. */
(function(){
 'use strict';
 var TIPS={
  'Dumbbell Bench Press':'Lower to chest, then press up.',
  'Incline DB Press':'Keep the bench slightly tilted and press up.',
  'Overhead Press':'Press overhead without leaning back.',
  'Cable Lateral Raise':'Raise your arms out to the sides.',
  'Cable Fly':'Bring your hands together in front of your chest.',
  'Cable Tricep Pushdown':'Keep elbows by your sides and push down.',
  'Farmer’s Carry':'Stand tall and walk with the weights.',
  'Farmer\'s Carry':'Stand tall and walk with the weights.',
  'Chest-Supported T-Bar Row':'Pull towards your lower chest.',
  'Assisted Pull-Up':'Pull your chest towards the handles.',
  'Cable Face Pull':'Pull towards your face with elbows out.',
  'Barbell Curl':'Keep elbows still and curl the bar up.',
  'DB Shrugs':'Lift your shoulders, pause, then lower.',
  'Reverse Barbell Curl':'Keep wrists straight as you curl.',
  'Goblet Squat':'Sit down between your knees, then stand.',
  'Romanian Deadlift':'Push hips back and keep the weights close.',
  'Leg Press':'Lower until comfortable, then push through your feet.',
  'Standing Calf Raise':'Rise onto your toes, then lower slowly.',
  'Hanging Knee Raises':'Lift your knees, then lower with control.',
  'Wrist Curl':'Move your wrists; keep your forearms supported.',
  'Dips':'Lower under control, then push back up.',
  'Overhead Tricep Extension':'Bend elbows to lower the weight behind your head.',
  'Plate Pinch Hold':'Pinch the plates and hold them steady.',
  'Lat Pulldown':'Pull the bar towards your upper chest.',
  'Hammer Curl':'Curl with palms facing each other.',
  'Dead Hang':'Hang from the bar with relaxed shoulders.',
  'Leg Extension':'Straighten your knees, then lower slowly.',
  'Leg Curl':'Bring your heels towards your body.',
  'Decline Bench Crunch':'Curl your shoulders up, then lower.'
 };
 function nameOf(card){var n=card.querySelector('.wname');return n?(n.textContent||'').trim():'';}
 function simplify(card){
  if(card.dataset.forgeSimpleCard==='true')return;
  var head=card.querySelector('.whead'),body=card.querySelector('.wbody'),name=nameOf(card);
  if(!head||!body||!name||/post-session cardio/i.test(name))return;
  // Exactly one demo, inside the expanded card. Remove any header-level demo.
  head.querySelectorAll('.forge-ex-demo,.forge-ex-video-link,a[aria-label*="demonstration"]').forEach(function(el){el.remove();});
  var links=Array.from(body.querySelectorAll('.forge-ex-video-link,a[onclick*="openYT("]'));
  var link=links.shift();
  links.forEach(function(el){el.remove();});
  if(!link){
   link=document.createElement('a');
   link.href='https://www.youtube.com/results?search_query='+encodeURIComponent(name+' exercise tutorial');
   link.target='_blank';link.rel='noopener noreferrer';link.textContent='WATCH DEMO ↗';
  }
  link.classList.add('forge-simple-demo');
  link.textContent='WATCH DEMO ↗';
  link.setAttribute('aria-label','Watch '+name+' demo');
  if(link.tagName==='A'){link.target='_blank';link.rel='noopener noreferrer';}
  var cue=body.querySelector('.wtip');
  if(cue){
   cue.textContent=TIPS[name]||'Use a steady movement and stay in control.';
   cue.classList.add('forge-simple-tip');
   var details=cue.closest('details');if(details)details.replaceWith(cue);
  }else{
   cue=document.createElement('p');cue.className='wtip forge-simple-tip';cue.textContent=TIPS[name]||'Use a steady movement and stay in control.';
  }
  // Keep the exercise target, weight entry and one completion tick. Hide extras.
  body.querySelectorAll('.ex-prog,.forge-progression-drawer,.forge-progression-panel,.forge-log-hint,.ex-weight-pr,.ex-weight-history,.forge-reps-field,.forge-rep-required').forEach(function(el){el.remove();});
  var rep=body.querySelector('.forge-reps-field');if(rep)rep.remove();
  var log=body.querySelector('.ex-weight-log');
  if(log){
   var label=log.querySelector('.ex-weight-label');if(label)label.textContent='YOUR WEIGHT (KG)';
   var save=log.querySelector('.ex-weight-save');if(save)save.textContent='SAVE WEIGHT';
   log.querySelectorAll('.wl-step').forEach(function(b){b.remove();});
   var input=log.querySelector('.ex-weight-input');if(input)input.placeholder='Enter kg';
  }
  var anchor=body.querySelector('.forge-simple-demo');
  if(anchor)anchor.remove();
  // Put demo first, then one short tip, then weight logging.
  body.insertBefore(link,body.firstChild);
  if(cue)body.insertBefore(cue,link.nextSibling);
  card.dataset.forgeSimpleCard='true';
 }
 function run(){
  document.querySelectorAll('#tab-program .wcard').forEach(simplify);
  var dock=document.getElementById('forgeNextDock');if(dock)dock.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 var host=document.getElementById('tab-program');
 if(host&&window.MutationObserver){var queued=false;new MutationObserver(function(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;run();});}).observe(host,{childList:true,subtree:true});}
})();
