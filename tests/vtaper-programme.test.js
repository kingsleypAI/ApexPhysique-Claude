const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
test('V-Taper PPLPPL programme contains the exact six-session A/B exercise order',()=>{
 const js=read('63-vtaper-programme.js');
 for(const name of ['Dumbbell Bench Press','Overhead Press','Cable Lateral Raise','Cable Fly','Cable Tricep Pushdown',"Farmer's Carry",'Incline DB Press','Dips','Overhead Tricep Extension','Plate Pinch Hold','Chest-Supported T-Bar Row','Assisted Pull-Up','Barbell Curl','Reverse Barbell Curl','Barbell Row','Lat Pulldown','Hammer Curl','Dead Hang','Goblet Squat','Romanian Deadlift','Leg Press','Leg Extension','Leg Curl','Standing Calf Raise','Hanging Knee Raises','Decline Bench Crunch','Wrist Curl'])assert.ok(js.includes(name),name);
 assert.match(js,/a:\["Goblet Squat","Romanian Deadlift","Leg Press","Standing Calf Raise","Hanging Knee Raises","Wrist Curl"\]/);
 assert.match(js,/b:\["Leg Press","Leg Extension","Leg Curl","Standing Calf Raise","Decline Bench Crunch","Wrist Curl"\]/);
});
test('RDL is created with its own completion and working-weight history keys',()=>{
 const js=read('63-vtaper-programme.js');
 assert.match(js,/goblet_squat\/g,'romanian_deadlift'/);
 assert.match(js,/tick-romanian_deadlift/);
 assert.match(js,/replace\(\/Goblet Squat\/g,'Romanian Deadlift'\)/);
});
test('leg press uses three sets on Legs A and four on Legs B; cardio is recovery-aware',()=>{
 const js=read('63-vtaper-programme.js');
 assert.match(js,/variant==='a'\?'3×6–10':'4×6–10'/);
 assert.match(js,/Skip it after either leg session/);
 assert.match(js,/3–4k steps daily/);
});
test('nutrition target is 140–160g protein while calories remain 1,700–1,900',()=>{
 const nutrition=read('34-smart-nutrition.js'),html=read('index.html');
 assert.match(nutrition,/proteinFloor:140/);
 assert.match(nutrition,/proteinMax:160/);
 assert.match(html,/140–160g protein/);
 assert.match(html,/1,700–1,900 kcal/);
});
test('new programme script is loaded and precached; release version is bumped',()=>{
 const html=read('index.html'),sw=read('sw.js'),release=read('61-release-data.js');
 assert.match(html,/63-vtaper-programme\.js/);
 assert.match(sw,/forge-static-v99/);
 assert.match(sw,/\.\/63-vtaper-programme\.js/);
 assert.match(release,/APP_VERSION:'1\.2\.4'/);
});

test('phase labels and workout timing share the repeating six-week cycle', () => {
 const layout=read('57-first-time-layout.js');
 const main=read('02-main-features.js');
 const enhancements=read('31-forge-enhancements.js');
 assert.match(layout, /\(weekNumber-1\)%6/);
 assert.match(layout, /start:3,end:4/);
 assert.match(layout, /start:5,end:6/);
 assert.match(enhancements, /· Foundation/);
 assert.match(enhancements, /· Strength/);
 assert.match(main, /getCurrentPhase\(week\)/);
 assert.doesNotMatch(layout, /%8\)\+1/);
});

test('each A/B session is explicitly listed and the full view exposes both session headings',()=>{
 const programme=read('63-vtaper-programme.js'),renderer=read('65-canonical-workout-ui-fix.js');
 for(const label of ['MONDAY','FRIDAY','TUESDAY','SATURDAY','WEDNESDAY','SUNDAY'])assert.ok(programme.includes(label),label);
 assert.match(programme,/PLANS\[day\]\.a\.concat\(PLANS\[day\]\.b\)/);
 assert.match(programme,/SHARED EXERCISES · INCLUDED IN BOTH SESSIONS/);
 assert.match(renderer,/\.forge-session-heading/);
 assert.match(renderer,/full\|\|\(section&&section.id===p.section&&\(!variant\|\|variant==='both'\|\|variant===p.variant\)\)/);
});
test('home gym schedule uses the confirmed 6pm training time',()=>{
 const html=read('index.html');
 assert.match(html,/>6:00pm<\/div>/);
 assert.doesNotMatch(html,/>6:00am<\/div>/);
});
