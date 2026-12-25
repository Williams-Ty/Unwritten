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
 focus(){this.focused=true}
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
// Check the authored catalog first, then test deterministic fixtures.
assert.equal(validFilms61(cinematicCatalog).length,cinematicCatalog.length,
 'Remove invalid or duplicate Cinematics entries');
for(const film of cinematicCatalog){
 if(film.thumbnail!=null)assert.ok(clipUrl61(film.thumbnail,true),'Invalid thumbnail for '+film.title);
}
cinematicCatalog.length=0;
tab.onclick();assert.equal(tab['aria-pressed'],'true');
assert.equal(body.children[1].role,'status');assert.equal(body.querySelectorAll('video').length,0);
for(const bad of ['javascript:x.mp4','data:text/a.mp4','http://insecure.example/x.mp4','https://a:b@example.org/x.mp4','x.webm',null])assert.equal(clipUrl61(bad),null);
assert.equal(clipUrl61('videos/a.mp4'),'https://example.org/game/videos/a.mp4');
cinematicCatalog.push(null,{title:'',src:'blank.mp4'},{title:'Object',src:'broken.mp4',season:{}});
cinematicCatalog.push({title:'Fixture A',season:'One',thumbnail:'a.webp',src:'videos/a.mp4'},{title:'Fixture B',season:'Two',thumbnail:'data:text/a.jpg',src:'https://media.example/b.MP4?x=1'});
cinematicCatalog.push({title:'Duplicate',src:'./videos/a.mp4'});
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
 assert.equal(a.focused,undefined);assert.equal(a.tabIndex,0);
 a.currentTime=12;
 buttons[0].onclick();assert.ok(a.focused);assert.equal(body.querySelectorAll('video')[0],a);
 assert.equal(a.currentTime,12);
 a.onerror();assert.match(body.querySelectorAll('p')[0].textContent,/retry/);
 buttons[0].onclick();const retry=body.querySelectorAll('video')[0];
 assert.notEqual(retry,a);assert.ok(retry.focused);
 a.onerror();buttons[0].onclick();assert.equal(body.querySelectorAll('video')[0],retry);
 buttons[1].onclick();assert.equal(buttons[1]['aria-pressed'],'true');
 assert.equal(buttons[0]['aria-pressed'],'false');
 assert.ok(retry.paused);assert.ok(body.querySelectorAll('video')[0].focused);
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
