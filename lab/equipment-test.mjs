// Equipment already appears in loot, even when absent from the builder.
// Offline fictional events check durability and ownership, not balance.
import assert from 'node:assert/strict';
import {equipmentChecklist} from './narrative-review.mjs';
const item=(name,remainingUses)=>({name,remainingUses});
const snapshot=(a,b)=>({characters:[
  {contenderId:'A',inventory:a},{contenderId:'B',inventory:b}
]});
const fixture={
  opening:snapshot([item('Bear Trap',1)],[]),
  closing:snapshot([],[item('Light Armor',10)]),
  events:[
    {type:'FORTUNE',effect:'EQUIPMENT_FOUND',actorId:'B',item:'Light Armor'},
    {type:'EQUIPMENT_ACQUIRED',actorId:'A',item:'Medical Kit'},
    {type:'MEDICAL_TREATMENT',actorId:'A'},
    {type:'HEAL',actorId:'A'},
    {type:'TACTICAL',actorId:'A',targetId:'B',equipment:'Bear Trap',success:true},
    {type:'ATTACK',attackerId:'A',defenderId:'B',defensiveEquipment:'Light Armor'},
    {type:'EQUIPMENT_ACQUIRED',actorId:'B',item:'Decoy'},
    {type:'ESCAPE',actorId:'B',equipment:'Decoy',success:false},
    {type:'EQUIPMENT_STOLEN',actorId:'A',targetId:'B',item:'Decoy'},
    {type:'ESCAPE',actorId:'A',equipment:'Decoy',success:true}
  ].map((e,i)=>({...e,eventNumber:i+1}))
};
assert.deepEqual(equipmentChecklist(fixture).map(e=>[e.eventNumber,e.actorId,e.remainingUses]),[
  [1,'B',12],[2,'A',2],[3,'A',1],[4,'A',0],[5,'A',0],[5,'B',11],
  [6,'B',10],[7,'B',2],[8,'B',1],[9,'A',1],[10,'A',0]
]);
for(const mutate of [
 p=>p.events[8].remainingUses=2,
 p=>p.events[9].actorId='B',
 p=>p.events[4].success=false,
 p=>p.events[5].defensiveEquipment='Round Steel Shield',
 p=>p.events.push({type:'HEAL',actorId:'A',eventNumber:11}),
 p=>p.opening.characters[0].inventory=null,
 p=>p.opening.characters[1].inventory.push(item('Decoy',3))
]){
 const changed=structuredClone(fixture);mutate(changed);
 assert.throws(()=>equipmentChecklist(changed));
}
console.log('Offline Medical Kit, Light Armor and Decoy ownership checks passed');
