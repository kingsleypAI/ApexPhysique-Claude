'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','28-home-progress.js'),'utf8');
test('home progress distinguishes total journey loss from the first gym check-in',()=>{
 assert.match(source,/startingWeight = 120\.0/);
 assert.match(source,/firstGymCheckin = 102\.0/);
 assert.match(source,/totalLost\.toFixed\(1\)\+'kg total lost'/);
 assert.match(source,/120kg starting weight → 102kg first gym check-in/);
 assert.doesNotMatch(source,/var gymStart = 102\.0/);
});
