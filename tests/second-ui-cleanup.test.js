'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const cleanup=read('58-second-ui-cleanup.js'),index=read('index.html'),sw=read('sw.js'),home=read('36-home-dashboard.js');
test('second cleanup assets keep the runtime disabled while styles remain available',()=>{
 assert.match(index,/forge-second-ui-cleanup\\.css/);
 assert.doesNotMatch(index,/<script\\s+src=["']\\.\\/58-second-ui-cleanup\\.js["']\\s*>/);
 assert.match(sw,/forge-static-v85/);
 assert.match(sw,/forge-second-ui-cleanup\\.css/);
 assert.match(sw,/58-second-ui-cleanup\\.js/);
});
test('More keeps only its three main cards and backup',()=>{
 assert.match(cleanup,/forgeHomeQuickActions/);
 assert.match(cleanup,/forge-more-backup/);
 assert.match(cleanup,/children\\.slice\\(backupIndex\\+1\\)/);
});
test('Home intelligence cards become closed compact accordions before Fuel',()=>{
 assert.match(cleanup,/forgeTrainingReviewAccordion/);
 assert.match(cleanup,/forgeRecoveryIntelligenceAccordion/);
 assert.match(cleanup,/details\\.open=false/);
 assert.match(cleanup,/forgeIntelligenceCompactGroup/);
});
test('Workouts use one closed Programme guide and collapse completed phases',()=>{
 assert.match(cleanup,/PROGRAMME GUIDE/);
 assert.match(cleanup,/drawer\\.open=false/);
 assert.match(cleanup,/state\\.includes\\('DONE'\\)/);
 assert.match(cleanup,/state\\.includes\\('ACTIVE'\\)\\|\\|state\\.includes\\('CURRENT'\\)/);
});
test('Shopping distinguishes 30-day and basket remaining',()=>{
 assert.match(index,/30-day remaining/);
 assert.match(cleanup,/This basket remaining/);
});
test('Unset nutrition profiles show setup prompt and share is moved to Settings',()=>{
 assert.match(home,/Complete setup for targets/);
 assert.match(cleanup,/Complete setup for targets/);
 assert.match(cleanup,/settings\\.appendChild\\(share\\)/);
});
