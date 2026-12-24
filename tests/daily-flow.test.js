'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const dash=fs.readFileSync(path.join(root,'36-home-dashboard.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
test('Home quick actions provide direct workout, nutrition and recipe navigation',()=>{
 assert.match(dash,/forgeHomeQuickActions/);assert.match(dash,/goToTodayWorkout/);
 assert.match(dash,/navTo\(dest/);assert.match(dash,/data-forge-dest="nutrition"/);assert.match(dash,/data-forge-dest="recipes"/);
 assert.match(html,/55-daily-flow\.js/);assert.match(html,/forge-daily-flow\.css/);
});
test('Home never presents generic calorie or protein numbers as personal targets',()=>{
 assert.match(dash,/t\?t\.calories\.toLocaleString\('en-GB'\)\+' kcal':'Complete setup for targets'/);
 assert.match(dash,/t\?t\.protein\+'g':'Complete setup for targets'/);
 assert.match(dash,/No personal nutrition plan is set up yet/);
 assert.doesNotMatch(dash,/:'1,700–1,900'/);assert.doesNotMatch(dash,/:'180g'/);
});
test('daily-flow assets are included in the refreshed offline cache',()=>{
 assert.match(sw,/forge-static-v74/);assert.match(sw,/55-daily-flow\.js/);assert.match(sw,/forge-daily-flow\.css/);
});
