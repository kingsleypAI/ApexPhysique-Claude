/* FORGE gym-floor workout rows, compact demos and idempotent session extras. */
(function(){
  'use strict';
  function dedupeSessionExtras(){
    ['push','pull','legs'].forEach(function(day){
      var session=document.getElementById(day);if(!session)return;
      var cardioSeen=false;
      Array.prototype.slice.call(session.querySelectorAll('.wcard')).forEach(function(card){
        var name=(card.querySelector('.wname')||{}).textContent||'';
        if(/post-session cardio/i.test(name)){
          if(cardioSeen)card.remove();else{cardioSeen=true;card.setAttribute('data-forge-session-cardio','true');}
        }
      });
      var noteSeen=false;
      Array.prototype.slice.call(session.querySelectorAll('textarea[id^="note-"]')).forEach(function(area){
        if(area.id!=='note-'+day)return;
        if(noteSeen){var wrapper=area.parentElement;if(wrapper)wrapper.remove();}
        else{noteSeen=true;area.setAttribute('data-forge-session-note','true');}
      });
    });
  }
  function pairSupersets(session){
    var groups={};
    Array.prototype.slice.call(session.querySelectorAll('.wcard[data-variant]')).forEach(function(card){
      var code=(card.querySelector('.wbadge')||{}).textContent.trim();
      var match=code.match(/^([A-Z])(\d+)$/);if(!match)return;
      (groups[match[1]]||(groups[match[1]]=[])).push({card:card,num:Number(match[2])});
    });
    var pairNumber=0;
    Object.keys(groups).sort().forEach(function(letter){
      var list=groups[letter].sort(function(a,b){return a.num-b.num;});
      for(var i=0;i+1<list.length;i+=2){
        pairNumber++;
        [list[i],list[i+1]].forEach(function(item,index){
          var meta=item.card.querySelector('.forge-ex-meta');
          if(!meta)return;
          var old=meta.querySelector('.forge-superset-badge');if(old)old.remove();
          var badge=document.createElement('span');
          badge.className='forge-superset-badge';
          badge.textContent='SS'+pairNumber+' · '+(index===0?'A':'B');
          meta.appendChild(badge);
          item.card.dataset.superset=letter+Math.floor(i/2);
        });
      }
    });
  }
  function enhanceWorkoutCards(){
    dedupeSessionExtras();
    document.querySelectorAll('#tab-program .wcard').forEach(function(card,index){
      var head=card.querySelector('.whead');if(!head)return;
      var name=head.querySelector('.wname'),target=head.querySelector('.wmeta'),body=card.querySelector('.wbody');
      if(!name||!target)return;
      if(!head.dataset.forgeGymRow){
        head.dataset.forgeGymRow='true';
        var copy=document.createElement('div');copy.className='forge-ex-copy';
        name.classList.add('forge-ex-name');
        copy.appendChild(name);
        var meta=document.createElement('div');meta.className='forge-ex-meta';
        target.classList.add('forge-ex-target');meta.appendChild(target);
        copy.appendChild(meta);
        head.insertBefore(copy,head.querySelector('.ex-tick')||head.lastChild);
        var demoSource=body&&body.querySelector('[onclick*="openYT("]');
        if(demoSource){
          var demo=document.createElement('button');demo.type='button';demo.className='forge-ex-demo';demo.textContent='DEMO';
          demo.setAttribute('aria-label','Open exercise demonstration for '+name.textContent.trim());
          var action=demoSource.getAttribute('onclick')||'';
          var video=action.match(/openYT\(['"]([^'"]+)['"]\)/);
          demo.addEventListener('click',function(event){
            event.stopPropagation();
            if(video&&typeof window.openYT==='function')window.openYT(video[1],name.textContent.trim());
          });
          head.insertBefore(demo,head.querySelector('.ex-tick')||null);
          demoSource.remove();
        }
        var arrow=head.querySelector('.warrow');if(arrow)arrow.remove();
        head.setAttribute('aria-label',name.textContent.trim()+', '+target.textContent.trim()+'; expand details');
        head.setAttribute('aria-expanded',String(card.classList.contains('open')));
        if(body){
          if(!body.id)body.id='forge-workout-details-'+index;
          head.setAttribute('aria-controls',body.id);
        }
        head.addEventListener('keydown',function(event){
          if(event.target!==head)return;
          if(event.key==='Enter'||event.key===' '){event.preventDefault();head.click();}
        });
        head.addEventListener('click',function(){
          window.setTimeout(function(){head.setAttribute('aria-expanded',String(card.classList.contains('open')));},0);
        });
        head.setAttribute('role','button');head.setAttribute('tabindex','0');
      }
      var tick=head.querySelector('.ex-tick');
      if(tick){
        tick.setAttribute('aria-label','Mark '+name.textContent.trim()+' complete');
        tick.setAttribute('aria-pressed',String(tick.classList.contains('done')));
      }
      var weight=card.querySelector('.ex-weight-input');
      if(weight){
        weight.setAttribute('aria-label','Working weight in kilograms for '+name.textContent.trim()+'; use the same load for all working sets');
        weight.setAttribute('autocomplete','off');
        var log=card.querySelector('.ex-weight-log'),label=log&&log.querySelector('.ex-weight-label');
        if(label)label.textContent='WORKING WEIGHT · SAME LOAD FOR ALL SETS';
        var save=card.querySelector('.ex-weight-save');
        if(save)save.setAttribute('aria-label','Log working weight for '+name.textContent.trim());
      }
    });
    document.querySelectorAll('#tab-program #push,#tab-program #pull,#tab-program #legs').forEach(pairSupersets);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhanceWorkoutCards);
  else enhanceWorkoutCards();
  // Re-run only the idempotent dedupe if a later workout render adds session extras.
  ['push','pull','legs'].forEach(function(day){
    var session=document.getElementById(day);
    if(session&&window.MutationObserver){
      var observer=new MutationObserver(function(){dedupeSessionExtras();});
      observer.observe(session,{childList:true,subtree:true});
    }
  });
  window.forgeEnhanceWorkoutCards=enhanceWorkoutCards;
})();