/* FORGE Step 4: declutter nutrition coaching and shopping item notes. */
(function(){
 'use strict';
 function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function notes(parent,text){if(!parent||parent.querySelector(':scope > .forge-nutrition-notes'))return;var d=document.createElement('details');d.className='forge-nutrition-notes';d.innerHTML='<summary>Notes</summary><div>'+esc(text)+'</div>';parent.appendChild(d);}
 function collapseNutritionCopy(){
  var host=document.getElementById('tab-nutrition');if(!host)return;
  var targetCard=Array.from(host.children).find(function(el){return /DAILY TARGETS/.test(el.textContent||'');});
  if(targetCard){var p=targetCard.querySelector('div[style*="line-height"]');if(p&&!p.dataset.forgeNotes){var t=p.textContent;p.remove();notes(targetCard,t);}}
  ['Your 10kg protein powder order','Cream of rice already in the cupboard','How the daily macros fit together'].forEach(function(title){
   var heading=Array.from(host.querySelectorAll('div')).find(function(el){return el.children.length===0&&el.textContent.trim()===title;});
   if(!heading)return;var card=heading.parentElement;if(!card||card.dataset.forgeNotes)return;
   var copy=Array.from(card.children).find(function(el){return el!==heading&&el.textContent.trim()!=='';});
   if(copy){var t=copy.textContent;copy.remove();notes(card,t);card.dataset.forgeNotes='1';}
  });
  var divider=Array.from(host.querySelectorAll('.divider')).find(function(el){return /Dinner does the heavy lifting/i.test(el.textContent||'');});
  var group=divider&&divider.nextElementSibling;
  if(group){Array.from(group.children).forEach(function(card){if(card.dataset.forgeNotes)return;var children=Array.from(card.children);if(children.length<2)return;var detail=children.find(function(el){return /chicken|beef/i.test(el.textContent)&&!/[0-9]+\s*kcal/i.test(el.textContent);});if(detail){var t=detail.textContent;detail.remove();notes(card,t);card.dataset.forgeNotes='1';}});}
  var tracker=document.getElementById('forgeNutritionTracker');
  if(tracker){var duplicates=Array.from(host.querySelectorAll('section')).filter(function(el){return el!==tracker&&/Calories logged/.test(el.textContent||'')&&/Protein logged/.test(el.textContent||'');});duplicates.forEach(function(el){el.remove();});}
 }
 function tagsFor(text){var t=text.toLowerCase(),out=[];if(/fridge|chill|dairy|yoghurt|milk|fresh|use-by|fruit|apple/.test(t))out.push('Fridge');if(/freeze|frozen|thaw|freezer/.test(t))out.push('Freezer');if(/bulk|cupboard|dry |dry\b|large pack|long-grain|lentil|oats|rice/.test(t))out.push('Bulk');if(!out.length)out.push(/label|date|portion|cook|measure|weigh/.test(t)?'Prep':'Pantry');return out;}
 function compactShoppingNotes(){
  document.querySelectorAll('#tab-shopping .shop-item-detail').forEach(function(detail){
   if(detail.dataset.forgeCompact==='1')return;var full=detail.textContent.trim();if(!full)return;
   var tags=document.createElement('div');tags.className='forge-shop-tags';
   tagsFor(full).forEach(function(label){var tag=document.createElement('span');tag.className='forge-shop-tag';tag.textContent=label;tags.appendChild(tag);});
   var d=document.createElement('details');d.className='forge-shop-notes';d.innerHTML='<summary>Notes</summary><div>'+esc(full)+'</div>';
   detail.replaceWith(tags);tags.insertAdjacentElement('afterend',d);detail.dataset.forgeCompact='1';
  });
 }
 function run(){collapseNutritionCopy();compactShoppingNotes();}
 function init(){run();var pending=false;var observer=new MutationObserver(function(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;run();});});var nutrition=document.getElementById('tab-nutrition'),shopping=document.getElementById('tab-shopping');if(nutrition)observer.observe(nutrition,{childList:true,subtree:true});if(shopping)observer.observe(shopping,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
