import fs from 'node:fs';
import assert from 'node:assert/strict';
const s=fs.readFileSync(process.argv[2],'utf8');
const fragment=s.slice(s.indexOf('    const cinematicCatalog ='),s.indexOf('    // Current Arena episode reader'));
assert.ok(fragment.includes("['cinematics','Cinematics']"));
class El {
 constructor(tag,text){this.tag=tag;this.textContent=text}
 children=[];selectedIndex=0;
 append(...items){this.children.push(...items)}
 replaceChildren(...items){this.children=items}
 setAttribute(k,v){this[k]=v}
 add(item){this.append(item)}
 pause(){this.paused=true}
 querySelectorAll(tag){return this.children.flatMap(x=>x.tag===tag?[x]:x.querySelectorAll?.(tag)??[])}
}
const node=(...a)=>new El(...a),body=node('div'),menu=node('div'),legacy={style:{}};
const window={addEventListener(){}},document={baseURI:'https://example.org/game/',addEventListener(){}},location=new URL(document.baseURI);
let onhide,currentTab='champions',careers,seasons,champions;
class MutationObserver{constructor(fn){onhide=fn} observe(){}}
class Option{}
const btn=(label,onclick)=>Object.assign(node('button'),{label,onclick}),hall61=()=>body.replaceChildren(),career61=hall61,archives61=hall61,records61=hall61;
const fetch61=async()=>{throw Error('offline')};
await eval('(async()=>{'+fragment+`
const tab=menu.children.find(t=>t.label==='Cinematics');
tab.onclick();assert.equal(tab['aria-pressed'],'true');
assert.equal(body.children[1].role,'status');assert.equal(body.querySelectorAll('video').length,0);
for(const bad of ['javascript:x.mp4','data:text/a.mp4','http://insecure.example/x.mp4','https://a:b@example.org/x.mp4','x.webm',null])assert.equal(clipUrl61(bad),null);
assert.equal(clipUrl61('videos/a.mp4'),'https://example.org/game/videos/a.mp4');
cinematicCatalog.push({title:'Fixture A',season:'One',thumbnail:'a.webp',src:'videos/a.mp4'},{title:'Fixture B',season:'Two',thumbnail:'data:text/a.jpg',src:'https://media.example/b.MP4?x=1'});
tab.onclick();
const a=body.querySelectorAll('video')[0];assert.equal(a.preload,'none');assert.ok(a.controls);
const picker=body.querySelectorAll('select')[0];if(fragment.includes('cinemaSeason61')){
 assert.equal(picker.children.length,3);
 const buttons=body.querySelectorAll('button');
 assert.equal(buttons.length,2);
 assert.equal(a.poster,'https://example.org/game/a.webp');
 assert.equal(body.querySelectorAll('img').length,1);
 assert.equal(body.querySelectorAll('img')[0].alt,'');
 assert.equal(buttons[0].querySelectorAll('strong')[0].textContent,'Fixture A');
 assert.equal(buttons[0]['aria-pressed'],'true');
 buttons[1].onclick();assert.equal(buttons[1]['aria-pressed'],'true');
 assert.equal(buttons[0]['aria-pressed'],'false');
 picker.selectedIndex=2;picker.onchange();
 assert.equal(body.querySelectorAll('button').length,1);
 assert.equal(body.querySelectorAll('img').length,0);
}else{picker.selectedIndex=1;picker.onchange();}
assert.ok(a.paused);
const b=body.querySelectorAll('video')[0];assert.equal(b.src,'https://media.example/b.MP4?x=1');
legacy.hidden=true;onhide();assert.ok(b.paused);
b.paused=false;menu.children[0].onclick();assert.ok(b.paused);
await loadLegacy61();tab.onclick();await loadLegacy61();assert.equal(body.querySelectorAll('video').length,1);
console.log('Cinematics offline checks passed');
})()`);
