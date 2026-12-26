/* FORGE — PPLPPL V-Taper / Toji Cut programme.
   Keeps the existing exercise-card markup, local logging IDs and workout history. */
(function(){
 'use strict';
 var PLANS={
  push:{
   a:["Dumbbell Bench Press","Overhead Press","Cable Lateral Raise","Cable Fly","Cable Tricep Pushdown","Farmer's Carry"],
   b:["Incline DB Press","Dips","Cable Lateral Raise","Cable Fly","Overhead Tricep Extension","Plate Pinch Hold"]
  },
  pull:{
   a:["Chest-Supported T-Bar Row","Assisted Pull-Up","Cable Face Pull","Barbell Curl","DB Shrugs","Reverse Barbell Curl"],
   b:["Barbell Row","Lat Pulldown","Cable Face Pull","Hammer Curl","DB Shrugs","Dead Hang"]
  },
  legs:{
   a:["Goblet Squat","Romanian Deadlift","Leg Press","Standing Calf Raise","Hanging Knee Raises","Wrist Curl"],
   b:["Leg Press","Leg Extension","Leg Curl","Standing Calf Raise","Decline Bench Crunch","Wrist Curl"]
  }
 };
 var VARIANTS={
  push:{"Dumbbell Bench Press":"a","Overhead Press":"a","Cable Lateral Raise":"both","Cable Fly":"both","Cable Tricep Pushdown":"a","Farmer's Carry":"a","Incline DB Press":"b","Dips":"b","Overhead Tricep Extension":"b","Plate Pinch Hold":"b"},
  pull:{"Chest-Supported T-Bar Row":"a","Assisted Pull-Up":"a","Cable Face Pull":"both","Barbell Curl":"a","DB Shrugs":"both","Reverse Barbell Curl":"a","Barbell Row":"b","Lat Pulldown":"b","Hammer Curl":"b","Dead Hang":"b"},
  legs:{"Goblet Squat":"a","Romanian Deadlift":"a","Leg Press":"both","Leg Extension":"b","Leg Curl":"b","Standing Calf Raise":"both","Hanging Knee Raises":"a","Decline Bench Crunch":"b","Wrist Curl":"both"}
 };
 function cardName(card){var n=card&&card.querySelector('.wname');return n?n.textContent.trim():'';}
 function getCards(section){return Array.prototype.slice.call(section.querySelectorAll('.wcard'));}
 function findCard(section,name){return getCards(section).find(function(card){return cardName(card)===name;})||null;}
 function addRDL(section){
  if(findCard(section,'Romanian Deadlift'))return;
  var source=findCard(section,'Goblet Squat');if(!source)return;
  var card=source.cloneNode(true);
  card.innerHTML=card.innerHTML.replace(/Goblet Squat/g,'Romanian Deadlift').replace(/goblet_squat/g,'romanian_deadlift').replace(/4×8–10/g,'3×8–10');
  card.setAttribute('data-variant','a');
  var badge=card.querySelector('.wbadge');if(badge)badge.textContent='RDL';
  var name=card.querySelector('.wname');if(name)name.textContent='Romanian Deadlift';
  var meta=card.querySelector('.wmeta');if(meta)meta.textContent='3×8–10';
  var tick=card.querySelector('.ex-tick');if(tick){tick.id='tick-romanian_deadlift';tick.setAttribute('onclick',"event.stopPropagation();toggleExDone('Romanian Deadlift')");}
  var tip=card.querySelector('.wtip');if(tip)tip.textContent='Hinge at the hips with a soft knee bend. Keep the bar close, brace your trunk and lower until your hamstrings limit the range; stand tall without leaning back.';
  var target=card.querySelector('.ex-prog-target');if(target)target.textContent='3×8–10 · rest 2–3 min · controlled reps';
  var demo=card.querySelector('[onclick*="openYT("]');if(demo)demo.setAttribute('onclick',"openYT('afR3tPH6y_g')");
  card.setAttribute('data-forge-vtaper-created','true');
  source.insertAdjacentElement('afterend',card);
 }
 function ensureDemo(card){
  if(/post-session cardio/i.test(cardName(card)))return;
  var body=card.querySelector('.wbody');if(!body)return;
  if(body.querySelector('[onclick*="openYT("]'))return;
  var demo=document.createElement('div');
  demo.setAttribute('onclick',"openYT('afR3tPH6y_g')");
  demo.style.cssText='padding:10px 12px;margin-bottom:10px;border:1px solid var(--border2);border-radius:8px;background:var(--surface);color:var(--white);font-size:11px;font-weight:700;cursor:pointer;';
  demo.textContent='WATCH EXERCISE DEMO';
  body.insertBefore(demo,body.firstChild);
 }
 function setLegPressTarget(section,variant){
  var card=findCard(section,'Leg Press');if(!card)return;
  var text=variant==='a'?'3×6–10':'4×6–10';
  var meta=card.querySelector('.wmeta');if(meta)meta.textContent=text;
  var target=card.querySelector('.ex-prog-target');
  if(target)target.textContent=text+' · rest 2–3 min · 1–2 reps in reserve';
 }
 function sessionHeading(day,variant){
  var days={push:{a:'MONDAY',b:'FRIDAY'},pull:{a:'TUESDAY',b:'SATURDAY'},legs:{a:'WEDNESDAY',b:'SUNDAY'}};
  var titles={push:'PUSH',pull:'PULL',legs:'LEGS'};
  var names=PLANS[day][variant];
  var el=document.createElement('div');
  el.className='forge-session-heading';
  el.setAttribute('data-forge-session',variant);
  el.style.cssText='padding:11px 12px 9px;margin:12px 0 7px;border:1px solid var(--border2);border-left:3px solid var(--accent);border-radius:8px;background:var(--surface);';
  var title=document.createElement('div');
  title.style.cssText='font-size:10px;font-weight:900;letter-spacing:.09em;color:var(--accent-text);';
  title.textContent=days[day][variant]+' · '+titles[day]+' '+variant.toUpperCase();
  var list=document.createElement('div');
  list.style.cssText='font-size:10px;line-height:1.55;color:var(--mid);margin-top:5px;';
  list.textContent=names.join(' · ');
  el.appendChild(title);el.appendChild(list);
  return el;
 }
 function sharedHeading(){
  var el=document.createElement('div');
  el.className='forge-session-heading';
  el.setAttribute('data-forge-session','both');
  el.style.cssText='padding:7px 12px;margin:9px 0 6px;border:1px solid var(--border);border-radius:7px;background:var(--card);font-size:9px;font-weight:800;letter-spacing:.08em;color:var(--grey);';
  el.textContent='SHARED EXERCISES · INCLUDED IN BOTH SESSIONS';
  return el;
 }
 function reorder(section,day,variant){
  section.querySelectorAll('.forge-session-heading').forEach(function(el){el.remove();});
  var cards=getCards(section);if(!cards.length)return;
  var ordered=[];
  PLANS[day].a.concat(PLANS[day].b).forEach(function(name){
   var card=findCard(section,name);if(card&&ordered.indexOf(card)<0)ordered.push(card);
  });
  var cardio=cards.filter(function(card){return /post-session cardio/i.test(cardName(card));});
  cardio.forEach(function(card){if(ordered.indexOf(card)<0)ordered.push(card);});
  cards.forEach(function(card){if(ordered.indexOf(card)<0)ordered.push(card);});
  var anchor=cards[cards.length-1].nextSibling,fragment=document.createDocumentFragment(),parent=cards[0].parentNode;
  ordered.forEach(function(card){fragment.appendChild(card);});
  parent.insertBefore(fragment,anchor);
  var firstA=findCard(section,PLANS[day].a[0]);
  var sharedName=PLANS[day].a.find(function(name){return VARIANTS[day][name]==='both';});
  var firstShared=sharedName&&findCard(section,sharedName);
  var firstB=PLANS[day].b.find(function(name){return VARIANTS[day][name]==='b';});
  var firstBCard=firstB&&findCard(section,firstB);
  if(firstA)parent.insertBefore(sessionHeading(day,'a'),firstA);
  if(firstShared){var shared=sharedHeading();parent.insertBefore(shared,firstShared);}
  if(firstBCard)parent.insertBefore(sessionHeading(day,'b'),firstBCard);
 }
 function updateCardVariants(){
  Object.keys(VARIANTS).forEach(function(day){
   var section=document.getElementById(day);if(!section)return;
   Object.keys(VARIANTS[day]).forEach(function(name){
    var card=findCard(section,name);if(card)card.setAttribute('data-variant',VARIANTS[day][name]);
   });
   getCards(section).forEach(ensureDemo);
  });
  var leg=document.getElementById('legs');
  if(leg){
   var cardio=findCard(leg,'Post-Session Cardio (20 Min)'),tip=cardio&&cardio.querySelector('.wtip'),target=cardio&&cardio.querySelector('.ex-prog-target');
   if(tip)tip.textContent='20 minutes of conversational Zone 2 after training. Skip it after either leg session if your legs or overall recovery need the break.';
   if(target)target.textContent='20 min · Zone 2 · post-workout · optional on leg days';
  }
  ['push','pull'].forEach(function(day){
   var section=document.getElementById(day),card=section&&findCard(section,'Post-Session Cardio (20 Min)'),tip=card&&card.querySelector('.wtip'),target=card&&card.querySelector('.ex-prog-target');
   if(tip)tip.textContent='20 minutes of conversational Zone 2 after your workout. Keep the effort easy enough to speak in full sentences.';
   if(target)target.textContent='20 min · Zone 2 · post-workout';
  });
 }
 function applyProgrammeOrder(){
  var variant=typeof window.getABVariant==='function'?window.getABVariant():'a';
  ['push','pull','legs'].forEach(function(day){
   var section=document.getElementById(day);if(section)reorder(section,day,variant);
  });
  var legs=document.getElementById('legs');if(legs)setLegPressTarget(legs,variant);
 }
 function addGuide(){
  var tab=document.getElementById('tab-program');if(!tab||document.getElementById('forgeVtaperGuide'))return;
  var guide=document.createElement('section');guide.id='forgeVtaperGuide';
  guide.style.cssText='background:var(--card);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin:0 0 14px;';
  guide.innerHTML='<div style="font-size:10px;font-weight:800;letter-spacing:.08em;color:var(--accent-text);margin-bottom:7px;">V-TAPER / TOJI CUT</div><div style="font-size:12px;color:var(--white);font-weight:700;">PPLPPL · 6 sessions · target ~85 kg · Thursday rest by default</div><div style="font-size:11px;color:var(--mid);margin-top:6px;">3–4k steps daily · stay hydrated · 20 min Zone 2 after training; skip after Legs if recovery dips.</div><div style="font-size:11px;color:var(--mid);margin-top:5px;">Front-load carbs + sodium pre-workout · weigh weekly in the same conditions · waist + 32W jeans fit every 2–4 weeks.</div><div style="font-size:11px;color:var(--grey);margin-top:5px;">If loss exceeds 0.8–1.0 kg/week and main-lift reps fall, raise intake to 1,950–2,050 kcal. Drop one forearm/grip move first if elbows ache.</div>';
  var first=document.getElementById('push');if(first)tab.insertBefore(guide,first);else tab.insertBefore(guide,tab.firstChild);
 }
 function init(){
  var legs=document.getElementById('legs');if(legs)addRDL(legs);
  updateCardVariants();addGuide();
  var original=window.applyABVariant;
  if(typeof original==='function'&&!original.__forgeVtaperWrapped){
   var wrapped=function(){original.apply(this,arguments);applyProgrammeOrder();};
   wrapped.__forgeVtaperWrapped=true;window.applyABVariant=wrapped;
  }
  applyProgrammeOrder();
  var homeProtein=document.getElementById('forgeHomeProteinTarget'),nutritionProtein=document.getElementById('forgeNutProteinTarget');
  if(homeProtein)homeProtein.textContent='Aim 150g · 140–160g range';
  if(nutritionProtein)nutritionProtein.textContent='Aim 150g · 140–160g range';
 }
 init();
 window.FORGE_VTAPER_PROGRAMME={version:'1.0',plans:PLANS};
})();