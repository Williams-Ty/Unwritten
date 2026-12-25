// Specification exercise only. No network, database, real seasons, or production RPC.
// This single-writer model cannot establish transaction isolation or database permissions.
import assert from 'node:assert/strict';
const fixture = [
  [['kill','Birch','Coral'],['arena',null,'Drift']],
  [['revive',null,'Coral'],['kill','Aster','Birch']],
  [['kill','Aster','Coral']]
];
let state={revision:0,published:[],champion:null,rows:Object.fromEntries(
 ['Aster','Birch','Coral','Drift'].map(id=>[id,{alive:true,kills:0,place:null}]))};
function publish(role,number,failAt='',expectedRevision=state.revision){
 if(role!=='moderator')throw Error('permission');
 if(state.published.includes(number))throw Error('duplicate');
 if(expectedRevision!==state.revision)throw Error('stale revision');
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
   assert.equal(rows[draft.champion].alive,true);
   const places=Object.values(rows).map(r=>r.place).sort((a,b)=>a-b);
   assert.deepEqual(places,places.map((_,i)=>i+1));
   assert.equal(Object.values(rows).reduce((n,r)=>n+r.kills,0),fixture.flat().filter(([type])=>type==='kill').length);
   stage('finale');
 }
 stage('commit');
 draft.revision++;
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
// Both requests read the same snapshot, then enter a serialized commit section.
async function race(number){
 const revision=state.revision;
 const requests=[0,1].map(async()=>{
   await Promise.resolve();
   publish('moderator',number,'',revision);
 });
 const results=await Promise.allSettled(requests);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 assert.match(results.find(x=>x.status==='rejected').reason.message,/duplicate/);
 assert.equal(state.revision,revision+1);
 assert.equal(state.published.filter(n=>n===number).length,1);
}
await race(1);
assert.equal(state.champion,null);
assert.equal(state.rows.Birch.kills,1);
assert.equal(state.rows.Drift.alive,false);
reject('moderator',1,'duplicate');
reject('moderator',2,'rollback','event');
const saved=structuredClone(state);
assert.throws(()=>publish('moderator',2,'',saved.revision-1),/stale revision/);
assert.deepEqual(state,saved);
publish('moderator',2);
assert.equal(state.champion,null);
assert.equal(state.rows.Coral.alive,true);
assert.equal(state.rows.Coral.place,null);
assert.equal(state.rows.Birch.alive,false);
reject('moderator',3,'rollback','finale');
await race(3);
assert.equal(state.champion,'Aster');
assert.equal(state.rows.Aster.kills,2);
assert.deepEqual(Object.values(state.rows).map(r=>r.place),[1,3,2,4]);
reject('moderator',3,'duplicate');
const finished=structuredClone(state);
reject('moderator',4,'sequence');
assert.deepEqual(state,finished);
assert.deepEqual(state.published,[1,2,3]);
console.log('Overlapping request model passed for opening and finale. Stale revision rejected.');
console.log('Offline model passed. No database or production behavior verified.');
