import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(process.argv[2],'utf8');
function fragment(a,b){
 const start=html.lastIndexOf(a),end=html.indexOf(b,start+1);
 assert(start>=0&&end>start,a);
 return html.slice(start,end);
}
class Elem{
 _value='';get value(){return this._value} set value(v){this._value=String(v)} children=[];options=[];disabled=false;
 append(...x){this.children.push(...x)}
 replaceChildren(){this.options=[];this.children=[];this.value=''}
 add(o){this.options.push(o);if(!this.value)this.value=o.value}
 addEventListener(k,fn){this['on'+k]=fn}
 scrollIntoView(){}
}
class Option{constructor(t,v){this.value=v}}
const window=new Elem(),notice113=new Elem(),noticeText113=new Elem();
const document={createElement:()=>new Elem()},els={},$=id=>els[id]??=new Elem(),activeEpisodeSeason=async()=>active,unwrap=r=>r.data;
let moderator=true,active="sample",loadAdminEpisodes,episodeEditorSeason,official=null,approved=false,prompts=0;
const confirm=()=>{prompts++;return approved},msg=t=>{if(t.startsWith('Error'))throw Error(t)},panel=new Elem();
const rows=[{id:'draft2',episode_number:2,title:'Test',content:'Sample',published:false}];
const db={auth:{onAuthStateChange(f){this.trigger=f}},rpc:()=>({data:true}),from(name){return {select(){return this},eq(){return this},order(){return {data:name==='episodes'?rows:[]}},maybeSingle(){return {data:null}}}}};
const navigator={clipboard:{writeText:async text=>assert.equal(JSON.parse(text).episode,2)}};
await eval('(async()=>{'+[
 fragment('function makeElement(tag, text)','async function checkModerator'),
 fragment('let season=null, roster=[]','const panel='),
 fragment('const newButton=actionButton(panel','const seasonLabel='),
 fragment('function replaceEditorAllowed()',"$('addEvent104').onclick"),
 fragment("$('episodeSelect111').onchange=","$('loadResults111').onclick").replace("await import('./unwritten-engine.js')","({getNarrativePackage:(data,plan,episode)=>({episode})})"),
 fragment('const narrativeControlsBase111=controls;', "$('logoutBtn').addEventListener"),
 fragment('function closeEditorSession()', 'const publicLoad113=loadPublic;'),
 fragment('loadAdminEpisodes=async function(', "$('saveEpisode').onclick")
].join('\n')+`
await loadAdminEpisodes();official={active:season,plan:{episodeCount:5}};controls();
const edit=$('adminEpisodes').children[0].children[2],text=$('episodeContent'),picker=$('episodeSelect111'),fallback=$('narrativeFallback111');
assert.equal(picker.options.length,5);
edit.onclick();assert.equal(picker.value,'2');assert.equal(prompts,0);
text.value='Draft change';edit.onclick();assert.equal(text.value,'Draft change');
newButton.onclick();assert.equal(text.value,'Draft change');
fallback.value='private';fallback.hidden=false;
picker.value='3';picker.onchange();assert.equal(fallback.value,'');assert.equal(fallback.hidden,true);
await $('prepareDraft111').onclick();assert.equal(text.value,'Draft change');assert.equal(prompts,3);
approved=true;edit.onclick();assert.equal(text.value,'Sample');assert.equal(picker.value,'2');
fallback.value='private';fallback.hidden=false;await $('copyNarrative111').onclick();
assert.equal(fallback.value,'');assert.equal(fallback.hidden,true);
newButton.onclick();assert.equal(text.value,'');assert.equal(prompts,4);
approved=false;$('episodeTitle').value='Title only';edit.onclick();assert.equal($('episodeTitle').value,'Title only');
// Same-season remote changes must not replace the locally loaded version.
const loaded=selected;
rows[0]={...rows[0],content:'changed remotely'};
await loadAdminEpisodes();
assert.equal(selected,loaded);
assert.equal($('episodeTitle').value,'Title only');
let stopped=false;
const testEvent=id=>({currentTarget:$(id),stopImmediatePropagation(){stopped=true}});
protectEditor(testEvent('logoutBtn'));assert.equal(stopped,true);
stopped=false;protectEditor(testEvent('refreshSeason64'));assert.equal(stopped,true);
active='next';await loadAdminEpisodes();
assert.equal(season,'sample');assert.equal(ready,false);assert.equal($('episodeTitle').value,'Title only');
approved=true;await loadAdminEpisodes();assert.equal(season,'next');assert.equal(ready,true);assert.equal($('episodeTitle').value,'');
let release;
active=new Promise(resolve=>release=resolve);
const slow=loadAdminEpisodes();
active='latest';await loadAdminEpisodes();
release('stale');await slow;
assert.equal(season,'latest');assert.equal(ready,true);
active=new Promise(resolve=>release=resolve);
const pendingGuard=guard();
await Promise.resolve();
let warned=false;
$('episodeTitle').value='Pending';
window.onbeforeunload({preventDefault(){warned=true}});
assert.equal(warned,true);
db.auth.trigger('INITIAL_SESSION');db.auth.trigger('TOKEN_REFRESHED');assert.equal(moderator,true);assert.equal($('episodeTitle').value,'Pending');
db.auth.trigger('SIGNED_OUT');
assert.equal(moderator,false);assert.equal($('episodeTitle').value,'');
assert.equal($('adminEpisodes').children.length,0);assert.equal(official,null);assert.equal(season,null);
assert.equal($('adminControls').hidden,true);
warned=false;window.onbeforeunload({preventDefault(){warned=true}});assert.equal(warned,false);
release('latest');
await assert.rejects(pendingGuard,/Season changed/);
console.log('Editor refresh, season switch, logout, stale reads, picker and clipboard checks passed')
})()`);
