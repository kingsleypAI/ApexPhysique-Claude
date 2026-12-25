const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

test('release data has one current version and concise historical entries',()=>{
 const window={};vm.runInNewContext(read('61-release-data.js'),{window});
 const data=window.FORGE_RELEASES;
 assert.equal(window.APP_VERSION,data.APP_VERSION);
 assert.equal(data.CHANGELOG[0].version,data.APP_VERSION);
 assert.equal(data.APP_VERSION,'1.2.0');
 for(const release of data.CHANGELOG){
  assert.ok(release.version&&release.date&&release.title);
  assert.ok(release.bullets.length>=2&&release.bullets.length<=4);
 }
});

test('automatic What's New uses the version key and silently seeds first-time installs',()=>{
 const source=read('62-release-notes.js');
 assert.match(source,/forge_last_seen_version/);
 assert.match(source,/if\(seen===null\)[\s\S]*localStorage\.setItem\(K,V\)[\s\S]*return/);\n assert.match(source,/hasLegacyData=true/);\n assert.match(source,/seen='1\\.1\\.0'/);
 assert.match(source,/if\(seen!==V\)[\s\S]*open\('whats-new'\)/);
 assert.match(source,/data-release-dismiss/);
 assert.match(source,/e\.target===overlay/);
 assert.match(source,/e\.key==='Escape'/);
 assert.match(source,/dismiss\(whats\)/);
});

test('More gets a permanent versioned Changelog item with a preview action',()=>{
 const source=read('62-release-notes.js');
 assert.match(source,/data-release-action="changelog"/);
 assert.match(source,/forge-more-version/);
 assert.match(source,/data-release-preview/);
 assert.match(source,/FORGE_OPEN_WHATS_NEW/);
 assert.match(source,/FORGE_OPEN_CHANGELOG/);
});

test('release data, UI and stylesheet are loaded and precached',()=>{
 const html=read('index.html'),sw=read('sw.js');
 for(const asset of ['61-release-data.js','62-release-notes.js','forge-release-notes.css']){
  assert.ok(html.includes(asset),'index.html must load '+asset);
  assert.ok(sw.includes('./'+asset),'service worker must precache '+asset);
 }
 assert.match(sw,/forge-static-v92/);
});
