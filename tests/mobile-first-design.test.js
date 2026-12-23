'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const css=read('forge-mobile-first.css'),html=read('index.html'),sw=read('sw.js');
test('mobile-first stylesheet loads after all legacy presentation layers and is cached',()=>{
 assert.match(html,/forge-mobile-first\.css/);assert.match(sw,/forge-mobile-first\.css/);assert.match(sw,/forge-static-v75/);
});
test('mobile layouts reflow without forcing horizontal page overflow',()=>{
 assert.match(css,/max-width:100%/);assert.match(css,/overflow-x:hidden!important/);assert.match(css,/@media\(max-width:360px\)/);
 assert.match(css,/#tab-program \[onclick\*="openYT\("/);assert.match(css,/grid-template-columns:minmax\(64px,76px\) minmax\(0,1fr\) 22px/);
});
test('Home promotes the workout action and keeps the calendar and rest-day controls compact',()=>{
 assert.match(css,/data-forge-dest="workout"\]\{grid-column:1\/-1/);assert.match(css,/#homeMiniCal/);assert.match(css,/#forgeHomeRestDayControls/);
 assert.match(css,/forge-home-nutrition-card\{display:none/);
});
test('touch controls, focus visibility and reduced motion are covered',()=>{
 assert.match(css,/button\{min-height:44px\}/);assert.match(css,/:focus-visible/);assert.match(css,/prefers-reduced-motion:reduce/);
});
