// Optional longer offline sample. Run with node lab/balance.mjs > sample.json
import {simulateCompetition} from '../unwritten-engine.js';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const weapons=['Katana','Spear','Bow','Daggers','Axe','Flail','Staff','Crossbow','Hammer','Trident','Rapier'];
const equipment=['Bola','Smoke Bomb','Round Steel Shield','Bear Trap'];
const size=weapons.length;
const build={approved:true,gender:'Female',background:'Warrior',height:`6'0"-6'3"`,
 playstyle:'Balanced',positive_trait_1:'Calm',positive_trait_2:'Disciplined',negative_trait:'Stubborn',
 strength:22,speed:15,endurance:16,strategy:10,stealth:10,combat_skill:24,survival_skills:10,
 status:'Alive',placement:null,eliminations:0,team_id:null};
const result=Object.fromEntries(weapons.map(w=>[w,{wins:0,kills:0,starts:0}]));
const cells=new Set();
let seasons=0;
for(let gear=0;gear<equipment.length;gear++){
 for(let shift=0;shift<size;shift++){
  const roster=weapons.map((_,i)=>({...build,id:randomUUID(),career_id:randomUUID(),name:'Fixture '+i,
    weapon:weapons[(i+shift)%size],equipment:equipment[(i+gear)%equipment.length]}));
  const payload={season_id:randomUUID(),mode:'Solos',registration_open:false,betrayal_allowed:true,
    max_contenders:24,captured_count:size,roster};
  const {data}=simulateCompetition(payload,'Fictional balance fixture');
  const winner=data.competition.winnerId;
  assert.equal(data.competition.remainingCount,1);
  assert.ok(roster.some(x=>x.id===winner));
  for(const [i,r] of roster.entries()){
    cells.add([i,r.weapon,r.equipment].join('|'));
    const line=result[r.weapon];
    line.starts++;
    if(r.id===winner)line.wins++;
    line.kills+=data.events.filter(e=>e.type==='KILL'&&e.actorId===r.id).length;
  }
  seasons++;
  console.error('Finished',seasons);
 }
}
assert.equal(cells.size,size*size*equipment.length);
assert.equal(Object.values(result).reduce((n,v)=>n+v.wins,0),seasons);
console.log(JSON.stringify({seasons,build,byStartingWeapon:result},null,2));
