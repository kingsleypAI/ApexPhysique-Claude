/* FORGE Strength Dashboard — owner-only strength baselines and milestone tracking. */
(function(){
  'use strict';
  var KEY='forge_strength_baseline_v1';
  var defaults={bench:100,incline:36,sets:4,reps:6,updated:'2026-12-23'};
  function inviteMode(){return new URLSearchParams(location.search).get('forge')==='join';}
  function read(){
    try{
      var saved=JSON.parse(localStorage.getItem(KEY)||'null');
      return saved&&typeof saved==='object'?Object.assign({},defaults,saved):Object.assign({},defaults);
    }catch(e){return Object.assign({},defaults);}
  }
  function save(data){
    localStorage.setItem(KEY,JSON.stringify(Object.assign({},data,{updated:new Date().toISOString().slice(0,10)})));
  }
  function cardMarkup(d){
    return '<section class="forge-strength-card" id="forgeStrengthDashboard" aria-labelledby="forgeStrengthTitle">'
      +'<div class="forge-strength-head"><div><div class="forge-strength-kicker">YOUR PERFORMANCE</div><h2 id="forgeStrengthTitle">Strength dashboard</h2><p>2027 strength era · owner profile</p></div><span class="forge-strength-mark" aria-hidden="true">↗</span></div>'
      +'<div class="forge-strength-stats"><div><span>BENCH PRESS PB</span><strong id="forgeStrengthBench">'+d.bench+'<small> kg</small></strong></div><div><span>INCLINE DB / HAND</span><strong id="forgeStrengthIncline">'+d.incline+'<small> kg</small></strong><em id="forgeStrengthVolume">'+d.sets+' × '+d.reps+'</em></div></div>'
      +'<div class="forge-strength-goals"><div class="forge-strength-goals-title">NEXT MILESTONES</div><div class="forge-strength-goal"><span>Bench press</span><b>105 kg</b><small>Next: 110 kg</small></div><div class="forge-strength-goal"><span>Incline dumbbells</span><b>'+d.incline+' kg × 4 × '+(d.reps+2)+'</b><small>Then build towards 38 kg × 6</small></div></div>'
      +'<details class="forge-strength-edit"><summary>Update my strength records</summary><form id="forgeStrengthForm">'
      +'<label for="forgeBenchInput">Bench press PB (kg)</label><input id="forgeBenchInput" type="number" min="1" max="500" step="0.5" value="'+d.bench+'" required>'
      +'<label for="forgeInclineInput">Incline dumbbell weight per hand (kg)</label><input id="forgeInclineInput" type="number" min="1" max="150" step="0.5" value="'+d.incline+'" required>'
      +'<div class="forge-strength-input-row"><div><label for="forgeSetsInput">Sets</label><input id="forgeSetsInput" type="number" min="1" max="20" value="'+d.sets+'" required></div><div><label for="forgeRepsInput">Reps per set</label><input id="forgeRepsInput" type="number" min="1" max="50" value="'+d.reps+'" required></div></div>'
      +'<button type="submit">SAVE STRENGTH RECORD</button><p id="forgeStrengthStatus" role="status" aria-live="polite"></p></form></details>'
      +'<p class="forge-strength-foot">Your strength records are stored separately from nutrition, workouts and friend profiles.</p></section>';
  }
  function init(){
    if(inviteMode()||document.getElementById('forgeStrengthDashboard'))return;
    if(typeof window.renderForgeProgressDashboard==='function')window.renderForgeProgressDashboard();
    var progress=document.getElementById('tab-tracker');
    if(!progress)return;
    var d=read(),card=document.createElement('div');
    card.innerHTML=cardMarkup(d);
    var node=card.firstElementChild;
    var prPanel=progress.querySelector('#forgeProgressPRs');
    var anchor=prPanel&&prPanel.closest('.forge-progress-panel');
    if(anchor)anchor.after(node);else progress.appendChild(node);
    var form=node.querySelector('#forgeStrengthForm');
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var next={bench:Number(form.querySelector('#forgeBenchInput').value),incline:Number(form.querySelector('#forgeInclineInput').value),sets:Number(form.querySelector('#forgeSetsInput').value),reps:Number(form.querySelector('#forgeRepsInput').value)};
      if(!Object.values(next).every(function(v){return Number.isFinite(v)&&v>0;}))return;
      save(next);
      node.querySelector('#forgeStrengthBench').innerHTML=next.bench+'<small> kg</small>';
      node.querySelector('#forgeStrengthIncline').innerHTML=next.incline+'<small> kg</small>';
      node.querySelector('#forgeStrengthVolume').textContent=next.sets+' × '+next.reps;
      node.querySelector('.forge-strength-goal b').textContent=next.incline+' kg × 4 × '+(next.reps+2);
      node.querySelector('#forgeStrengthStatus').textContent='Strength records saved.';
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
