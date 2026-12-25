import fs from 'node:fs';
import assert from 'node:assert/strict';
const src=fs.readFileSync(process.argv[2],'utf8');
const code=src.slice(src.indexOf('    function compareCareer61'),src.indexOf('    async function openSeason61'));
assert.ok(code);
function node(tag,text){
 return {tag,text,children:[],append(...args){this.children.push(...args)},replaceChildren(...args){this.children=args}};
}
const btn=node,body=node('div'),table61=(cols,rows)=>rows;
const currentTab='career',requests=[];
const db={from(){return this},select(){return this},eq(){return this},order(){
 return new Promise((resolve,reject)=>requests.push({resolve,reject}));
}};
await eval('(async()=>{'+code+`
const a={display_name:'Jade',average_placement:'2.5',total_eliminations:0};
const b={display_name:'Fern',average_placement:5,total_eliminations:4};
for(const missing of [null,undefined,'','unknown']){
 const c={display_name:'Nova',average_placement:missing,total_eliminations:missing};
 assert.deepEqual([c,b,a].sort((x,y)=>compareCareer61(x,y,'average_placement')),[a,b,c]);
 assert.deepEqual([c,b,a].sort((x,y)=>compareCareer61(x,y,'total_eliminations')),[b,a,c]);
}
for(const failure of [false,true]){
 const old=profile61(a), latest=profile61(b);
 requests[1].resolve({data:[{season_name:'Two',character_name:'Fern'}]});
 await latest;
 const settled=JSON.stringify(body);
 if(failure)requests[0].reject(Error('Old failure'));
 else requests[0].resolve({data:[{season_name:'One',character_name:'Jade'}]});
 await old;
 assert.equal(JSON.stringify(body),settled);
 assert.ok(settled.includes('Two'));
 requests.length=0;
}
console.log('Career sorting and delayed profile success/error isolation passed');
})()`);
