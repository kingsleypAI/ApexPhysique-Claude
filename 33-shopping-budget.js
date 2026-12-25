/* FORGE weekly shopping and spend tracker. Keeps legacy monthly checks separate. */
(function(){
  'use strict';
  var MONTHLY_BUDGET=110,WEEKS_PER_MONTH=4.345;
  var ITEMS={
    'si-budget-chicken':['500g / week','~£1.98 / week',8.48],
    'si-budget-legs':['1.25kg / week','~£2.39 / week',10.25],
    'si-budget-eggs':['7 eggs / week','~£1.33 / week',5.7],
    'si-budget-greek':['1kg / week','~£1.77 / week',7.6],
    'si-budget-fatfree':['500g / week','~£0.51 / week',2.2],
    'si-budget-milk':['1L / week','~£1.03 / week',4.4],
    'si-budget-rice':['1.25kg / week','~£0.61 / week',2.6],
    'si-budget-oats':['500g / week','~£0.40 / week',1.7],
    'si-budget-potatoes':['2kg / week','~£1.23 / week',5.28],
    'si-budget-pasta':['500g / week','~£0.56 / week',2.38],
    'si-budget-wraps':['1 pack / week','~£1.02 / week',4.36],
    'si-budget-veg':['1kg / week','~£0.92 / week',3.96],
    'si-budget-peas':['450g / week','~£0.51 / week',2.18],
    'si-budget-onions':['750g / week','~£0.66 / week',2.85],
    'si-budget-peppers':['300g / week','~£0.74 / week',3.18],
    'si-budget-carrots':['500g / week','~£0.40 / week',1.7],
    'si-budget-bananas':['1kg / week','~£1.12 / week',4.8],
    'si-budget-apples':['500g / week','~£0.58 / week',2.5],
    'si-budget-passata':['1 carton / week','~£0.61 / week',2.6],
    'si-budget-oil':['Shared / month','~£0.34 / week',1.45],
    'si-budget-garlic':['Shared / month','~£0.14 / week',0.59],
    'si-budget-lentils':['500g / week','~£0.83 / week',3.56],
    'si-budget-pantry':['One-off setup','£20.00',20,true]
  };
  var mode='weekly',weeklyKey='';
  function safeRead(key){try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch(e){return {};}}
  function mondayKey(){
    var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function key(){return 'forge_shop_week_'+weeklyKey;}
  function currentState(){return safeRead(mode==='weekly'?key():'apx_shop');}
  function writeState(d){try{localStorage.setItem(mode==='weekly'?key():'apx_shop',JSON.stringify(d));}catch(e){}}
  function money(n){return n<0?'−£'+Math.abs(n).toFixed(2):'£'+n.toFixed(2);}
  function basketEstimate(){return Object.keys(ITEMS).reduce(function(sum,id){return sum+ITEMS[id][2];},0);}
  function oneOffTotal(){return Object.keys(ITEMS).reduce(function(sum,id){return sum+(ITEMS[id][3]?ITEMS[id][2]:0);},0);}
  function getBudgetState(){var budget=mode==='weekly'?(MONTHLY_BUDGET-oneOffTotal())/WEEKS_PER_MONTH:MONTHLY_BUDGET,spent=checkedSpend();return {period:mode,budget:budget,spent:spent,remaining:budget-spent,estimate:basketEstimate()};}
  function addControls(){
    var host=document.querySelector('#tab-shopping .shop-toggle');
    if(!host||document.getElementById('forgeShopView'))return;
    var wrap=document.createElement('div');wrap.id='forgeShopView';wrap.style.cssText='display:flex;gap:8px;margin:12px 0 8px;';
    wrap.innerHTML='<button type="button" data-view="weekly" style="flex:1;padding:10px;border-radius:9px;border:1px solid var(--accent);background:var(--card);color:var(--white);font-weight:700">7-day shop</button><button type="button" data-view="monthly" style="flex:1;padding:10px;border-radius:9px;border:1px solid var(--border2);background:var(--surface);color:var(--mid);font-weight:700">30-day basket</button>';
    host.parentNode.insertBefore(wrap,host);
    wrap.addEventListener('click',function(e){var b=e.target.closest('button[data-view]');if(b)setMode(b.dataset.view);});
    var note=document.createElement('div');note.id='forgeShopNote';note.style.cssText='font-size:10px;color:var(--grey);line-height:1.5;margin:0 0 10px;';
    note.textContent='January plan: seven chicken-led dinners. The £20 seasoning starter is a one-off move-in cost; existing cream of rice and protein powder are excluded.';
    wrap.parentNode.insertBefore(note,host);
    var spend=document.createElement('div');spend.id='forgeShopSpend';spend.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0;';
    spend.innerHTML='<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:11px"><div id="forgeShopSpendLabel" style="font-size:9px;color:var(--grey);text-transform:uppercase">Checked this week</div><div id="forgeShopSpendValue" style="font-size:19px;font-weight:800;color:var(--white)">£0.00</div></div><div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:11px"><div id="forgeShopBudgetLabel" style="font-size:9px;color:var(--grey);text-transform:uppercase">Weekly allowance</div><div id="forgeShopBudgetValue" style="font-size:19px;font-weight:800;color:var(--accent-text)">£35.00</div></div>';
    var progress=document.getElementById('shopProgressFill');
    if(progress&&progress.parentNode.parentNode)progress.parentNode.parentNode.parentNode.insertBefore(spend,progress.parentNode.parentNode);
    var actions=document.createElement('div');actions.id='forgeShopActions';actions.style.cssText='display:flex;gap:8px;margin:8px 0 12px;';
    actions.innerHTML='<button type="button" id="forgeShopCheckAll" style="flex:1;padding:9px;border:1px solid var(--border2);border-radius:8px;background:var(--surface);color:var(--white);font-size:10px;font-weight:700">CHECK VISIBLE ITEMS</button><button type="button" id="forgeShopReset" style="padding:9px 12px;border:1px solid var(--border2);border-radius:8px;background:var(--surface);color:var(--mid);font-size:10px;font-weight:700">RESET</button>';
    var list=document.getElementById('sh-food');if(list)list.parentNode.insertBefore(actions,list);
    actions.addEventListener('click',function(e){if(e.target.id==='forgeShopCheckAll')checkVisible();if(e.target.id==='forgeShopReset')resetVisible();});
  }
  function rows(){return Array.from(document.querySelectorAll('#sh-food .shop-item'));}
  function setMode(next){
    mode=next==='monthly'?'monthly':'weekly';
    document.querySelectorAll('#forgeShopView button').forEach(function(b){var on=b.dataset.view===mode;b.style.background=on?'var(--card)':'var(--surface)';b.style.borderColor=on?'var(--accent)':'var(--border2)';b.style.color=on?'var(--white)':'var(--mid)';});
    document.getElementById('forgeShopSpendLabel').textContent='Checked';
    document.getElementById('forgeShopBudgetLabel').textContent='Remaining allowance';

    document.getElementById('forgeShopNote').textContent=mode==='weekly'?'Weekly quantities are a guide only; the monthly view shows the full bulk basket. Freeze chicken in meal portions, check use-by dates and buy fresh fruit/veg in the same supermarket as needed.':'Full January estimate: £84.32 food basket plus £20 one-off seasoning starter. Your Toffee Biscuit and Golden Syrup cream of rice and purchased protein powder are already owned and cost £0 in this basket.';
    rows().forEach(function(row){
      var id=row.id,meta=ITEMS[id],qty=row.querySelector('.shop-item-qty');
      if(!qty||!meta)return;
      if(!qty.dataset.monthText)qty.dataset.monthText=qty.textContent;
      qty.textContent=mode==='weekly'?meta[0]+' · '+meta[1]:qty.dataset.monthText;
    });
    restoreVisible();render();
  }
  function restoreVisible(){
    var d=currentState();
    rows().forEach(function(row){var b=row.querySelector('.shop-chk');if(!b)return;var done=!!d[row.id];b.classList.toggle('done',done);row.classList.toggle('done-item',done);});
  }
  function checkedSpend(){
    return rows().reduce(function(sum,row){var b=row.querySelector('.shop-chk'),m=ITEMS[row.id];return sum+(b&&b.classList.contains('done')&&m&&!(mode==='weekly'&&m[3])?m[2]*(mode==='weekly'?1/WEEKS_PER_MONTH:1):0);},0);
  }
  function render(){
    var liveWeek=mondayKey();if(liveWeek!==weeklyKey){weeklyKey=liveWeek;restoreVisible();}
    var all=rows().filter(function(row){return !!row.querySelector('.shop-chk');}),done=all.filter(function(row){return row.querySelector('.shop-chk').classList.contains('done');});
    var pct=all.length?Math.round(done.length/all.length*100):0,state=getBudgetState();
    var fill=document.getElementById('shopProgressFill'),txt=document.getElementById('shopProgressText');
    if(fill)fill.style.width=pct+'%';
    if(txt)txt.textContent=done.length+' of '+all.length+' items checked · '+money(state.spent)+' checked';
    var spentEl=document.getElementById('forgeShopSpendValue'),remainingEl=document.getElementById('forgeShopBudgetValue');
    if(spentEl)spentEl.textContent=money(state.spent);
    if(remainingEl){remainingEl.textContent=money(state.remaining);remainingEl.style.color=state.remaining<0?'#ff8585':'var(--accent-text)';}
    var period=document.getElementById('forgeShopBudgetPeriod'),total=document.getElementById('forgeShopTotalBudget'),spentTotal=document.getElementById('forgeShopSpentTotal'),remainingTotal=document.getElementById('forgeShopRemainingTotal'),estimate=document.getElementById('forgeShopEstimate');
    if(period)period.textContent=mode==='weekly'?'7-day allowance':'30-day allowance';
    if(total)total.textContent=money(state.budget);
    if(spentTotal)spentTotal.textContent=money(state.spent);
    if(remainingTotal){remainingTotal.textContent=money(state.remaining);remainingTotal.style.color=state.remaining<0?'#ff8585':'var(--accent-text)';}
    if(estimate)estimate.textContent=money(state.estimate);
  }
  function toggle(btn,id){
    var row=document.getElementById(id);if(!row)return;
    var d=currentState(),done=!(d[id]===true);d[id]=done;writeState(d);
    btn.classList.toggle('done',done);row.classList.toggle('done-item',done);render();
  }
  function checkVisible(){
    var d=currentState();rows().forEach(function(row){var b=row.querySelector('.shop-chk');if(!b)return;d[row.id]=true;b.classList.add('done');row.classList.add('done-item');});writeState(d);render();
  }
  function resetVisible(){
    var d=currentState();rows().forEach(function(row){var b=row.querySelector('.shop-chk');if(!b)return;delete d[row.id];b.classList.remove('done');row.classList.remove('done-item');});writeState(d);render();
  }
  function init(){
    weeklyKey=mondayKey();addControls();
    var apple=document.querySelector('#sh-food .shop-item:not([id])');
    if(apple){apple.id='si-budget-apples';var b=document.createElement('button');b.type='button';b.className='shop-chk';b.textContent='✓';b.onclick=function(){window.toggleShopItem(this,apple.id);};apple.insertBefore(b,apple.firstChild);}
    window.toggleShopItem=toggle;window.updateShopProgress=render;window.setForgeShopMode=setMode;window.forgeGetShoppingBudgetState=getBudgetState;
    var original=window.switchShop;window.switchShop=function(t){if(typeof original==='function')original(t);render();};
    setMode('weekly');
    window.addEventListener('storage',function(e){if(e.key===key()){restoreVisible();render();}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();