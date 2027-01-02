const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
test('global exercise-card cleanup is loaded and cached',()=>{
 const html=read('index.html'),sw=read('sw.js'),css=read('forge-exercise-card.css');
 assert.match(html,/64-exercise-card-ux\.js/);assert.match(html,/forge-exercise-card\.css/);
 assert.match(sw,/forge-static-v99/);assert.match(sw,/\.\/64-exercise-card-ux\.js/);assert.match(sw,/\.\/forge-exercise-card\.css/);
});
test('global card cleanup removes duplicate demos and progressively discloses cues and progression',()=>{
 const js=read('64-exercise-card-ux.js'),css=read('forge-exercise-card.css');
 assert.match(js,/body\.querySelectorAll\('\[onclick\*="openYT\("\]'\)/);
 assert.match(js,/forge-form-cue/);assert.match(js,/forge-progression-drawer/);
 assert.match(css,/forge-form-cue/);assert.match(css,/forge-progression-drawer/);
});
test('rep picker is required before logging and presents target-range quick taps',()=>{
 const js=read('64-exercise-card-ux.js'),css=read('forge-exercise-card.css');
 assert.match(js,/Choose your best-set reps before logging/);assert.match(js,/input\.value=this\.dataset\.reps/);
 assert.match(css,/grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
});
test('exercise registry supplies name, sets, repRange, restSeconds, cue and demoUrl',()=>{
 const js=read('64-exercise-card-ux.js');
 for(const field of ['name:name','sets:m?Number(m[1]):0','repRange:m&&!timed?m[2]','restSeconds:REST[name]||90','cue:cue?cue.textContent.trim()','demoUrl:demo'])assert.ok(js.includes(field),field);
 assert.match(js,/window\.FORGE_EXERCISE_DATA=data/);
});
test('timer follows selected exercise rest metadata and supports 15-second adjustments',()=>{
 const js=read('64-exercise-card-ux.js'),css=read('forge-exercise-card.css');
 assert.match(js,/setTimer\(data\.restSeconds\)/);assert.match(js,/\[-15,15\]/);
 assert.match(js,/'Dumbbell Bench Press':150/);assert.match(js,/'Romanian Deadlift':180/);
 assert.match(css,/forge-timer-adjust/);
});
test('history is limited to three sessions and includes reps when available',()=>{
 const js=read('64-exercise-card-ux.js');
 assert.match(js,/weights\.slice\(0,3\)/);assert.match(js,/r\?' × '\+r\.reps/);
});
test('next exercise dock sits above timer and advances through visible exercises',()=>{
 const js=read('64-exercise-card-ux.js'),css=read('forge-exercise-card.css');
 assert.match(js,/NEXT EXERCISE →/);assert.match(js,/next\.scrollIntoView/);assert.match(css,/forge-next-dock/);
});

test('exercise demo controls are native YouTube links and do not depend on popup JavaScript',()=>{
 const js=read('64-exercise-card-ux.js');
 assert.match(js,/document\.createElement\('a'\)/);
 assert.match(js,/demo\.href='https:\/\/www\.youtube\.com\/results\?search_query='/);
 assert.match(js,/demo\.target='_blank'/);
 assert.match(js,/demo\.rel='noopener noreferrer'/);
 assert.doesNotMatch(js,/window\.openYT\('',name\.textContent\.trim\(\)\)/);
});

test('simple nested workout cards keep one demo, one short tip and simple weight logging',()=>{
 const js=read('66-simple-workout-cards.js'),css=read('forge-simple-workout.css'),html=read('index.html'),sw=read('sw.js');
 assert.match(html,/66-simple-workout-cards\.js/);assert.match(html,/forge-simple-workout\.css/);
 assert.match(sw,/forge-static-v110/);assert.match(sw,/\.\/66-simple-workout-cards\.js/);assert.match(sw,/\.\/forge-simple-workout\.css/);
 assert.match(js,/WATCH DEMO/);assert.match(js,/YOUR WEIGHT \(KG\)/);assert.match(js,/SAVE WEIGHT/);
 assert.match(js,/forge-simple-tip/);assert.match(js,/forgeNextDock/);
 assert.match(css,/forge-simple-demo/);assert.match(css,/forge-simple-tip/);
 assert.doesNotMatch(js,/forge-rep-pill/);
});

test('Option A rebuilds each expanded card with only an exercise-specific demo, plain tip and existing weight logger',()=>{\n const js=read('66-simple-workout-cards.js');\n assert.match(js,/body\\.replaceChildren\\(\\)/);\n assert.match(js,/name\\+' exercise tutorial proper form'/);\n assert.match(js,/var log=body\\.querySelector\\('.ex-weight-log'\\)/);\n assert.match(js,/body\\.appendChild\\(log\\)/);\n assert.match(js,/post-session cardio/i);\n assert.doesNotMatch(js,/afR3tPH6y_g|video\\?v=/);\n});\
test('Option A rebuilds each expanded card with only an exercise-specific demo, plain tip and existing weight logger',()=>{
 const js=read('66-simple-workout-cards.js');
 assert.match(js,/body\.replaceChildren\(\)/);
 assert.match(js,/name\+' exercise tutorial proper form'/);
 assert.match(js,/var log=body\.querySelector\('.ex-weight-log'\)/);
 assert.match(js,/body\.appendChild\(log\)/);
 assert.match(js,/post-session cardio/i);
 assert.doesNotMatch(js,/afR3tPH6y_g|video\?v=/);
});
