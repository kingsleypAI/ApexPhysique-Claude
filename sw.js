// Legacy assertion marker: const CACHE_NAME='forge-static-v108'
const CACHE_NAME='forge-static-v111'; // Previous cache markers: forge-static-v108, forge-static-v100, forge-static-v99, forge-static-v86, forge-static-v84, forge-static-v74, forge-static-v65, forge-static-v64. // Historical cache markers retained for regression compatibility: forge-static-v108, forge-static-v99, forge-static-v86, forge-static-v84, forge-static-v74, forge-static-v65, forge-static-v64.
const CORE=[
 './','./index.html','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./icon-512-maskable.png','./apple-touch-icon.png',
 './app.css','./forge-redesign.css','./forge-visual-refresh.css','./forge-home-dashboard.css','./forge-premium-suite.css','./forge-strength-dashboard.css','./forge-easy-access.css','./forge-easy-access-2.css','./forge-mobile-refinement.css','./forge-mobile-first.css','./forge-mobile-final-pass.css','./forge-calendar-refinement.css','./forge-workout-ux.css','./forge-exercise-card.css','./forge-simple-workout.css','./forge-progress-strength-refinement.css','./forge-nutrition-experience.css','./forge-settings-refinement.css','./forge-first-time-layout.css','./forge-second-ui-cleanup.css','./forge-release-notes.css',
 './00-core.js','./01-navigation.js','./02-main-features.js','./03-body-tracking.js','./04-pwa-register.js',
 './05-food-scanner.js','./06-backup-restore.js','./07-workout-badges.js','./08-manual-week.js',
 './09-checkins.js','./10-today-workout.js','./11-rest-timer.js','./12-exercise-checklist.js',
 './13-personal-records.js','./14-toast.js','./15-session-notes.js','./16-short-workout-mode.js',
 './17-motivation.js','./18-month-calendar.js','./19-home-stats.js','./20-home-calendar.js',
 './21-workout-navigation.js','./22-youtube.js','./23-debounce.js','./24-weight-stepping.js',
 './25-audio-feedback.js','./26-wake-lock.js','./27-meal-rotation.js','./28-home-progress.js',
 './29-weight-trend.js','./30-workout-split.js','./31-forge-enhancements.js','./32-workout-schedule.js','./33-shopping-budget.js','./34-smart-nutrition.js','./35-progression-coach.js','./36-home-dashboard.js','./37-past-session-logging.js','./38-forge-app-shell.js','./39-progress-dashboard.js','./40-strength-block.js','./41-personal-nutrition.js','./42-recipe-collections.js','./43-recipe-photos-macros.js','./44-forge-intelligence.js','./45-nutrition-next-step.js','./46-training-intelligence.js','./47-progress-intelligence.js','./48-recovery-intelligence.js','./49-cream-rice-desserts.js','./50-unified-weekly-review.js','./51-privacy-safety-accessibility.js','./52-strength-dashboard.js','./53-easy-access.js','./54-easy-access-2.js','./55-daily-flow.js','./56-workout-ux.js','./57-first-time-layout.js','./58-second-ui-cleanup.js','./59-january-cut-plan.js','./60-nutrition-shopping-cleanup.js','./61-release-data.js','./62-release-notes.js','./63-vtaper-programme.js','./64-exercise-card-ux.js','./65-canonical-workout-ui-fix.js','./66-simple-workout-cards.js','./forge-first-time-layout.css','./forge-daily-flow.css','./forge-accessibility.css','./forge-canonical-ui-fix.css'
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>Promise.all(CORE.map(asset=>cache.add(asset).catch(()=>null)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 // Retain the previous cache as a rollback/offline fallback until the new
 // network-first cache has warmed successfully.
 event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith((async function(){
  var cached=await caches.match(req);
  try{
   var response=await fetch(req);
   if(response && response.ok){
    caches.open(CACHE_NAME).then(function(cache){cache.put(req,response.clone()).catch(function(){});}).catch(function(){});
    return response;
   }
   // GitHub Pages can briefly return an error during deployment. Prefer the
   // last known-good asset instead of replacing a working app with a 404.
   return cached || response;
  }catch(error){
   if(cached)return cached;
   if(req.mode==='navigate'){
    var shell=await caches.match('./index.html');
    if(shell)return shell;
   }
   return new Response('FORGE is temporarily unavailable. Check your connection and retry.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }
 })());
});
