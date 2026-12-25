import assert from 'node:assert/strict';
import {projectCareers} from './career.mjs';
const row=(career_id,placement,eliminations=0,display_name='Echo')=>({career_id,display_name,placement,eliminations});
const first={season_id:'a',revision:1,season_order:1,visibility:'PUBLIC',completed:true,
  finale_published:true,champion_revealed:true,rows:[row('x',1,3),row('y',2)]};
const revision={...first,revision:2,rows:[row('x',2),row('y',1,1)]};
const second={...first,season_id:'b',season_order:2,rows:[
  row('x',1,4,'Return'),row('y',4,1),row('z',2),row('w',3)]};
const originals=[first,revision,second];
const copy=structuredClone(originals);
const list=projectCareers(originals);
assert.deepEqual(originals,copy);
assert.deepEqual(list,projectCareers([second,revision,first,first,
  {...revision,rows:[...revision.rows].reverse()}]));
assert.deepEqual(list[0],{id:'x',display_name:'Return',competitions:2,championships:1,
  total_eliminations:4,top_three_finishes:2,best_placement:1,average_placement:1.5,win_percentage:50});
assert.equal(list[1].top_three_finishes,1);
assert.equal(list.filter(x=>x.display_name==='Echo').length,3);
for(const hidden of [{visibility:'PRIVATE'},{completed:false},{finale_published:0},{champion_revealed:false}]){
  const unavailable={...revision,...hidden,get rows(){throw Error('Read hidden standings')}};
  assert.deepEqual(projectCareers([first,unavailable]),[]);
  assert.deepEqual(projectCareers([first,unavailable,revision]),[]);
  assert.deepEqual(projectCareers([unavailable,{...revision,revision:3}]),projectCareers([revision]));
}
assert.throws(()=>projectCareers([first,{...revision,revision:1}]),/Conflicting/);
for(const bad of [row('x',2),row('y',1),row('y',3),row('y',2,-1),row('y',2,0.5),row('',2)])
  assert.throws(()=>projectCareers([{...first,rows:[row('x',1),bad]}]));
console.log('Career rebuild passed duplicate, withdrawal, hidden finale, revision and same-name checks');
