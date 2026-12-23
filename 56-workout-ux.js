/* FORGE workout UX: accessible exercise cards and unambiguous single-load logging. */
(function(){
  function enhanceWorkoutCards(){
    document.querySelectorAll('#tab-program .wcard').forEach(function(card,index){
      var head=card.querySelector('.whead');
      if(!head)return;
      var name=(head.querySelector('.wname')||{}).textContent||'Exercise';
      var target=(head.querySelector('.wmeta')||{}).textContent||'';
      var body=card.querySelector('.wbody');
      if(!head.dataset.forgeWorkoutA11y){
        head.dataset.forgeWorkoutA11y='true';
        head.setAttribute('role','button');
        head.setAttribute('tabindex','0');
        head.setAttribute('aria-label',name+(target?', '+target:'')+'; expand exercise details');
        if(body){
          if(!body.id)body.id='forge-workout-details-'+index;
          head.setAttribute('aria-controls',body.id);
        }
        head.setAttribute('aria-expanded',String(card.classList.contains('open')));
        head.addEventListener('keydown',function(event){
          if(event.target!==head)return;
          if(event.key==='Enter'||event.key===' '){event.preventDefault();head.click();}
        });
        head.addEventListener('click',function(){
          window.setTimeout(function(){head.setAttribute('aria-expanded',String(card.classList.contains('open')));},0);
        });
      }
      var tick=head.querySelector('.ex-tick');
      if(tick){
        tick.setAttribute('aria-label','Mark '+name+' complete');
        tick.setAttribute('aria-pressed',String(tick.classList.contains('done')));
      }
      var weight=card.querySelector('.ex-weight-input');
      if(weight){
        weight.setAttribute('aria-label','Working weight in kilograms for '+name+'; use the same load for all working sets');
        weight.setAttribute('autocomplete','off');
        var log=card.querySelector('.ex-weight-log');
        var label=log&&log.querySelector('.ex-weight-label');
        if(label)label.textContent='WORKING WEIGHT · SAME LOAD FOR ALL SETS';
        var save=card.querySelector('.ex-weight-save');
        if(save)save.setAttribute('aria-label','Log working weight for '+name);
        card.querySelectorAll('.wl-step').forEach(function(step){
          var increase=step.textContent.trim()==='+';
          step.setAttribute('aria-label',(increase?'Increase':'Decrease')+' working weight for '+name+' by 2.5 kilograms');
        });
      }
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhanceWorkoutCards);
  else enhanceWorkoutCards();
  window.forgeEnhanceWorkoutCards=enhanceWorkoutCards;
})();
