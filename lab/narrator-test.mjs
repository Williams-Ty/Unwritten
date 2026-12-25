import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const engine=await import('data:text/javascript;base64,'+readFileSync(process.argv[2]).toString('base64'));
import {equipmentChecklist} from './narrative-review.mjs';
for(const size of [2,8,14,24]){
 const weapons=['Katana','Spear','Bow','Daggers','Axe','Flail','Staff','Crossbow','Hammer','Trident','Rapier'];
 const equipment=['Bola','Smoke Bomb','Round Steel Shield','Bear Trap'];
 const roster=Array.from({length:size},(_,i)=>({id:crypto.randomUUID(),career_id:crypto.randomUUID(),name:`Preview ${i+1}`,approved:true,gender:i%2?'Female':'Male',background:'Warrior',height:`6'0"-6'3"`,weapon:weapons[i%11],equipment:equipment[i%4],playstyle:'Balanced',positive_trait_1:'Calm',positive_trait_2:'Disciplined',negative_trait:'Stubborn',strength:22,speed:15,endurance:16,strategy:10,stealth:10,combat_skill:24,survival_skills:10,status:'Alive',placement:null,eliminations:0,team_id:null}));
 const payload={season_id:crypto.randomUUID(),mode:'Solos',registration_open:false,betrayal_allowed:true,max_contenders:24,captured_count:size,roster};
 const start=performance.now();const {data,plan}=engine.simulateCompetition(payload,'Mobile preview');
 const before=JSON.stringify({data,plan});
 const expected=rows=>Object.fromEntries(rows.map(x=>[x.id,x.inventory.map(({name,remainingUses})=>({name,remainingUses}))]));
 const actual=s=>Object.fromEntries(s.characters.map(x=>[x.contenderId,x.inventory]));
 let previous=expected(data.startingRoster);
 for(let i=1;i<=plan.episodeCount;i++){
   const pack=engine.getNarrativePackage(data,plan,i);
   const final=i===plan.episodeCount;
   const result=engine.getEpisodeResults(data,i);
   assert.equal(result.seasonId,payload.season_id);
   assert.equal(result.episodeNumber,i);
   const ranked=result.events.filter(e=>['PLACEMENT','VICTORY'].includes(e.event_type));
   const expectedRanks=final?data.finalRoster.map(r=>[r.id,r.placement]):[];
   assert.equal(ranked.length,final?size:0);
   assert.deepEqual(Object.fromEntries(ranked.map(e=>[e.target_id,e.placement])),Object.fromEntries(expectedRanks));
   assert.deepEqual(ranked.map(e=>e.placement).sort((a,b)=>a-b),Array.from({length:final?size:0},(_,i)=>i+1));
   const winners=ranked.filter(e=>e.event_type==='VICTORY');
   assert.equal(winners.length,final?1:0);
   assert.equal(pack.championRevealAllowed,final);
   if(final){
     assert.equal(pack.championId,data.competition.winnerId);
     assert.equal(winners[0].target_id,pack.championId);
     assert.equal(winners[0].placement,1);
   }
   equipmentChecklist(pack);
   assert.deepEqual(actual(pack.opening),previous);
   assert.equal(pack.visibility,'PRIVATE');
   assert.equal(pack.futureEventAccessAllowed,false);
   assert.equal('championId' in pack,i===plan.episodeCount);
   assert.ok(pack.events.every(x=>x.eventNumber<=pack.endEventNumber));
   assert.ok(pack.closing.characters.every(x=>Array.isArray(x.inventory)));
   previous=actual(pack.closing);
 }
 assert.deepEqual(previous,expected(data.finalRoster));
 assert.equal(JSON.stringify({data,plan}),before);
 console.log(size,plan.episodeCount,'episodes pass');
}
