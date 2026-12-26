const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
test('canonical workout program binds weekday, title, section and A/B variant from one schedule ID',()=>{
 const js=read('65-canonical-workout-ui-fix.js');
 for(const id of ['pushA','pushB','pullA','pullB','legsA','legsB'])assert.match(js,new RegExp(id+'\\s*:\\{type:'));
 assert.match(js,/entry\.id/);assert.match(js,/PROGRAMMES\[entry\.id\]/);
 assert.match(js,/section\.id===p\.section/);assert.match(js,/variant===p\.variant/);
 assert.match(js,/style\.setProperty\('display',show\?'block':'none','important'\)/);
});
test('Today Only renderer hides all non-selected day sections and cards',()=>{
 const js=read('65-canonical-workout-ui-fix.js');
 assert.match(js,/full\|\|id===p\.section/);
 assert.match(js,/full\|\|\(section&&section\.id===p\.section/);
});
test('workout session notes UI is removed without deleting stored notes',()=>{
 const js=read('65-canonical-workout-ui-fix.js'),notes=read('15-session-notes.js');
 assert.match(js,/forge-active-session-notes/);assert.match(js,/textarea\[id\^="note-"/);
 assert.match(notes,/apx_notes_v1/);assert.doesNotMatch(js,/localStorage\.(clear|removeItem)/);
});
test('exercise rows retain at most one demo control and cardio wraps on narrow screens',()=>{
 const js=read('65-canonical-workout-ui-fix.js'),css=read('forge-canonical-ui-fix.css');
 assert.match(js,/dedupeDemoButtons/);assert.match(js,/buttons\.length>1/);
 assert.match(css,/@media\(max-width:390px\)/);assert.match(css,/forge-cardio-row \.wname/);assert.match(css,/grid-template-areas:\"name meta tick arrow\"/);assert.ok(css.includes('grid-template-areas:"name tick arrow" "meta meta meta"'));
 assert.match(css,/grid-template-areas:"badge name meta tick arrow"/);
 assert.match(css,/\.forge-cardio-row \.ex-tick\{/);
 assert.ok(css.includes('width:28px!important;'));
 assert.ok(css.includes('height:28px!important;'));
 assert.ok(css.includes('min-height:28px!important;'));
 assert.match(css,/grid-template-areas:"badge name tick arrow" "meta meta meta meta"/);
});
test('Home briefing is consolidated and saved profile form remains populated and visible',()=>{
 const js=read('65-canonical-workout-ui-fix.js'),nutrition=read('41-personal-nutrition.js');
 assert.match(js,/forgeDailyBriefing/);assert.match(js,/forgeIntelligenceAccordion/);
 assert.match(nutrition,/if\(profile\)\{renderOutput\(\);\}/);
 assert.doesNotMatch(nutrition,/if\(profile\)\{renderOutput\(\);var savedForm/);
});
test('new UI assets are loaded and cached without changing backup compatibility',()=>{
 const html=read('index.html'),sw=read('sw.js'),backup=read('06-backup-restore.js');
 assert.match(html,/65-canonical-workout-ui-fix\.js/);assert.match(html,/forge-canonical-ui-fix\.css/);
 assert.match(sw,/forge-static-v107/);assert.match(sw,/65-canonical-workout-ui-fix\.js/);
 assert.match(backup,/exportData/);assert.match(backup,/importData/);
});

test('Push muscle-group and training-day banner is visibly labelled',()=>{
 const html=read('index.html');
 assert.match(html,/id="pushDayBanner"/);
 assert.match(html,/class="day-banner-muscles"[^>]*>Chest · Shoulders · Triceps<\/div>/);
 assert.match(html,/class="day-banner-days"[^>]*>MONDAY &amp; FRIDAY<\/div>/);
});
