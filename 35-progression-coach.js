/* FORGE exercise-level progression coach and offline status. */
function forgeProgressionAdvice(reps,minReps,maxReps,weight){
  if(reps===null||reps===''||typeof reps==='undefined')return {status:'unavailable',message:'Log your weight and completed reps to get a useful recommendation.'};
  reps=Number(reps);minReps=Number(minReps);maxReps=Number(maxReps);weight=Number(weight);
  if(!Number.isFinite(reps)||!Number.isFinite(minReps)||!Number.isFinite(maxReps)||!Number.isFinite(weight)||weight<=0||minReps<1||maxReps<minReps)return {status:'unavailable',message:'Log your weight and completed reps to get a useful recommendation.'};
  if(reps>=maxReps)return {status:'repeat-top',message:'You reached the top of the range on your recorded set. Keep this load until every working set reaches the top of the range with clean technique; then add the smallest available increment.'};
  if(reps>=minReps)return {status:'build-reps',message:'Keep the same weight next session and aim for one more rep while staying within the target range.'};
  return {status:'hold',message:'Keep the same weight for now. Build your reps into the target range with controlled technique before increasing.'};
}
(function(){
  'use strict';
  if(typeof document==='undefined')return;
  var REP_KEY='forge_exercise_reps_v1';
  function safeJSON(value,fallback){try{return JSON.parse(value)||fallback;}catch(e){return fallback;}}
  function dateKey(){return typeof forgeLocalDateKey==='function'?forgeLocalDateKey(new Date()):new Date().toISOString().slice(0,10);}
  function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function keyFor(name){return String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');}
  function getRepLog(){return safeJSON(localStorage.getItem(REP_KEY)||'{}',{});}
  function targetFor(card){
    var meta=card&&card.querySelector('.wmeta'),text=meta&&meta.textContent,match=text&&text.match(/(?:\d+)\s*[x×]\s*(\d+)\s*[–-]\s*(\d+)/i);
    if(text&&/\d+\s*(?:m|sec|s)\b/i.test(text))return null;
    return match?{min:Number(match[1]),max:Number(match[2])}:{min:6,max:8};
  }
  function latestFor(name){
    var weights=typeof getWeightLog==='function'?getWeightLog():{},entries=(weights[keyFor(name)]||[]).slice().sort(function(a,b){return Number(b.ts||0)-Number(a.ts||0);});
    var reps=getRepLog()[keyFor(name)]||[];
    var latest=entries[0];if(!latest)return null;
    var repEntry=reps.filter(function(r){return r.date===latest.date;})[0];
    return {weight:Number(latest.kg),date:latest.date,reps:repEntry?Number(repEntry.reps):null};
  }
  function makeField(label,id,placeholder){
    var wrap=document.createElement('label');wrap.className='forge-reps-field';
    var caption=document.createElement('span');caption.textContent=label;
    var input=document.createElement('input');input.type='number';input.inputMode='numeric';input.min='1';input.max='30';input.step='1';input.id=id;input.className='forge-reps-input';input.placeholder=placeholder;input.setAttribute('aria-label',label);
    wrap.appendChild(caption);wrap.appendChild(input);return wrap;
  }
  function enhanceCard(card){
    if(card.dataset.forgeProgressionReady==='true')return;
    var nameEl=card.querySelector('.wname'),weightWrap=card.querySelector('.ex-weight-log'),row=card.querySelector('.ex-weight-input-row'),weightInput=card.querySelector('.ex-weight-input'),history=card.querySelector('.ex-weight-history');
    if(!nameEl||!weightWrap||!row||!weightInput||!history)return; // Cardio and bodyweight-only cards stay untouched.
    var name=nameEl.textContent.trim(),key=keyFor(name),target=targetFor(card),last=latestFor(name);
    if(!target)return; // Distance- and hold-based lifts are not rep-range progressions.
    // One shared load is used for every working set of this exercise, matching the FORGE logger design.
    weightInput.setAttribute('inputmode','decimal');
    weightInput.setAttribute('step','0.5');
    weightInput.setAttribute('min','0.5');
    weightInput.setAttribute('autocomplete','off');
    weightInput.setAttribute('aria-label','Weight in kilograms for all working sets of '+name);
    var repsField=makeField('Best-set reps','forge-reps-'+key,'e.g. '+target.min);
    repsField.classList.add('forge-reps-field-inline');
    var repsInput=repsField.querySelector('input');
    repsInput.setAttribute('aria-describedby','forge-log-hint-'+key);
    if(last){if(!weightInput.value)weightInput.value=String(last.weight);if(last.reps!==null)repsInput.value=String(last.reps);}
    row.appendChild(repsField);
    if(!card.querySelector('.forge-log-hint')){
      var hint=document.createElement('p');hint.className='forge-log-hint';hint.id='forge-log-hint-'+key;
      hint.textContent='One weight for every working set · record your best-set reps ('+target.min+'–'+target.max+' target).';
      row.insertAdjacentElement('afterend',hint);
    }
    var panel=document.createElement('div');panel.className='forge-progression-panel';panel.id='forge-progression-'+key;
    panel.innerHTML='<div class="forge-progression-top"><strong>PROGRESSION COACH</strong><span class="forge-progression-target">Target '+target.min+'–'+target.max+' reps</span></div><div class="forge-progression-copy"></div><div class="forge-progression-last"></div>';
    history.insertAdjacentElement('afterend',panel);
    card.dataset.forgeProgressionReady='true';
    renderCard(card);
  }
  function renderCard(card){
    var nameEl=card.querySelector('.wname'),name=nameEl&&nameEl.textContent.trim();if(!name)return;
    var target=targetFor(card),last=latestFor(name),panel=card.querySelector('.forge-progression-panel');if(!panel||!target)return;
    var copy=panel.querySelector('.forge-progression-copy'),previous=panel.querySelector('.forge-progression-last');
    if(!last){copy.textContent='Log today’s weight and best-set reps. FORGE will use that entry as your starting point.';previous.textContent='No previous session logged yet.';return;}
    if(last.reps===null){copy.textContent='Previous weight is saved. Add your completed reps today so future recommendations are based on performance, not guesswork.';previous.textContent='Last logged: '+last.weight+'kg · '+last.date+' · reps not recorded';return;}
    var advice=forgeProgressionAdvice(last.reps,target.min,target.max,last.weight);
    copy.textContent=advice.message;
    previous.textContent='Last session: '+last.weight+'kg × '+last.reps+' reps · '+last.date;
    panel.dataset.status=advice.status;
  }
  function refreshAll(){document.querySelectorAll('.wcard').forEach(enhanceCard);document.querySelectorAll('.wcard[data-forge-progression-ready="true"]').forEach(renderCard);}
  var originalLog=typeof window.logExerciseWeight==='function'?window.logExerciseWeight:null;
  if(originalLog){
    window.logExerciseWeight=function(name){
      var key=keyFor(name),field=document.getElementById('forge-reps-'+key),reps=field&&field.value!==''?Number(field.value):null;
      var input=document.getElementById('wl-input-'+key),weight=input?Number(input.value):NaN;
      originalLog.apply(this,arguments);
      var entries=typeof getWeightLog==='function'?getWeightLog()[key]||[]:[];
      var today=dateKey(),saved=entries.find(function(e){return e.date===today&&Number(e.kg)===weight;});
      if(saved&&Number.isInteger(reps)&&reps>=1&&reps<=30){
        var log=getRepLog();if(!Array.isArray(log[key]))log[key]=[];
        log[key]=log[key].filter(function(e){return e.date!==today;});log[key].push({date:today,reps:reps,ts:Date.now()});
        localStorage.setItem(REP_KEY,JSON.stringify(log));if(field)field.value='';
      }
      refreshAll();
    };
  }
  var originalRender=typeof window.renderExerciseWeightLog==='function'?window.renderExerciseWeightLog:null;
  if(originalRender)window.renderExerciseWeightLog=function(name){var result=originalRender.apply(this,arguments);refreshAll();return result;};
  function injectStyles(){
    if(document.getElementById('forge-progression-styles'))return;
    var style=document.createElement('style');style.id='forge-progression-styles';
    style.textContent='.forge-log-hint{margin:7px 0 0;color:var(--grey);font-size:10px;line-height:1.45}.forge-reps-field{display:flex;flex-direction:column;gap:4px;color:var(--grey);font-size:10px;font-weight:700;min-width:72px}.forge-reps-field-inline{margin:0 4px}.forge-reps-input{width:72px;min-height:42px;padding:8px;border:1px solid var(--border2);border-radius:5px;background:var(--card);color:var(--white);font-family:inherit;font-size:14px;font-weight:600;text-align:center}.forge-progression-panel{margin-top:9px;padding:10px 12px;border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--mid);font-size:11px;line-height:1.5}.forge-progression-top{display:flex;justify-content:space-between;gap:8px;margin-bottom:5px;color:var(--white);font-size:10px;letter-spacing:.05em}.forge-progression-target{color:var(--grey);font-weight:500;letter-spacing:0}.forge-progression-copy{color:var(--white)}.forge-progression-last{margin-top:5px;color:var(--grey);font-size:10px}.ex-weight-input-row .ex-weight-input{min-height:42px;font-size:16px;touch-action:manipulation}.forge-reps-input{font-size:16px}@media(max-width:420px){.ex-weight-input-row{flex-wrap:wrap}.forge-reps-field-inline{order:5;width:100%;margin:6px 0 0}.forge-reps-input{width:100%}}';
    document.head.appendChild(style);
  }
  function showNetworkState(showOnlineNotice){
    var online=navigator.onLine,bar=document.getElementById('forge-network-state');
    if(!bar){bar=document.createElement('div');bar.id='forge-network-state';bar.setAttribute('role','status');bar.setAttribute('aria-live','polite');bar.style.cssText='position:fixed;z-index:10020;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 13px;border:1px solid var(--border2);border-radius:20px;background:var(--card);color:var(--white);font-size:11px;font-weight:700;box-shadow:0 5px 20px rgba(0,0,0,.35);white-space:nowrap;display:none';document.body.appendChild(bar);}
    if(!online){bar.textContent='Offline mode · saved on this device';bar.style.display='block';}
    else if(showOnlineNotice){bar.textContent='Back online';bar.style.display='block';clearTimeout(bar._hideTimer);bar._hideTimer=setTimeout(function(){bar.style.display='none';},2200);}else{bar.style.display='none';}
  }
  function init(){injectStyles();refreshAll();showNetworkState();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.addEventListener('online',function(){showNetworkState(true);});window.addEventListener('offline',function(){showNetworkState(false);});
  document.addEventListener('weightLogged',refreshAll);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)refreshAll();});
})();
