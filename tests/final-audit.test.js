const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

test('static application markup has no duplicate IDs',()=>{
  const html=read('index.html');
  const ids=[...html.matchAll(/\\bid\\s*=\\s*["']([^"']+)["']/g)].map(match=>match[1]);
  const duplicates=[...new Set(ids.filter((id,index)=>ids.indexOf(id)!==index))];
  assert.deepEqual(duplicates,[]);
});

test('More hub controls all have a live action handler and the hub is initialized once',()=>{
  const shell=read('38-forge-app-shell.js');
  const actions=[...shell.matchAll(/data-more-action="([^"]+)"/g)].map(match=>match[1]);
  for(const action of [...new Set(actions)]) assert.ok(shell.includes("action==='"+action+"'"),'Missing More action: '+action);
  assert.match(shell,/if\\(document\\.getElementById\\('forge-bottom-nav'\\)\\)return/);
  assert.match(shell,/if\\(document\\.getElementById\\('tab-more'\\)\\)return/);
});

test('bottom navigation and workout timer occupy separate mobile and desktop space',()=>{
  const css=read('forge-premium-suite.css');
  assert.match(css,/@media\\(max-width:899px\\)\\{\\.sticky-timer\\{bottom:calc\\(58px \\+ env\\(safe-area-inset-bottom,0px\\)\\)/);
  assert.match(css,/@media\\(min-width:900px\\)\\{\\.sticky-timer\\{bottom:calc\\(83px \\+ env\\(safe-area-inset-bottom,0px\\)\\)/);
  assert.match(css,/#tab-program\\{padding-bottom:calc\\(/);
  assert.match(css,/overflow-x:hidden/);
});

test('Step 5 stylesheet is already loaded and cached for offline use',()=>{
  const html=read('index.html'),sw=read('sw.js');
  assert.match(html,/forge-premium-suite\\.css/);
  assert.match(sw,/\\.\/forge-premium-suite\\.css/);
});

test('application is a vanilla JavaScript PWA with no React component-key surface',()=>{
  const html=read('index.html');
  assert.doesNotMatch(html,/<script[^>]+react(?:-dom)?/i);
  assert.match(html,/38-forge-app-shell\\.js/);
});
