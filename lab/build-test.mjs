import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const engine=readFileSync(new URL('../unwritten-engine.js',import.meta.url),'utf8');
const block=(a,b)=>{
 const start=html.indexOf(a),end=html.indexOf(b,start+1);
 assert.ok(start>=0&&end>start,a);
 return html.slice(start,end);
};
class Element {
 children=[];value=0;
 append(...entries){this.children.push(...entries)}
 replaceChildren(...entries){this.children=entries}
}
const fields=new Map();
function $(id){
 assert.ok(html.includes('id="'+id+'"')||['background','height','weapon'].includes(id)||/^v\d$/.test(id),id);
 if(!fields.has(id))fields.set(id,new Element());
 return fields.get(id);
}
const ctx=vm.createContext({$,document:{createElement:()=>new Element()},assert});
vm.runInContext(block('const A=[','const equipment=Object.freeze')+block('const defaults=[',"let profileText=")
 +block('function bonuses(){',"$('reset').onclick=")+
 'globalThis.controls={A,stats,weapons,refresh,builderWeights,scoreBuild,bonuses}',ctx);
const {A,stats,weapons,refresh,builderWeights,scoreBuild,bonuses}=ctx.controls;
const names=JSON.parse(engine.match(/maxEnhanced:\d+,names:(\[[^\]]+\])/)[1]);
assert.deepEqual(Array.from(A,n=>n.toLowerCase().replaceAll(' ','_')),names);
const all=new Map([...engine.matchAll(/(\w+):\{damage:\d+,speed:\d+,reach:\d+,staminaCost:\d+,weights:(\[[\d,]+\])/g)]
 .map(([,name,list])=>[name,JSON.parse(list)]));
assert.equal(weapons.length,11);
for(const [weapon] of weapons){
 assert.deepEqual(Array.from(builderWeights[weapon]),all.get(weapon));
 assert.equal(builderWeights[weapon].reduce((a,b)=>a+b),100);
}
const rows=()=>$('buildRows').children;
assert.equal(rows().length,0);
$('height').value=3;$('background').value=5;$('weapon').value=8;
stats.splice(0,7,20,15,15,10,10,20,10);
$('buildCompare').open=true;$('buildCompare').ontoggle();
assert.equal(rows().length,11);
assert.equal($('pinBuild').disabled,false);
const hammer=()=>rows().find(r=>r.children[0].textContent.startsWith('Hammer')).children;
assert.equal(hammer()[1].textContent,'20.95');
$('pinBuild').onclick();
stats[0]-=5;stats[3]+=5;
refresh();
assert.equal(hammer()[2].textContent,'20.95');
assert.equal(hammer()[3].textContent,'-2.50');
$('weapon').value=10;
refresh();
assert.match($('weaponMix').textContent,/Rapier.*Speed 30%.*Strategy 20%.*Combat Skill 35%/);
assert.match($('pinnedSummary').textContent,/Hammer/);
stats[0]--;refresh();assert.equal($('pinBuild').disabled,true);
$('clearBuild').onclick();assert.equal(hammer()[2].textContent,'—');
assert.equal($('pinnedSummary').textContent,'');
console.log('All 11 weapon weights match the engine. Builder pin, changes and clear passed.');
