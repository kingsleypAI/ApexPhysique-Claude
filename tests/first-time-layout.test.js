'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const layout=read('57-first-time-layout.js');
const css=read('forge-first-time-layout.css');
const index=read('index.html');
const sw=read('sw.js');
test('first-time layout assets load and are cached',()=>{
 assert.match(index,/57-first-time-layout\.js/);
 assert.match(index,/forge-first-time-layout\.css/);
 assert.match(sw,/forge-static-v84/);
 assert.match(sw,/\.\/57-first-time-layout\.js/);
 assert.match(sw,/\.\/forge-first-time-layout\.css/);
});
test('Home groups workout actions, daily briefing, fuel and collapsed intelligence',()=>{
 for(const id of ['forgeHomeSessionActions','forgeDailyBriefing','forgeHomeFuelGroup','forgeIntelligenceAccordion'])assert.match(layout,new RegExp(id));
 assert.match(layout,/intelligenceAccordion\.open=false/);
 assert.match(layout,/PRS · RULES · SUPPLEMENTS · TARGETS/);
 assert.match(layout,/forgeHomeRestDayControls/);
 assert.match(layout,/more\.appendChild\(heading\)/);
 assert.match(layout,/more\.appendChild\(friend\)/);
 assert.match(layout,/accordionAnchor\.insertAdjacentElement/);
 assert.match(layout,/brief\.appendChild\(nutritionBrief\)/);
});
test('Workouts use one dismissible tip, a strength drawer and one shared notes panel',()=>{
 assert.match(read('53-easy-access.js'),/forge-easy-guide-dismiss/);
 assert.doesNotMatch(read('54-easy-access-2.js'),/forge-workout-howto|addWorkoutProgress/);
 assert.match(layout,/forgeStrengthPlanDrawer/);
 assert.match(layout,/forgeActiveSessionNotes/);
 assert.match(layout,/program\.appendChild\(card\)/);
 assert.match(layout,/saveSessionNote\(day,value\)/);
 assert.match(css,/min-width:0!important/);
 assert.match(css,/forge-easy-demo-button\{flex:0 0 auto/);
});
test('Nutrition reset remains scoped to the active owner or friend profile and is confirmed',()=>{
 assert.match(read('41-personal-nutrition.js'),/forgeClearNutritionProfile/);
 assert.match(layout,/window\.confirm\('Clear this nutrition profile/);
 assert.match(layout,/forgeMoreFriendShare/);
 assert.match(layout,/COPY INVITE LINK/);
 assert.match(layout,/forgeNutritionShareControl/);
 assert.match(layout,/share\.appendChild\(profileShare\)/);
 assert.match(read('41-personal-nutrition.js'),/id="forgeCopyInvite"/);
 assert.match(layout,/Could not clear the nutrition profile/);
});
test('Shopping uses concise checked and remaining allowance labels and wider mobile titles',()=>{
 assert.match(read('33-shopping-budget.js'),/textContent='Checked'/);
 assert.match(read('33-shopping-budget.js'),/textContent='Remaining allowance'/);
 assert.ok(read('33-shopping-budget.js').includes('WEEKLY_BUDGET=MONTHLY_BUDGET*7/30'));
 assert.match(read('33-shopping-budget.js'),/money\(remainingAllowance\(limit,spend\)\)/);
 assert.match(css,/grid-template-columns:24px minmax\(0,1fr\) auto/);
});

test('More has no duplicate Home quick-action tiles and phase cards are tucked away',()=>{
 assert.match(layout,/quick\.remove\(\)/);
 assert.match(layout,/forgeProgrammePhases/);
 assert.match(layout,/forge-current-phase-chip/);
 assert.match(css,/forge-current-phase-chip/);
 assert.doesNotMatch(layout,/moreGrid\.appendChild\(quick\)/);
});
test('Font Awesome replaces emoji navigation and More icons',()=>{
 assert.match(read('38-forge-app-shell.js'),/fa-house/);
 assert.match(read('38-forge-app-shell.js'),/fa-book-open/);
 assert.match(index,/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome/);
});
test('Home weight and body-fat placeholders are never stale hardcoded measurements',()=>{
 assert.match(index,/id="homeStatWeight">—/);
 assert.match(index,/id="homeStatBF">—/);
 assert.doesNotMatch(index,/id="homeStatWeight">91\.7kg/);
 assert.doesNotMatch(index,/19\.9% BF — sub-20% achieved/);
});
test('Shopping budget explanation is reduced to one concise line',()=>{
 assert.match(index,/Planning estimate for seven dinners a week/);
 assert.doesNotMatch(index,/remaining budget is a real buffer for price changes/);
});

test('Current phase follows the active week in the repeating eight-week block',()=>{
 assert.match(layout,/var cycleWeek=weekNumber\?\(\(weekNumber-1\)%8\)\+1:null/);
 assert.match(layout,/phaseRanges=\[\{name:'Foundation',start:1,end:2\},\{name:'Strength',start:3,end:6\},\{name:'Definition',start:7,end:8\}\]/);
 assert.match(layout,/badge\.textContent=state==='CURRENT'\?'Current'/);
});
test('Next check-in placeholders do not show an invented countdown before a saved check-in',()=>{
 assert.match(index,/id="nextCheckinDays"[^>]*>—/);
});
