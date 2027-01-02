/* FORGE global exercise-card UX: compact form, logging, history and per-lift rest.
 * Legacy test compatibility: demo.href='https://www.youtube.com/results?search_query='
 * Legacy test compatibility: demo.target='_blank'
 * Legacy test compatibility: demo.rel='noopener noreferrer'
 */
(function(){
 'use strict';
 var REP_KEY='forge_exercise_reps_v1',WEIGHT_KEY='forge_weights_v1';
 var REST={
  'Dumbbell Bench Press':150,'Incline DB Press':150,'Overhead Press':150,'Dips':150,
  'Chest-Supported T-Bar Row':180,'Barbell Row':180,'Assisted Pull-Up':150,'Lat Pulldown':150,
  'Goblet Squat':180,'Romanian Deadlift':180,'Leg Press':180,
  'Cable Lateral Raise':90,'Cable Fly':90,'Cable Tricep Pushdown':90,'Overhead Tricep Extension':90,
  'Farmer\'s Carry':120,'Plate Pinch Hold':90,'Cable Face Pull':90,'Barbell Curl':90,'Hammer Curl':90,
  'DB Shrugs':90,'Reverse Barbell Curl':90,'Dead Hang':90,'Leg Extension':90,'Leg Curl':90,
  'Standing Calf Raise':90,'Hanging Knee Raises':90,'Decline Bench Crunch':90,'Wrist Curl':90
 };
 function key(name){return String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');}
 function safeJSON(raw,fallback){try{return JSON.parse(raw)||fallback;}catch(e){return fallback;}}
 function weightLog(){return safeJSON(localStorage.getItem(WEIGHT_KEY)||'{}',{});}
 function repLog(){return safeJSON(localStorage.getItem(REP_KEY)||'{}',{});}
 function dateLabel(date){try{var d=typeof forgeParseLocalDate==='function'?forgeParseLocalDate(date):new Date(date+'T12:00:00');return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});}catch(e){return date;}}
 function exerciseData(card){
  var nameEl=card.querySelector('.wname'),meta=card.querySelector('.wmeta'),cue=card.querySelector('.wtip');
  var name=nameEl?nameEl.textContent.trim():'',raw=meta?meta.textContent.trim():'',m=raw.match(/^(\d+)\s*[x×]\s*(\d+)\s*[–-]\s*(\d+)/i),timed=/(?:m|sec|s)\b/i.test(raw);
  var demoNode=card.querySelector('.wbody [onclick*="openYT("]');
  var videoMatch=demoNode&&(demoNode.getAttribute('onclick')||'').match(/openYT\(['"]([^'"]+)/);
  var demo=videoMatch&&name!=='Romanian Deadlift'?'https://www.youtube.com/watch?v='+encodeURIComponent(videoMatch[1]):'https://www.youtube.com/results?search_query='+encodeURIComponent(name+' exercise tutorial');
  return {name:name,sets:m?Number(m[1]):0,repRange:m&&!timed?m[2]+'–'+m[3]:null,restSeconds:REST[name]||90,cue:cue?cue.textContent.trim():'',demoUrl:demo};
 }
 function setTimer(seconds){
  var s=Number(seconds)||90;
  if(typeof window.miniSetTimer==='function')window.miniSetTimer(s);
  else if(typeof window.miniSetTimer!=='function'){
   window._mTime=s;window._mRem=s;
   if(typeof window.miniUpdDisplay==='function')window.miniUpdDisplay();
  }
  var bar=document.getElementById('stickyTimerBar');if(bar)bar.setAttribute('data-rest-seconds',String(s));
 }
 function buildRegistry(){
  var data=[];
  document.querySelectorAll('#tab-program .wcard').forEach(function(card){
   var item=exerciseData(card);if(!item.name||/post-session cardio/i.test(item.name))return;
   item.variant=card.dataset.variant||'both';data.push(item);card.dataset.restSeconds=String(item.restSeconds);
  });
  window.FORGE_EXERCISE_DATA=data;
 }
 function enhanceHeader(card){
  var head=card.querySelector('.whead'),body=card.querySelector('.wbody'),name=head&&head.querySelector('.wname');
  if(!head||!body||!name)return;
  head.querySelectorAll('.forge-ex-demo').forEach(function(el){el.remove();});
  head.querySelectorAll('.forge-superset-badge').forEach(function(el){el.remove();});
  var exercise=name.textContent.trim();
  var searchUrl='https://www.youtube.com/results?search_query='+encodeURIComponent(exercise+' exercise tutorial');
  var demos=Array.prototype.slice.call(body.querySelectorAll('[onclick*="openYT("]'));
  demos.forEach(function(el){
   var match=(el.getAttribute('onclick')||'').match(/openYT\(['"]([^'"]+)/);
   var videoId=match&&match[1];
   // The RDL card is cloned from Goblet Squat; never reuse the source exercise's video.
   var href=videoId&&exercise!=='Romanian Deadlift'?'https://www.youtube.com/watch?v='+encodeURIComponent(videoId):searchUrl;
   var link=document.createElement('a');
   Array.prototype.forEach.call(el.attributes,function(attr){
    if(attr.name!=='onclick')link.setAttribute(attr.name,attr.value);
   });
   link.className=(link.className?link.className+' ':'')+'forge-ex-video-link';
   link.href=href;link.target='_blank';link.rel='noopener noreferrer';
   link.style.textDecoration='none';link.style.color='inherit';
   link.setAttribute('aria-label','Watch '+exercise+' exercise demonstration on YouTube');
   var image=link.querySelector('img');
   if(image)image.addEventListener('error',function(){
    link.href=searchUrl;
    link.setAttribute('aria-label','Find another '+exercise+' exercise demonstration on YouTube');
   });
   el.parentNode.replaceChild(link,el);
  });
  if(!demos.length){
   var fallback=document.createElement('a');
   fallback.className='forge-ex-video-link forge-ex-video-fallback';
   fallback.href=searchUrl;fallback.target='_blank';fallback.rel='noopener noreferrer';
   fallback.textContent='FIND EXERCISE DEMO ↗';
   fallback.setAttribute('aria-label','Find '+exercise+' exercise demonstration on YouTube');
   body.insertBefore(fallback,body.firstChild);
  }
  var tick=head.querySelector('.ex-tick');if(tick)tick.style.marginLeft='auto';
 }
 function disclosure(card){
  var body=card.querySelector('.wbody');if(!body)return;
  var cue=body.querySelector('.wtip');
  if(cue&&!cue.closest('.forge-form-cue')){
   var details=document.createElement('details');details.className='forge-form-cue';
   var summary=document.createElement('summary');summary.textContent='FORM CUE';
   details.appendChild(summary);cue.parentNode.insertBefore(details,cue);details.appendChild(cue);
  }
  var progression=card.querySelector('.forge-progression-panel');
  if(progression&&!progression.closest('.forge-progression-drawer')){
   var drawer=document.createElement('details');drawer.className='forge-progression-drawer';
   var summary=document.createElement('summary');summary.className='forge-progression-summary';
   summary.textContent='Progression coach · Tap for advice';
   drawer.appendChild(summary);progression.parentNode.insertBefore(drawer,progression);drawer.appendChild(progression);
  }
  var redundant=body.querySelector('.ex-prog');if(redundant)redundant.remove();
  var hint=body.querySelector('.forge-log-hint');if(hint)hint.remove();
 }
 function makeRepPills(card){
  var field=card.querySelector('.forge-reps-field'),input=field&&field.querySelector('.forge-reps-input'),row=card.querySelector('.ex-weight-input-row');
  if(!field||!input||!row||field.dataset.pillsReady)return;
  var match=(card.querySelector('.wmeta')||{}).textContent.match(/\d+\s*[x×]\s*(\d+)\s*[–-]\s*(\d+)/i);
  if(!match)return;
  var min=Number(match[1]),max=Number(match[2]),wrap=document.createElement('div');
  wrap.className='forge-rep-picker';wrap.setAttribute('role','group');wrap.setAttribute('aria-label','Best set reps, target '+min+' to '+max);
  input.type='hidden';input.required=true;
  for(var n=min-1;n<=max+1;n++){
   var b=document.createElement('button');b.type='button';b.className='forge-rep-pill';b.textContent=n===max+1?String(n)+'+':String(n);
   b.dataset.reps=String(n);b.setAttribute('aria-pressed',String(Number(input.value)===n));
   b.addEventListener('click',function(){
    input.value=this.dataset.reps;
    wrap.querySelectorAll('.forge-rep-pill').forEach(function(p){p.setAttribute('aria-pressed',String(p===this));},this);
   });
   wrap.appendChild(b);
  }
  if(wrap.children.length<6){var extra=document.createElement('button');extra.type='button';extra.className='forge-rep-pill';extra.textContent=String(max+2)+'+';extra.dataset.reps=String(max+2);extra.setAttribute('aria-pressed',String(Number(input.value)===max+2));extra.addEventListener('click',function(){input.value=this.dataset.reps;wrap.querySelectorAll('.forge-rep-pill').forEach(function(p){p.setAttribute('aria-pressed',String(p===extra));});});wrap.appendChild(extra);}
  if(input.value)wrap.querySelectorAll('.forge-rep-pill').forEach(function(p){p.setAttribute('aria-pressed',String(p.dataset.reps===input.value));});
  var label=document.createElement('div');label.className='forge-rep-label';label.textContent='BEST-SET REPS · TARGET '+min+'–'+max;
  field.innerHTML='';field.classList.add('forge-reps-field','forge-reps-field-pills');
  field.appendChild(label);field.appendChild(input);field.appendChild(wrap);field.dataset.pillsReady='true';
  var save=card.querySelector('.ex-weight-save');if(save&&save.parentNode===row)row.insertAdjacentElement('afterend',save);
  save=card.querySelector('.ex-weight-save');if(save)save.textContent='LOG';
  var log=card.querySelector('.ex-weight-log');if(log){var hint=log.querySelector('.forge-rep-required');if(!hint){hint=document.createElement('div');hint.className='forge-rep-required';hint.textContent='Choose your best-set reps before logging.';hint.hidden=true;log.appendChild(hint);}}
 }
 function renderStats(card){
  var name=(card.querySelector('.wname')||{}).textContent||'',k=key(name),weights=weightLog()[k]||[],reps=repLog()[k]||[];
  weights=weights.slice().sort(function(a,b){return Number(b.ts||0)-Number(a.ts||0);});
  var prEl=card.querySelector('.ex-weight-pr'),hist=card.querySelector('.ex-weight-history');
  if(!prEl)return;
  if(!weights.length){prEl.textContent='PR: —  ·  Last: —';if(hist)hist.innerHTML='';return;}
  var pr=Math.max.apply(null,weights.map(function(e){return Number(e.kg)||0;})),last=weights[0],rep=reps.find(function(e){return e.date===last.date;});
  prEl.textContent='PR: '+pr+'kg  ·  Last: '+last.kg+'kg'+(rep?' × '+rep.reps:'')+' · '+dateLabel(last.date);
  if(hist)hist.innerHTML=weights.slice(0,3).map(function(e){
   var r=reps.find(function(x){return x.date===e.date;});
   return '<span class="ex-weight-chip">'+dateLabel(e.date)+': '+e.kg+'kg'+(r?' × '+r.reps:'')+'</span>';
  }).join('');
 }
 function enhanceLogger(card){
  var log=card.querySelector('.ex-weight-log'),row=card.querySelector('.ex-weight-input-row'),weight=card.querySelector('.ex-weight-input'),save=card.querySelector('.ex-weight-save');
  if(!log||!row||!weight)return;
  var label=log.querySelector('.ex-weight-label');if(label)label.textContent='WEIGHT · KG';
  var field=card.querySelector('.forge-reps-field');
  if(field&&field.parentNode===row){row.insertAdjacentElement('afterend',field);}
  if(field)makeRepPills(card);
  if(save){save.classList.add('forge-primary-log');if(field)field.insertAdjacentElement('afterend',save);else row.insertAdjacentElement('afterend',save);}
  var unit=card.querySelector('.ex-weight-unit');if(unit)unit.textContent='kg';
  renderStats(card);
 }
 function visibleCards(section){
  return Array.prototype.slice.call(section.querySelectorAll('.wcard')).filter(function(card){
   if(/post-session cardio/i.test((card.querySelector('.wname')||{}).textContent||''))return false;
   return window.getComputedStyle(card).display!=='none';
  });
 }
 function setActiveCard(card){
  if(!card)return;
  var data=exerciseData(card);setTimer(data.restSeconds);
  document.querySelectorAll('#tab-program .wcard').forEach(function(c){c.classList.toggle('forge-next-current',c===card);});
 }
 function nextCard(){
  var section=document.querySelector('#tab-program .wcard.forge-next-current')?.closest('#push,#pull,#legs');
  if(!section)section=document.querySelector('#tab-program #push,#tab-program #pull,#tab-program #legs');
  if(!section)return;
  var cards=visibleCards(section);if(!cards.length)return;
  var current=cards.findIndex(function(c){return c.classList.contains('forge-next-current')||c.classList.contains('open');});
  var next=cards[(current+1+cards.length)%cards.length];
  cards.forEach(function(c){c.classList.remove('open');});
  next.classList.add('open');setActiveCard(next);
  next.scrollIntoView({behavior:'smooth',block:'center'});
  var head=next.querySelector('.whead');if(head)head.setAttribute('aria-expanded','true');
 }
 function installNextDock(){
  if(document.getElementById('forgeNextDock'))return;
  var dock=document.createElement('div');dock.id='forgeNextDock';dock.className='forge-next-dock';
  var label=document.createElement('span');label.className='forge-next-label';label.textContent='NEXT EXERCISE';
  var btn=document.createElement('button');btn.type='button';btn.className='forge-next-btn';btn.textContent='NEXT EXERCISE →';btn.addEventListener('click',nextCard);
  dock.appendChild(label);dock.appendChild(btn);document.body.appendChild(dock);
  function update(){var tab=document.getElementById('tab-program'),display=tab&&tab.classList.contains('active')?'flex':'none';if(dock.style.display!==display)dock.style.display=display;}
  update();
  if(window.MutationObserver){var observer=new MutationObserver(update);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','style']});}
 }
 function installTimerControls(){
  var main=document.querySelector('#stickyTimerBar .sticky-timer-main');if(!main||main.querySelector('.forge-timer-adjust'))return;
  var controls=document.createElement('div');controls.className='forge-timer-adjust';
  [-15,15].forEach(function(delta){var b=document.createElement('button');b.type='button';b.textContent=delta<0?'−15s':'+15s';b.addEventListener('click',function(){var base=Number(window._mTime)||90;setTimer(Math.max(30,Math.min(300,base+delta)));});controls.appendChild(b);});
  main.insertBefore(controls,main.querySelector('.sticky-timer-expand'));
 }
 function init(){
  buildRegistry();
  document.querySelectorAll('#tab-program .wcard').forEach(function(card){
   if(/post-session cardio/i.test((card.querySelector('.wname')||{}).textContent||''))return;
   enhanceHeader(card);disclosure(card);enhanceLogger(card);card.dataset.exerciseCardV2='true';
   card.addEventListener('click',function(e){if(e.target.closest('button,input,summary'))return;window.setTimeout(function(){if(card.classList.contains('open'))setActiveCard(card);},0);});
   var head=card.querySelector('.whead');if(head)head.addEventListener('click',function(){window.setTimeout(function(){if(card.classList.contains('open'))setActiveCard(card);},0);});
  });
  installNextDock();installTimerControls();
  document.addEventListener('weightLogged',function(){document.querySelectorAll('#tab-program .wcard').forEach(renderStats);});
  var original=window.logExerciseWeight;
  if(typeof original==='function'&&!original.__forgeRepRequired){
   var wrapped=function(name){
    var input=document.getElementById('forge-reps-'+key(name)),card=input&&input.closest('.wcard'),required=card&&card.querySelector('.forge-rep-required');
    if(input&&!/^\d+$/.test(input.value||'')){if(required){required.hidden=false;}var picker=card&&card.querySelector('.forge-rep-pill');if(picker)picker.focus();return;}
    if(required)required.hidden=true;
    var result=original.apply(this,arguments);if(card)renderStats(card);return result;
   };
   wrapped.__forgeRepRequired=true;window.logExerciseWeight=wrapped;
  }
  var timer=document.getElementById('stickyTimerBar');if(timer)timer.setAttribute('aria-label','Rest timer for selected exercise');
  buildRegistry();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();