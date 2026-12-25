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
const document={createElement:()=>new Elem()},els={},$=id=>els[id]??=new Elem(),moderator=true,activeEpisodeSeason=async()=>'sample',unwrap=r=>r.data;
let loadAdminEpisodes,episodeEditorSeason,official=null,approved=false,prompts=0;
const confirm=()=>{prompts++;return approved},msg=t=>{if(t.startsWith('Error'))throw Error(t)},panel=new Elem();
const rows=[{id:'draft2',episode_number:2,title:'Test',content:'Sample',published:false}];
const db={rpc:()=>({data:true}),from(name){return {select(){return this},eq(){return this},order(){return {data:name==='episodes'?rows:[]}},maybeSingle(){return {data:null}}}}};
const navigator={clipboard:{writeText:async text=>assert.equal(JSON.parse(text).episode,2)}};
await eval('(async()=>{'+[
 fragment('function makeElement(tag, text)','async function checkModerator'),
 fragment('let season=null, roster=[]','const panel='),
 fragment('const newButton=actionButton(panel','const seasonLabel='),
 fragment('function replaceEditorAllowed()',"$('addEvent104').onclick"),
 fragment("$('episodeSelect111').onchange=","$('loadResults111').onclick").replace("await import('./unwritten-engine.js')","({getNarrativePackage:(data,plan,episode)=>({episode})})"),
 fragment('const narrativeControlsBase111=controls;', "$('logoutBtn').addEventListener"),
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
console.log('Editor checks passed')
})()`);
