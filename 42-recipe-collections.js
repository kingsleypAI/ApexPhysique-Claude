(function(){
  'use strict';
  function showRecipeCollection(collection){
    var panels={everyday:document.getElementById('recipeCollectionEveryday'),special:document.getElementById('recipeCollectionSpecial'),creamRice:document.getElementById('recipeCollectionCreamRice')};
    var tabs={everyday:document.getElementById('recipeTabEveryday'),special:document.getElementById('recipeTabSpecial'),creamRice:document.getElementById('recipeTabCreamRice')};
    if(!panels[collection])collection='everyday';
    Object.keys(panels).forEach(function(key){
      if(panels[key])panels[key].hidden=key!==collection;
      if(tabs[key]){tabs[key].classList.toggle('active',key===collection);tabs[key].setAttribute('aria-selected',String(key===collection));}
    });
  }
  window.showRecipeCollection=showRecipeCollection;
  document.addEventListener('DOMContentLoaded',function(){showRecipeCollection('everyday');});
})();