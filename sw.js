const CACHE_NAME='forge-static-v101'; // Previous cache markers retained for regression compatibility: forge-static-v100, forge-static-v99, forge-static-v86, forge-static-v84, forge-static-v74, forge-static-v65, forge-static-v64.
const CORE=[
 './','./index.html','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./icon-512-maskable.png','./apple-touch-icon.png',
 './app.css','./forge-redesign.css','./forge-visual-refresh.css','./forge-home-dashboard.css','./forge-premium-suite.css','./forge-strength-dashboard.css','./forge-easy-access.css','./forge-easy-access-2.css','./forge-mobile-refinement.css','./forge-mobile-first.css','./forge-mobile-final-pass.css','./forge-calendar-refinement.css','./forge-workout-ux.css','./forge-exercise-card.css','./forge-progress-strength-refinement.css','./forge-nutrition-experience.css','./forge-settings-refinement.css','./forge-first-time-layout.css','./forge-second-ui-cleanup.css','./forge-release-notes.css',
 './00-core.js','./01-navigation.js','./02-main-features.js','./03-body-tracking.js','./04-pwa-register.js',
 './05-food-scanner.js','./06-backup-restore.js','./07-workout-badges.js','./08-manual-week.js',
 './09-checkins.js','./10-today-workout.js','./11-rest-timer.js','./12-exercise-checklist.js',
 './13-personal-records.js','./14-toast.js','./15-session-notes.js','./16-short-workout-mode.js',
 './17-motivation.js','./18-month-calendar.js','./19-home-stats.js','./20-home-calendar.js',
 './21-workout-navigation.js','./22-youtube.js','./23-debounce.js','./24-weight-stepping.js',
 './25-audio-feedback.js','./26-wake-lock.js','./27-meal-rotation.js','./28-home-progress.js',
 './29-weight-trend.js','./30-workout-split.js','./31-forge-enhancements.js','./32-workout-schedule.js','./33-shopping-budget.js','./34-smart-nutrition.js','./35-progression-coach.js','./36-home-dashboard.js','./37-past-session-logging.js','./38-forge-app-shell.js','./39-progress-dashboard.js','./40-strength-block.js','./41-personal-nutrition.js','./42-recipe-collections.js','./43-recipe-photos-macros.js','./44-forge-intelligence.js','./45-nutrition-next-step.js','./46-training-intelligence.js','./47-progress-intelligence.js','./48-recovery-intelligence.js','./49-cream-rice-desserts.js','./50-unified-weekly-review.js','./51-privacy-safety-accessibility.js','./52-strength-dashboard.js','./53-easy-access.js','./54-easy-access-2.js','./55-daily-flow.js','./56-workout-ux.js','./57-first-time-layout.js','./58-second-ui-cleanup.js','./59-january-cut-plan.js','./60-nutrition-shopping-cleanup.js','./61-release-data.js','./62-release-notes.js','./63-vtaper-programme.js','./64-exercise-card-ux.js','./65-workout-visibility-guard.js','./forge-first-time-layout.css','./forge-daily-flow.css','./forge-accessibility.css'
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>Promise.all(CORE.map(asset=>cache.add(asset).catch(()=>null)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(res=>{
   if(res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put('./index.html',copy));}
   return res;
  }).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./'))));
  return;
 }
 const cached=caches.match(req);
 const update=fetch(req).then(res=>{
  if(res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy));}
  return res;
 });
 event.respondWith(cached.then(hit=>hit||update.catch(()=>caches.match(req))));
 event.waitUntil(update.then(()=>{}).catch(()=>{}));
});