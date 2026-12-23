'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'..','53-easy-access.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','forge-easy-access.css'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
test('easy access adds a clear home start action and optional guide',()=>{
 assert.match(js,/START TODAY’S WORKOUT/);
 assert.match(js,/HOW IT WORKS/);
 assert.match(js,/forgeEasySteps/);
});
test('exercise cards expose an explicit demo action and keyboard-accessible video',()=>{
 assert.match(js,/VIEW DEMO/);
 assert.match(js,/aria-label','Play exercise demonstration/);
 assert.match(js,/e\.key==='Enter'/);
 assert.match(css,/\.forge-easy-demo-button/);
});
test('easy access remains presentation-only and assets are loaded and cached',()=>{
 assert.match(js,/toggleCard\(card\)/);
 assert.match(html,/forge-easy-access\.css/);
 assert.match(html,/53-easy-access\.js/);
 assert.match(sw,/forge-static-v69/);
 assert.match(sw,/forge-easy-access\.css/);
 assert.match(sw,/53-easy-access\.js/);
});
