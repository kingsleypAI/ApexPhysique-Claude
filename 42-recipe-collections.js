(function(){
  'use strict';
  function showRecipeCollection(collection){
    var everyday=collection!=='special';
    var everydayPanel=document.getElementById('recipeCollectionEveryday');
    var specialPanel=document.getElementById('recipeCollectionSpecial');
    var everydayTab=document.getElementById('recipeTabEveryday');
    var specialTab=document.getElementById('recipeTabSpecial');
    if(!everydayPanel||!specialPanel||!everydayTab||!specialTab)return;
    everydayPanel.hidden=!everyday;
    specialPanel.hidden=everyday;
    everydayTab.classList.toggle('active',everyday);
    specialTab.classList.toggle('active',!everyday);
    everydayTab.setAttribute('aria-selected',String(everyday));
    specialTab.setAttribute('aria-selected',String(!everyday));
  }
  window.showRecipeCollection=showRecipeCollection;
  document.addEventListener('DOMContentLoaded',function(){showRecipeCollection('everyday');});
})();