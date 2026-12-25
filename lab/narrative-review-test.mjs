import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewClaims,suggestCallbacks} from './narrative-review.mjs';
const snapshot=(...ids)=>({characters:['A','B','C'].map(contenderId=>({contenderId,
 status:ids.includes(contenderId)?'Alive':'Eliminated',weapon:'Rapier'})),
 aliveCount:ids.length,eliminatedCount:3-ids.length});
const pack={packageType:'NARRATIVE_EPISODE',visibility:'PRIVATE',futureEventAccessAllowed:false,
 seasonId:'fiction',episodeNumber:1,startEventNumber:1,endEventNumber:4,championRevealAllowed:false,
 opening:snapshot('A','B','C'),closing:snapshot('A','B'),events:[
 {type:'ATTACK',eventNumber:1,weapon:'Rapier',attackerId:'A',defenderId:'B'},
 {type:'KILL',eventNumber:2,actorId:'A',targetId:'B',cause:'COMBAT'},
 {type:'REVIVAL',eventNumber:3,actorId:null,targetId:'B',method:'Relic',originalEliminationEvent:2,originalKillerId:'A'},
 {type:'ARENA_ELIMINATION',eventNumber:4,actorId:null,targetId:'C',cause:'HAZARD'}
 ]};
const valid={seasonId:'fiction',episodeNumber:1,openingAlive:['A','B','C'],closingAlive:['B','A'],
 mentionedIds:['A','B','C'],outcomes:structuredClone(pack.events.slice(1))};
assert.equal(reviewClaims(pack,valid).verifiedOutcomes,3);
for(const change of [
 c=>c.outcomes.pop(),c=>c.outcomes[0].actorId='C',c=>c.outcomes[0].cause='TRAP',
 c=>c.outcomes[1].originalEliminationEvent=1,c=>c.outcomes[1].originalKillerId='C',
 c=>c.outcomes[2].actorId='B',c=>c.mentionedIds.pop(),c=>c.closingAlive.push('C'),
 c=>c.openingAlive[1]='A',c=>c.championId='A',c=>c.outcomes.push(c.outcomes[0])]){
 const bad=structuredClone(valid);change(bad);assert.throws(()=>reviewClaims(pack,bad));
}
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
   reviewClaims(pack,{seasonId:payload.season_id,episodeNumber:i,outcomes,
    openingAlive:survivors(pack.startEventNumber-1),closingAlive:survivors(pack.endEventNumber),
    mentionedIds:roster.map(x=>x.id),championId:i===plan.episodeCount?data.competition.winnerId:null});
 }
 console.log(plan.episodeCount,'real engine packages matched fictional season events.');
}
