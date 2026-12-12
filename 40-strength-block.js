/* FORGE 8-week strength block: keep main lifts straight, pair low-interference accessories. */
(function(){
  'use strict';
  var PAIRS={
    push:{a:[['Cable Fly','Cable Tricep Pushdown']],b:[['Cable Lateral Raise','Cable Fly']]},
    pull:{a:[['Cable Face Pull','Barbell Curl'],['DB Shrugs','Reverse Barbell Curl']],b:[['Cable Face Pull','Hammer Curl']]},
    legs:{a:[['Leg Curl','Standing Calf Raise']],b:[['Leg Extension','Leg Curl'],['Standing Calf Raise','Decline Bench Crunch']]}
  };
  function variant(){try{return typeof getABVariant==='function'?getABVariant():'a';}catch(e){return 'a';}}
  function cardsFor(section){var root=document.getElementById(section);return root?Array.prototype.slice.call(root.querySelectorAll('.wcard')):[];}
  function apply(){
    var activeVariant=variant();
    Object.keys(PAIRS).forEach(function(section){
      var cards=cardsFor(section);
      cards.forEach(function(card){
        card.removeAttribute('data-superset');card.removeAttribute('data-superset-slot');
        var old=card.querySelector('.forge-superset-tag');if(old)old.remove();
      });
      (PAIRS[section][activeVariant]||[]).forEach(function(pair,index){
        pair.forEach(function(name,slot){
          var card=cards.find(function(item){var label=item.querySelector('.wname');return label&&label.textContent.trim()===name;});
          if(!card)return;
          var group=section+'-'+activeVariant+'-'+(index+1);
          card.dataset.superset=group;card.dataset.supersetSlot=slot===0?'a':'b';
          var head=card.querySelector('.whead');
          if(head){
            var tag=document.createElement('span');tag.className='forge-superset-tag';
            tag.textContent='SS'+(index+1)+' · '+(slot===0?'A':'B');
            tag.setAttribute('aria-label','Superset '+(index+1)+' '+(slot===0?'first':'second')+' exercise');
            var meta=head.querySelector('.wmeta');if(meta)meta.insertAdjacentElement('afterend',tag);else head.appendChild(tag);
          }
        });
      });
    });
  }
  var original=window.applyABVariant;
  if(typeof original==='function'&&!original.__forgeSupersetWrapped){
    var wrapped=function(){var result=original.apply(this,arguments);apply();return result;};
    wrapped.__forgeSupersetWrapped=true;window.applyABVariant=wrapped;
  }
  window.applyForgeSupersets=apply;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();
