import {storyboard} from './storyboard.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewClaims,suggestCallbacks,equipmentChecklist} from './narrative-review.mjs';
const snapshot=(...ids)=>({characters:['A','B','C'].map(contenderId=>({contenderId,
 status:ids.includes(contenderId)?'Alive':'Eliminated',weapon:'Rapier',inventory:[]})),
 aliveCount:ids.length,eliminatedCount:3-ids.length});
const pack={packageType:'NARRATIVE_EPISODE',visibility:'PRIVATE',futureEventAccessAllowed:false,
 seasonId:'fiction',episodeNumber:1,startEventNumber:1,endEventNumber:4,championRevealAllowed:false,
 opening:snapshot('A','B','C'),closing:snapshot('A','B'),events:[
 {type:'ATTACK',eventNumber:1,weapon:'Rapier',attackerId:'A',defenderId:'B'},
 {type:'KILL',eventNumber:2,actorId:'A',targetId:'B',cause:'COMBAT'},
 {type:'REVIVAL',eventNumber:3,actorId:null,targetId:'B',method:'Relic',originalEliminationEvent:2,originalKillerId:'A'},
 {type:'ARENA_ELIMINATION',eventNumber:4,actorId:null,targetId:'C',cause:'HAZARD'}
 ]};
const valid={equipment:[],seasonId:'fiction',episodeNumber:1,openingAlive:['A','B','C'],closingAlive:['B','A'],
 mentionedIds:['A','B','C'],outcomes:structuredClone(pack.events.slice(1))};
assert.equal(reviewClaims(pack,valid).verifiedOutcomes,3);
assert.throws(()=>reviewClaims({...pack,events:pack.events.slice(1)},valid),/Missing events/);
const compressed={...pack,events:pack.events.slice(1),compressionVersion:'1.0.0',
 originalEventCount:4,retainedEventCount:3,omittedEventCount:1,omittedEventTypes:{KILL:1}};
assert.throws(()=>reviewClaims(compressed,valid),/compression/);
for(const change of [
 c=>c.outcomes.pop(),c=>c.outcomes[0].actorId='C',c=>c.outcomes[0].cause='TRAP',
 c=>c.outcomes[1].originalEliminationEvent=1,c=>c.outcomes[1].originalKillerId='C',
 c=>c.outcomes[2].actorId='B',c=>c.mentionedIds.pop(),c=>c.closingAlive.push('C'),
 c=>c.openingAlive[1]='A',c=>c.championId='A',c=>c.outcomes.push(c.outcomes[0])]){
 const bad=structuredClone(valid);change(bad);assert.throws(()=>reviewClaims(pack,bad));
}
// C died to the arena in episode 1. An internally consistent but invented
// original killer or event in episode 2 must still fail.
const evidence=reviewClaims(pack,valid);
const next={...pack,episodeNumber:2,startEventNumber:5,endEventNumber:5,
 opening:pack.closing,closing:snapshot('A','B','C'),events:[
 {type:'REVIVAL',eventNumber:5,actorId:null,targetId:'C',method:'Relic',
 originalEliminationEvent:4,originalKillerId:null}]};
const claims2={...valid,episodeNumber:2,openingAlive:valid.closingAlive,
 closingAlive:valid.openingAlive,outcomes:next.events};
assert.throws(()=>reviewClaims(next,claims2),/Prior episode/);
assert.equal(reviewClaims(next,claims2,evidence).verifiedOutcomes,1);
for(const fake of [{originalKillerId:'A'},{originalEliminationEvent:2}]){
 const events=[{...next.events[0],...fake}];
 assert.throws(()=>reviewClaims({...next,events},{...claims2,outcomes:events},evidence),/Revival/);
}
const gear=structuredClone(pack);
gear.opening.characters[1].inventory=[{name:'Smoke Bomb',remainingUses:1}];
gear.events=[
 {type:'EQUIPMENT_STOLEN',eventNumber:1,actorId:'A',targetId:'B',item:'Smoke Bomb'},
 {type:'ESCAPE',eventNumber:2,actorId:'A',equipment:'Smoke Bomb'},
 ...pack.events.slice(1).map(e=>({...e,eventNumber:e.eventNumber+1,
    ...(e.type==='REVIVAL'?{originalEliminationEvent:3}:{})}))];
gear.endEventNumber=5;
const gearClaims={...valid,outcomes:gear.events.slice(2),equipment:[
 {eventNumber:1,actorId:'A',action:'steal',item:'Smoke Bomb',remainingUses:1,fromId:'B'},
 {eventNumber:2,actorId:'A',action:'use',item:'Smoke Bomb',remainingUses:0,fromId:null}]};
assert.equal(reviewClaims(gear,gearClaims).verifiedEquipment,2);
for(const change of [x=>x.pop(),x=>x[0].fromId='C',x=>x[1].actorId='B',x=>x[1].remainingUses=1]){
 const bad=structuredClone(gearClaims);change(bad.equipment);
 assert.throws(()=>reviewClaims(gear,bad),/Equipment claims/);
}
const repeated=structuredClone(gear);
repeated.events.push({...gear.events[1],eventNumber:6});repeated.endEventNumber=6;
assert.throws(()=>reviewClaims(repeated,gearClaims),/depleted/);
const mismatch=structuredClone(gear);
mismatch.closing.characters[0].inventory=gear.opening.characters[1].inventory;
assert.throws(()=>reviewClaims(mismatch,gearClaims),/Closing inventory/);
const drift=structuredClone(next);
drift.opening.characters[1].inventory=gear.opening.characters[1].inventory;
assert.throws(()=>reviewClaims(drift,claims2,evidence),/Prior episode/);
assert.equal(suggestCallbacks(pack).length,1);
assert.match(suggestCallbacks(pack,{bowJoke:true})[0],/nobody/);
pack.opening.characters[1].weapon='Bow';
assert.deepEqual(suggestCallbacks(pack),[]);
assert.match(suggestCallbacks(pack,{bowJoke:true})[0],/overpowered/);
console.log('Synthetic outcome, roster, spoiler and callback tests passed.');
if(process.argv[2]){
 const engine=await import('data:text/javascript;base64,'+readFileSync(process.argv[2]).toString('base64'));
 const size=8;
 const weapons=['Katana','Spear','Bow','Daggers','Axe','Flail','Staff','Crossbow','Hammer','Trident','Rapier'];
 const equipment=['Bola','Smoke Bomb','Round Steel Shield','Bear Trap'];
 const roster=Array.from({length:size},(_,i)=>({id:crypto.randomUUID(),career_id:crypto.randomUUID(),name:`Preview ${i+1}`,approved:true,gender:i%2?'Female':'Male',background:'Warrior',height:`6'0"-6'3"`,weapon:weapons[i%11],equipment:equipment[i%4],playstyle:'Balanced',positive_trait_1:'Calm',positive_trait_2:'Disciplined',negative_trait:'Stubborn',strength:22,speed:15,endurance:16,strategy:10,stealth:10,combat_skill:24,survival_skills:10,status:'Alive',placement:null,eliminations:0,team_id:null}));
 const payload={season_id:crypto.randomUUID(),mode:'Solos',registration_open:false,betrayal_allowed:true,max_contenders:24,captured_count:size,roster};
 const start=performance.now();const {data,plan}=engine.simulateCompetition(payload,'Mobile preview');
 let previous;
 for(let i=1;i<=plan.episodeCount;i++){
   const pack=engine.getNarrativePackage(data,plan,i);
   const outcomes=data.events.filter(e=>e.eventNumber>=pack.startEventNumber &&
    e.eventNumber<=pack.endEventNumber && ['KILL','ARENA_ELIMINATION','REVIVAL'].includes(e.type))
    .map(e=>({...e,actorId:e.actorId??null,originalKillerId:e.originalKillerId??null}));
   const survivors=limit=>{
     const alive=new Set(roster.map(x=>x.id));
     for(const e of data.events.slice(0,limit)){
       if(e.type==='REVIVAL')alive.add(e.targetId);
       if(['KILL','ARENA_ELIMINATION'].includes(e.type))alive.delete(e.targetId);
     }
     return [...alive];
   };
   const board=storyboard(pack,{equipment:equipmentChecklist(pack),seasonId:payload.season_id,episodeNumber:i,outcomes,
    openingAlive:survivors(pack.startEventNumber-1),closingAlive:survivors(pack.endEventNumber),
    mentionedIds:roster.map(x=>x.id),championId:i===plan.episodeCount?data.competition.winnerId:null},previous);
   assert.equal(board.beats.filter(b=>b.type==='VICTORY').length,i===plan.episodeCount?1:0);
   previous=board.evidence;
 }
 console.log(plan.episodeCount,'real engine packages matched fictional season events.');
}
