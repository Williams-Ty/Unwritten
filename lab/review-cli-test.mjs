// Fictional input written only to a private temporary directory.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'fictional-review-'));
const secret='FICTIONAL_PRIVATE_MARKER';
const snapshot=(throughEventNumber,alive)=>({throughEventNumber,aliveCount:alive,
 eliminatedCount:3-alive,characters:['A','B','C'].map((contenderId,i)=>({
   contenderId,status:i<alive?'Alive':'Eliminated',weapon:i===2?'Bow':'Rapier',
   inventory:[],name:secret}))});
const base={seasonId:secret,packageType:'NARRATIVE_EPISODE',visibility:'PRIVATE',
 futureEventAccessAllowed:false,championRevealAllowed:false};
const packages=[
 {...base,episodeNumber:1,startEventNumber:1,endEventNumber:2,
  opening:snapshot(0,3),closing:snapshot(2,2),events:[
   {eventNumber:1,type:'ATTACK',attackerId:'A',defenderId:'B',weapon:'Rapier'},
   {eventNumber:2,type:'KILL',actorId:'A',targetId:'C',cause:'COMBAT'}]},
 {...base,episodeNumber:2,startEventNumber:3,endEventNumber:3,
  opening:snapshot(2,2),closing:snapshot(3,3),events:[
   {eventNumber:3,type:'REVIVAL',targetId:'C',originalKillerId:'A',method:'Relic',originalEliminationEvent:2}]}
];
const all=['A','B','C'],some=['A','B'];
const claims=[
 {seasonId:secret,episodeNumber:1,openingAlive:all,closingAlive:some,mentionedIds:all,
  equipment:[],outcomes:[{type:'KILL',targetId:'C',actorId:'A',cause:'COMBAT',eventNumber:2}]},
 {seasonId:secret,episodeNumber:2,openingAlive:some,closingAlive:all,mentionedIds:all,
  equipment:[],outcomes:[{type:'REVIVAL',targetId:'C',actorId:null,method:'Relic',
    eventNumber:3,originalEliminationEvent:2,originalKillerId:'A'}]}
];
function run(inputs,expected){
 const paths=inputs.map((data,i)=>{
   const path=join(dir,secret+i);
   if(data!==undefined)writeFileSync(path,typeof data==='string'?data:JSON.stringify(data),{mode:0o600});
   return path;
 });
 const out=spawnSync(process.execPath,[fileURLToPath(new URL('./review-cli.mjs',import.meta.url)),...paths],
   {encoding:'utf8',timeout:10000});
 assert.equal(out.status,expected===undefined?1:0);
 assert.ok(!(out.stdout+out.stderr).includes(secret));
 if(expected===undefined){
   assert.equal(out.stdout,'');
   const err=JSON.parse(out.stderr);
   assert.equal(err.status,'blocked');
   assert.ok(['input','package','claims','callbacks','callback policy'].includes(err.step));
 }else{
   assert.equal(out.stderr,'');
   assert.deepEqual(JSON.parse(out.stdout),{status:'passed',episodes:2,callbackCount:expected});
 }
}
try{
 run([packages,claims],0);
 for(const allow of [[],['bow'],['fencing'],['bow','fencing']])
   run([packages,claims,{seasonId:secret,allow}],allow.length);
 run([packages,claims,{seasonId:'other',allow:['bow']}]);
 run([packages,claims,{seasonId:secret,allow:['unknown']}]);
 run([packages.slice().reverse(),claims.slice().reverse()]);
 run([packages,[claims[0]]]);
 run([packages,[claims[0],{...claims[1],championId:secret}]]);
 run([packages,[claims[0],{...claims[1],outcomes:[]}]]);
 run([packages,[{...claims[0],story:secret},claims[1]]]);
 run([[packages[0],{...packages[1],visibility:'PUBLIC'}],claims]);
 run([[{...packages[0],futureEventAccessAllowed:true},packages[1]],claims]);
 run([packages,secret+' invalid JSON']);
 run([]);
 console.log('Offline review CLI passed ordering, privacy, evidence and opt-in checks');
}finally{rmSync(dir,{force:true,recursive:true});}
