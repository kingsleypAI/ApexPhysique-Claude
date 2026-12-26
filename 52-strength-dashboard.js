/* FORGE Strength Dashboard — only display owner-entered strength records. */
(function(){
  'use strict';
  var KEY='forge_strength_baseline_v1';
  var defaults={bench:null,incline:null,sets:4,reps:6};
  function inviteMode(){return new URLSearchParams(location.search).get('forge')==='join';}
  function read(){
    try{
      var saved=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!saved||typeof saved!=='object'||Array.isArray(saved))return Object.assign({},defaults);
      return {
        bench:Number.isFinite(Number(saved.bench))&&Number(saved.bench)>0?Number(saved.bench):null,
        incline:Number.isFinite(Number(saved.incline))&&Number(saved.incline)>0?Number(saved.incline):null,
        sets:Number.isFinite(Number(saved.sets))&&Number(saved.sets)>0?Number(saved.sets):defaults.sets,
        reps:Number.isFinite(Number(saved.reps))&&Number(saved.reps)>0?Number(saved.reps):defaults.reps
      };
    }catch(e){return Object.assign({},defaults);}
  }
  function save(data){localStorage.setItem(KEY,JSON.stringify(Object.assign({},data,{updated:new Date().toISOString().slice(0,10)})));}
  function display(value){return value===null?'Not logged':value+'<small> kg</small>';}
  function cardMarkup(d){
    return '<section class="forge-strength-card" id="forgeStrengthDashboard" aria-labelledby="forgeStrengthTitle">'
      +'<div class="forge-strength-head"><div><div class="forge-strength-kicker">YOUR PERFORMANCE</div><h2 id="forgeStrengthTitle">Strength dashboard</h2><p>Owner profile · your logged records</p></div><span class="forge-strength-mark" aria-hidden="true">↗</span></div>'
      +'<div class="forge-strength-stats"><div><span>BENCH PRESS PB</span><strong id="forgeStrengthBench">'+display(d.bench)+'</strong></div><div><span>INCLINE DB / HAND</span><strong id="forgeStrengthIncline">'+display(d.incline)+'</strong><em id="forgeStrengthVolume">'+d.sets+' × '+d.reps+'</em></div></div>'
      +'<div class="forge-strength-goals"><div class="forge-strength-goals-title">NEXT MILESTONES</div><div class="forge-strength-goal"><span>Bench press</span><b id="forgeStrengthBenchGoal">'+(d.bench===null?'Log a PB to set a target':(d.bench+5)+' kg')+'</b><small>'+(d.bench===null?'No baseline saved':'Next step: '+(d.bench+10)+' kg')+'</small></div><div class="forge-strength-goal"><span>Incline dumbbells</span><b id="forgeStrengthInclineGoal">'+(d.incline===null?'Log a PB to set a target':d.incline+' kg × '+d.sets+' × '+(d.reps+2))+'</b><small>'+(d.incline===null?'No baseline saved':'Build reps before adding load')+'</small></div></div>'
      +'<details class="forge-strength-edit"><summary>Update my strength records</summary><form id="forgeStrengthForm">'
      +'<label for="forgeBenchInput">Bench press PB (kg)</label><input id="forgeBenchInput" type="number" min="1" max="500" step="0.5" value="'+(d.bench===null?'':d.bench)+'" placeholder="Not logged">'
      +'<label for="forgeInclineInput">Incline dumbbell weight per hand (kg)</label><input id="forgeInclineInput" type="number" min="1" max="150" step="0.5" value="'+(d.incline===null?'':d.incline)+'" placeholder="Not logged">'
      +'<div class="forge-strength-input-row"><div><label for="forgeSetsInput">Sets</label><input id="forgeSetsInput" type="number" min="1" max="20" value="'+d.sets+'" required></div><div><label for="forgeRepsInput">Reps per set</label><input id="forgeRepsInput" type="number" min="1" max="50" value="'+d.reps+'" required></div></div>'
      +'<button type="submit">SAVE STRENGTH RECORD</button><p id="forgeStrengthStatus" role="status" aria-live="polite"></p></form></details>'
      +'<p class="forge-strength-foot">Only records you enter are shown. Existing saved records are preserved.</p></section>';
  }
  function init(){
    if(inviteMode()||document.getElementById('forgeStrengthDashboard'))return;
    if(typeof window.renderForgeProgressDashboard==='function')window.renderForgeProgressDashboard();
    var progress=document.getElementById('tab-tracker');if(!progress)return;
    var d=read(),card=document.createElement('div');card.innerHTML=cardMarkup(d);
    var node=card.firstElementChild,prPanel=progress.querySelector('#forgeProgressPRs'),anchor=prPanel&&prPanel.closest('.forge-progress-panel');
    if(anchor)anchor.after(node);else progress.appendChild(node);
    var form=node.querySelector('#forgeStrengthForm');
    form.addEventListener('submit',function(e){
      e.preventDefault();
      function optionalNumber(id){var raw=form.querySelector('#'+id).value.trim();if(!raw)return null;var n=Number(raw);return Number.isFinite(n)&&n>0?n:NaN;}
      var next={bench:optionalNumber('forgeBenchInput'),incline:optionalNumber('forgeInclineInput'),sets:Number(form.querySelector('#forgeSetsInput').value),reps:Number(form.querySelector('#forgeRepsInput').value)};
      if([next.bench,next.incline].some(function(v){return Number.isNaN(v);})||![next.sets,next.reps].every(function(v){return Number.isFinite(v)&&v>0;}))return;
      save(next);
      node.querySelector('#forgeStrengthBench').innerHTML=display(next.bench);
      node.querySelector('#forgeStrengthIncline').innerHTML=display(next.incline);
      node.querySelector('#forgeStrengthVolume').textContent=next.sets+' × '+next.reps;
      node.querySelector('#forgeStrengthBenchGoal').textContent=next.bench===null?'Log a PB to set a target':(next.bench+5)+' kg';
      node.querySelector('#forgeStrengthInclineGoal').textContent=next.incline===null?'Log a PB to set a target':next.incline+' kg × '+next.sets+' × '+(next.reps+2);
      node.querySelector('#forgeStrengthStatus').textContent='Strength records saved.';
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
