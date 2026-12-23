'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const dash=fs.readFileSync(path.join(root,'36-home-dashboard.js'),'utf8');
const css=fs.readFileSync(path.join(root,'forge-mobile-refinement.css'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
test('Home keeps workout first and secondary dashboard panels optional',()=>{
 assert.match(dash,/forgeHomeQuickActions/);assert.match(dash,/food &amp; log/i);assert.match(dash,/recipes/i);
 assert.match(dash,/homeMoreContent/);assert.match(dash,/forge-home-secondary-panel/);
 assert.match(css,/#homeMiniCal/);assert.match(css,/#homeMoreBtn\.forge-home-more-toggle/);
 assert.match(css,/forge-home-nutrition-card\{display:none/);
});
test('weekly rest-day control remains visible without another tap',()=>{
 assert.match(dash,/forge-home-rest-day-card/);assert.match(dash,/weeklyRestDaySelect/);assert.match(dash,/hero\.after\(scheduleSection\)/);assert.doesNotMatch(dash,/createElement\('details'\)/);
 assert.match(css,/forge-home-rest-day-card/);
});
test('workout exercise demos and cards fit narrow mobile viewports',()=>{
 assert.match(css,/#tab-program \.wcard/);assert.match(css,/width:100%!important/);
 assert.match(css,/overflow-wrap:anywhere/);assert.match(css,/@media\(max-width:390px\)/);
});
test('mobile refinement assets are loaded and cached',()=>{
 assert.match(html,/forge-mobile-refinement\.css/);assert.match(sw,/forge-static-v74/);assert.match(sw,/forge-mobile-refinement\.css/);
});
