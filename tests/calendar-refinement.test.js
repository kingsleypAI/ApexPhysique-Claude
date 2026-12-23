const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
test('calendar view controls are real keyboard-operable buttons',()=>{
 const js=read('20-home-calendar.js');
 assert.match(js,/class="forge-calendar-view-toggle"/);
 assert.match(js,/aria-expanded="false"/);
 assert.match(js,/aria-expanded="true"/);
 assert.match(js,/class="forge-calendar-month-nav" onclick="homeCalPrev()" aria-label="Previous month"/);
 assert.match(js,/class="forge-calendar-month-nav" onclick="homeCalNext()" aria-label="Next month"/);
});
test('week and month dates announce full dates, current date and workout state',()=>{
 const js=read('20-home-calendar.js');
 assert.match(js,/weekDateLabel=dt.toLocaleDateString/);
 assert.match(js,/monthDateLabel=dt.toLocaleDateString/);
 assert.match(js,/aria-current="date"/);
 assert.match(js,/class="home-month-date" data-date=/);
 assert.match(js,/var monthStatus=isRest?'rest day':trained?'workout logged':fut?'future date':'tap to log workout'/);
});
test('future dates stay disabled and rest-day schedule logic remains untouched',()=>{
 const js=read('20-home-calendar.js'),schedule=read('32-workout-schedule.js');
 assert.match(js,/var canToggle = !isFuture && !isRest/);
 assert.match(js,/var canToggle = !fut && !isRest/);
 assert.match(schedule,/moveWorkoutRestDayToWeekday/);
 assert.match(schedule,/setWorkoutRestDay/);
});
test('calendar refinement loads after legacy styles and is cached offline',()=>{
 const html=read('index.html'),sw=read('sw.js'),css=read('forge-calendar-refinement.css');
 assert.ok(html.indexOf('forge-calendar-refinement.css')>html.indexOf('forge-mobile-final-pass.css'));
 assert.match(sw,/forge-static-v76/);
 assert.match(sw,/\.\/forge-calendar-refinement\.css/);
 assert.match(css,/min-height:42px/);
 assert.match(css,/:focus-visible/);
});
