'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'..','54-easy-access-2.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','forge-easy-access-2.css'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
test('invite onboarding explains the three-step path and keeps age requirements visible',()=>{
 assert.match(js,/WELCOME TO FORGE/);assert.match(js,/SET UP MY PROFILE/);
 assert.match(js,/forgeGetNutritionProfile/);assert.match(js,/ages 16\+/);
 assert.match(js,/forge_friend_nutrition_profile_v1|forgeGetNutritionProfile/);
});
test('friend setup makes optional preferences secondary without changing the underlying form',()=>{
 assert.match(js,/forge-invite-optional/);assert.match(js,/goalWeight/);
 assert.match(js,/form\.addEventListener\('submit'/);
});
test('guided workout includes demo instructions and next exercise navigation',()=>{
 assert.match(js,/VIEW DEMO/);assert.match(js,/NEXT EXERCISE/);
 assert.match(js,/toggleCard\(next\)/);assert.match(css,/\.forge-next-exercise/);
});
test('assets load and cache under a new service worker version',()=>{
 assert.match(html,/forge-easy-access-2\.css/);assert.match(html,/54-easy-access-2\.js/);
 assert.match(sw,/forge-static-v72/);assert.match(sw,/forge-easy-access-2\.css/);assert.match(sw,/54-easy-access-2\.js/);
});
