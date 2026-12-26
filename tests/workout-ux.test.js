const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
test('workout UX module is loaded after workout markup and cached offline',()=>{const html=read('index.html'),sw=read('sw.js');assert.match(html,/56-workout-ux\\.js/);assert.match(html,/forge-workout-ux\\.css/);assert.match(sw,/forge-static-v100/);assert.match(sw,/\\.\\/56-workout-ux\\.js/);assert.match(sw,/\\.\\/forge-workout-ux\\.css/);});
test('exercise headers are keyboard operable and expose expanded state',()=>{const js=read('56-workout-ux.js');assert.match(js,/setAttribute\\('role','button'\\)/);assert.match(js,/setAttribute\\('tabindex','0'\\)/);assert.match(js,/event\\.key==='Enter'\\|\\|event\\.key===' '/);assert.match(js,/aria-expanded/);assert.match(js,/aria-controls/);});
test('weight logging clearly uses one working load across all sets',()=>{const js=read('56-workout-ux.js'),html=read('index.html');assert.match(js,/WORKING WEIGHT · SAME LOAD FOR ALL SETS/);assert.match(js,/use the same load for all working sets/);assert.match(js,/Log working weight for/);assert.match(html,/class="ex-weight-input"/);assert.doesNotMatch(html,/set-by-set weight|weight for each set/i);});
test('workout cards and logging controls remain thumb-friendly and responsive',()=>{const css=read('forge-workout-ux.css');assert.match(css,/min-height:58px/);assert.match(css,/min-height:48px/);assert.match(css,/:focus-visible/);assert.match(css,/@media\\(max-width:360px\\)/);});
test('exercise titles wrap instead of being clipped and demo links use exercise-specific search fallback',()=>{const css=read('forge-workout-ux.css'),js=read('56-workout-ux.js'),yt=read('22-youtube.js');assert.match(css,/white-space:normal!important/);assert.match(css,/overflow-wrap:anywhere!important/);assert.match(js,/window\\.openYT\\(video\\[1\\],name\\.textContent\\.trim\\(\\)\\)/);assert.match(yt,/youtube\\.com\\/results\\?search_query=/);});
test('Today Only and Full Programme are applied as one final visibility state after legacy renderers',()=>{
 const js=read('65-workout-visibility-guard.js'),html=read('index.html'),sw=read('sw.js');
 assert.match(html,/65-workout-visibility-guard\\.js/);assert.match(sw,/forge-static-v100/);
 assert.match(js,/wrap\\('applyWorkoutView'\\)/);assert.match(js,/wrap\\('setWorkoutView'\\)/);assert.match(js,/wrap\\('applyABVariant'\\)/);
 assert.match(js,/mode==='full'\\?'full':'today'/);assert.match(js,/section\\.style\\.display=active\\?'block':'none'/);
 assert.match(js,/value==='both'\\|\\|value===session\\.variant/);assert.match(js,/MutationObserver/);assert.match(js,/pageshow/);
 assert.doesNotMatch(js,/getComputedStyle\\(section\\)/);
});
test('service worker updates core assets on first load and tolerates a missing optional cache entry',()=>{
 const sw=read('sw.js');assert.match(sw,/Promise\\.all\\(CORE\\.map\\(asset=>cache\\.add\\(asset\\)\\.catch\\(\\(\\)=>null\\)\\)\\)/);
 assert.match(sw,/fetch\\(req\\)\\.then\\(response=>/);assert.match(sw,/caches\\.match\\(req\\)/);assert.doesNotMatch(sw,/const cached=caches\\.match\\(req\\)/);
});