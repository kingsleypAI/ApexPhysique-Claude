const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const source=read('44-forge-intelligence.js');

test('daily briefing module is loaded and cached by the app shell',()=>{
 const html=read('index.html'),sw=read('sw.js');
 assert.match(html,/44-forge-intelligence\.js/);
 assert.match(sw,/forge-static-v54/);
 assert.match(sw,/\.\/44-forge-intelligence\.js/);
});

test('briefing gives recovery-day guidance without pushing another workout',()=>{
 const window={};
 const document={readyState:'loading',addEventListener(){}};
 vm.runInNewContext(source,{window,document});
 const result=window.forgeBuildIntelligenceSummary({todayRest:true,todayWorkout:'Legs A',todayComplete:false,loggedFoodDays:0,avgCalories:0,avgProtein:0,profileReady:true,weight:90,goalWeight:85});
 assert.match(result.training,/planned recovery day/);
 assert.equal(result.goalRemaining,5);
});

test('briefing uses real logged-day averages and asks for consistent logging when data is absent',()=>{
 const window={};
 const document={readyState:'loading',addEventListener(){}};
 vm.runInNewContext(source,{window,document});
 const logged=window.forgeBuildIntelligenceSummary({todayRest:false,todayWorkout:'Push A',todayComplete:true,loggedFoodDays:4,avgCalories:1820,avgProtein:176,profileReady:true,weight:90,goalWeight:85});
 assert.match(logged.nutrition,/4 food-log days recorded/);
 assert.match(logged.nutrition,/1820 kcal and 176g protein/);
 const empty=window.forgeBuildIntelligenceSummary({todayRest:false,todayWorkout:'Push A',todayComplete:false,loggedFoodDays:0,avgCalories:0,avgProtein:0,profileReady:true,weight:null,goalWeight:85});
 assert.match(empty.nutrition,/No food entries logged/);
 assert.equal(empty.goalRemaining,null);
});

test('first-use nutrition profile is available without needing the special friend invite URL',()=>{
 const profile=read('41-personal-nutrition.js');
 assert.match(profile,/function init\(\)\{profile=read\(\);ensure\(\);/);
 assert.doesNotMatch(profile,/if\(!invite&&!profile\)return/);
 assert.match(profile,/form\.hidden=true/);
});

test('progress goal uses the saved personal goal weight, with a safe 85kg default',()=>{
 const progress=read('39-progress-dashboard.js');
 assert.match(progress,/function goalTarget\(\)/);
 assert.match(progress,/p\.goalWeight/);
 assert.match(progress,/return 85/);
 assert.match(progress,/TO '\+target\+'KG GOAL/);
});