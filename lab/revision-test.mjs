// Offline optimistic concurrency specification. No database or network.
// Each slot is an immutable draft version staged before committing. Only the
// version referenced by the shared head is visible to readers.
import assert from 'node:assert/strict';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';
const proposals=[
 {season:'fiction',episode:2,body:'Saved',published:false},
 {season:'fiction',episode:2,body:'Left',published:false},
 {season:'fiction',episode:2,body:'Right',published:false},
 {season:'fiction',episode:2,body:'Saved',published:true}
];
function commit(head,{role,expected,next,season,episode,fail}){
 if(role!=='moderator')return 'permission';
 if(![expected,next].every(n=>Number.isSafeInteger(n)&&n>=0))return 'invalid';
 const before=proposals[expected], after=proposals[next];
 if(!before||!after||[before,after].some(x=>x.season!==season||x.episode!==episode))return 'scope';
 if(before.published)return 'published';
 if(next<=expected||!after.body.trim()||after.published&&after.body!==before.body)return 'invalid';
 if(fail)return 'rollback';
 return Atomics.compareExchange(head,0,expected,next)===expected?'ok':'conflict';
}
if(!isMainThread){
 const {buffer,request}=workerData, state=new Int32Array(buffer);
 parentPort.postMessage('ready');
 Atomics.wait(state,1,0,10000);
 assert.equal(Atomics.load(state,1),1);
 parentPort.postMessage(commit(state,request));
}else{
 const base={role:'moderator',season:'fiction',episode:2,expected:0,next:1};
 const state=new Int32Array(new SharedArrayBuffer(8));
 for(const [patch,reason] of [[{role:'reader'},'permission'],[{season:'old'},'scope'],
  [{episode:3},'scope'],[{next:'2'},'invalid'],[{fail:true},'rollback'],[{expected:1,next:3},'invalid']]){
   assert.equal(commit(state,{...base,...patch}),reason);
   assert.equal(state[0],0);
 }
 // Demonstrate the race in read-then-write even with a published=false filter.
 let current=proposals[0];
 const unchecked=[1,2].map(id=>{assert.equal(current.body,'Saved');
   return ()=>{if(!current.published)current=proposals[id]}});
 unchecked.forEach(save=>save());
 assert.equal(current.body,'Right');
 for(const pair of [[1,2],[1,3],[3,3]]){
   const head=new Int32Array(new SharedArrayBuffer(8));
   let ready=0;
   const replies=await Promise.all(pair.map(next=>new Promise((resolve,reject)=>{
     const worker=new Worker(new URL(import.meta.url),{workerData:{buffer:head.buffer,request:{...base,next}}});
     worker.on('error',reject);
     worker.on('exit',code=>reject(Error('Worker exited before replying: '+code)));
     worker.on('message',value=>{
       if(value!=='ready')return resolve(value);
       if(++ready===2){Atomics.store(head,1,1);Atomics.notify(head,1)}
     });
   })));
   assert.deepEqual([...replies].sort(),['conflict','ok']);
   assert.equal(head[0],pair[replies.indexOf('ok')]);
   assert.equal(commit(head,base),'conflict');
   if(head[0]===3)assert.equal(commit(head,{...base,expected:3}),'published');
 }
 console.log('Offline worker races passed for save/save, save/publish and publish/publish.');
}
