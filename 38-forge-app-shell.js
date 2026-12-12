/* FORGE persistent bottom navigation. */
(function(){
 'use strict';
 var items=[{id:'schedule',label:'Home',icon:'⌂'},{id:'program',label:'Workouts',icon:'▤'},{id:'nutrition',label:'Nutrition',icon:'◉'},{id:'tracker',label:'Progress',icon:'↗'},{id:'more',label:'More',icon:'•••'}];
 function current(){var el=document.querySelector('.section.active');return el?el.id.replace('tab-',''):'schedule';}
 function sync(){var id=current();document.querySelectorAll('#forge-bottom-nav button').forEach(function(b){var target=b.dataset.target,selected=target===id||(target==='more'&&!['schedule','program','nutrition','tracker'].includes(id));b.setAttribute('aria-current',selected?'page':'false');});}
 function init(){
  if(document.getElementById('forge-bottom-nav'))return;
  var nav=document.createElement('nav');nav.id='forge-bottom-nav';nav.setAttribute('aria-label','Primary navigation');
  nav.innerHTML=items.map(function(x){return '<button type="button" data-target="'+x.id+'" aria-label="'+x.label+'"><span class="forge-nav-icon" aria-hidden="true">'+x.icon+'</span><span>'+x.label+'</span></button>';}).join('');
  nav.addEventListener('click',function(e){var b=e.target.closest('button[data-target]');if(!b)return;if(b.dataset.target==='more'){if(typeof toggleNav==='function')toggleNav(b);return;}if(typeof navTo==='function')navTo(b.dataset.target,b.dataset.target);sync();});
  document.body.appendChild(nav);
  if(typeof window.navTo==='function'&&!window.navTo.__forgeShellWrapped){var old=window.navTo;var wrapped=function(){var r=old.apply(this,arguments);sync();return r;};wrapped.__forgeShellWrapped=true;window.navTo=wrapped;}
  sync();document.addEventListener('visibilitychange',function(){if(!document.hidden)sync();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
