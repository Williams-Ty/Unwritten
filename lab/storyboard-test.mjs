import assert from 'node:assert/strict';
import {storyboard} from './storyboard.mjs';

const snapshot=dead=>({characters:['A','B','C'].map(contenderId=>({contenderId,
  status:dead&&contenderId==='B'?'Eliminated':'Alive',
  inventory:!dead&&contenderId==='B'?[{name:'Round Steel Shield',remainingUses:1}]:[]})),
  aliveCount:dead?2:3,eliminatedCount:dead?1:0});
const attack={eventNumber:1,type:'ATTACK',attackerId:'A',defenderId:'B',weapon:'Sword',
  hit:true,damage:4,defensiveEquipment:'Round Steel Shield',extra:'SECRET',winnerId:'SECRET'};
const death={eventNumber:2,type:'KILL',actorId:'A',targetId:'B',cause:'COMBAT'};
const pack={visibility:'PRIVATE',packageType:'NARRATIVE_EPISODE',futureEventAccessAllowed:false,
  seasonId:'fixture',episodeNumber:1,championRevealAllowed:false,startEventNumber:1,endEventNumber:3,
  opening:snapshot(false),closing:snapshot(true),events:[attack,death,{eventNumber:3,type:'REST',actorId:'C'}]};
const equipment=[{actorId:'B',eventNumber:1,action:'use',item:'Round Steel Shield',remainingUses:0,fromId:null}];
const claims={seasonId:'fixture',episodeNumber:1,openingAlive:['A','B','C'],closingAlive:['A','C'],
  mentionedIds:['A','B','C'],outcomes:[death],equipment};
const board=storyboard(pack,claims);
assert.equal(board.visibility,'PRIVATE');
assert.deepEqual(board.beats,[{eventNumber:1,type:'ATTACK',actorId:'A',targetId:'B',
  weapon:'Sword',hit:true,damage:4,equipment},{...death,equipment:[]}]);
assert.ok(!JSON.stringify(board).includes('SECRET'));
assert.throws(()=>storyboard(pack,{...claims,outcomes:[{...death,actorId:'C'}]}));
assert.throws(()=>storyboard(pack,{...claims,equipment:[]}));
assert.throws(()=>storyboard({...pack,championId:'A'},claims));
assert.throws(()=>storyboard({...pack,futureEventAccessAllowed:true},claims));
assert.throws(()=>storyboard({...pack,events:[{...attack,attackerId:'Z'},death,pack.events[2]]},claims));
assert.throws(()=>storyboard({...pack,events:[attack,death,{eventNumber:4,type:'REST'}]},claims));
for(const [attackerId,defenderId] of [['B','A'],['A','B'],['A','A']]){
  const late={eventNumber:3,type:'ATTACK',attackerId,defenderId};
  assert.throws(()=>storyboard({...pack,events:[attack,death,late]},claims),/Inactive combatant/);
}
const finale={...pack,episodeNumber:2,championId:'A',championRevealAllowed:true,startEventNumber:4,
  endEventNumber:5,opening:pack.closing,closing:structuredClone(pack.closing),events:[
    {eventNumber:4,type:'ARENA_ELIMINATION',targetId:'C',actorId:null,cause:'HAZARD'},
    {eventNumber:5,type:'VICTORY',targetId:'A'}]};
finale.closing.characters[2].status='Eliminated';
finale.closing.aliveCount=1;
finale.closing.eliminatedCount=2;
const finalClaims={...claims,episodeNumber:2,openingAlive:['A','C'],closingAlive:['A'],
  equipment:[],outcomes:[finale.events[0]],championId:'A'};
assert.throws(()=>storyboard(finale,finalClaims));
const end=storyboard(finale,finalClaims,board.evidence);
assert.equal(end.beats[0].actorId,null);
assert.equal(end.beats[0].cause,'HAZARD');
assert.equal(end.beats[1].targetId,'A');
console.log('Private combat beats passed attribution, depletion, omitted fields, chronology and champion checks');
