// Specification exercise only. No network, database, real seasons, or production RPC.
// This single-writer model cannot establish transaction isolation or database permissions.
import assert from 'node:assert/strict';
const fixture = [
  [['kill','Birch','Coral'],['arena',null,'Drift']],
  [['revive',null,'Coral'],['kill','Aster','Birch']],
  [['kill','Aster','Coral']]
];
let state={published:[],champion:null,rows:Object.fromEntries(
 ['Aster','Birch','Coral','Drift'].map(id=>[id,{alive:true,kills:0,place:null}]))};
function publish(role,number,failAt=''){
 if(role!=='moderator')throw Error('permission');
 if(state.published.includes(number))throw Error('duplicate');
 if(number!==state.published.length+1||!fixture[number-1])throw Error('sequence');
 const draft=structuredClone(state);
 const rows=draft.rows;
 const stage=name=>{if(name===failAt)throw Error('rollback')};
 draft.published.push(number);
 stage('import');
 for(const [type,actor,target] of fixture[number-1]){
   const row=rows[target];
   if(type==='revive'){
     assert.equal(row.alive,false);
     // Remove the revived contender from the elimination order.
     for(const other of Object.values(rows))if(!other.alive && other.place<row.place)other.place++;
     row.alive=true;row.place=null;
   }else{
     assert.equal(row.alive,true);
     if(type==='kill'){
       assert.ok(rows[actor].alive&&actor!==target);
       rows[actor].kills++;
     }else assert.equal(type,'arena');
     row.place=Object.values(rows).filter(r=>r.alive).length;
     row.alive=false;
   }
   const places=Object.values(rows).filter(r=>!r.alive).map(r=>r.place);
   assert.equal(new Set(places).size,places.length);
   stage('event');
 }
 if(number===fixture.length){
   const survivors=Object.keys(rows).filter(id=>rows[id].alive);
   assert.equal(survivors.length,1);
   draft.champion=survivors[0];
   rows[draft.champion].place=1;
   stage('finale');
 }
 stage('commit');
 state=draft;
}
function reject(role,n,reason,stage){
 const prior=structuredClone(state);
 assert.throws(()=>publish(role,n,stage),new RegExp(reason));
 assert.deepEqual(state,prior);
}
reject('viewer',1,'permission');
reject('moderator',2,'sequence');
for(const stage of ['import','event','commit'])reject('moderator',1,'rollback',stage);
publish('moderator',1);
assert.equal(state.champion,null);
assert.equal(state.rows.Birch.kills,1);
assert.equal(state.rows.Drift.alive,false);
reject('moderator',1,'duplicate');
publish('moderator',2);
assert.equal(state.champion,null);
assert.equal(state.rows.Coral.alive,true);
assert.equal(state.rows.Coral.place,null);
assert.equal(state.rows.Birch.alive,false);
reject('moderator',3,'rollback','finale');
publish('moderator',3);
assert.equal(state.champion,'Aster');
assert.equal(state.rows.Aster.kills,2);
assert.deepEqual(Object.values(state.rows).map(r=>r.place),[1,3,2,4]);
reject('moderator',3,'duplicate');
console.log('Offline model passed. No database or production behavior verified.');
