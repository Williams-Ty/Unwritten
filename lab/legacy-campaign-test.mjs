import assert from 'node:assert/strict';
import {campaign,restore} from './legacy-campaign.mjs';
const stats={strength:15,speed:15,endurance:15,strategy:15,stealth:15,combat_skill:15,survival_skills:10};
const game=campaign();
const first={type:'birth',name:'Vale',stats,birthPerk:'Pathfinder',inheritance:[]};
game.act(first);
game.act({...first,name:'Reed',birthPerk:'Calm',inheritance:[{id:0,perk:'Pathfinder'}]});
const change={type:'respec',id:1,stats:{...stats,strength:10,survival_skills:15}};
game.act(change);
const trip=(id,choice)=>({type:'travel',id,choice});
game.act(trip(0,'ferry'));
game.act(trip(1,'ford'));
assert.equal(game.view(0).location,'harbor');
assert.equal(game.view(1).location,'ridge');
const save=game.save(), copy=restore(save);
assert.equal(copy.save(),save);
assert.deepEqual(copy.view(1),game.view(1));
assert.throws(()=>copy.act(change));
assert.throws(()=>copy.act(trip(1,'trade')));
assert.throws(()=>copy.act(trip(1,'constructor')));
assert.equal(copy.save(),save);
assert.equal(copy.act(trip(1,'forage')).level,2);
assert.equal(copy.act(trip(1,'race')).location,'crossing');
assert.equal(game.save(),save);
for(const broken of ['{',save.replace('"version":1','"version":2'),save.replace('"perk":"Pathfinder"','"perk":"Fake"'),save.replace('"ford"','"trade"'),save.replace('"strength":15','"strength":25'),save.replace('"log":','"xp":999,"log":')]){
 assert.throws(()=>restore(broken));
}

const padded=campaign();
padded.act({...first,name:' '.repeat(1800)+'Vale',birthPerk:' Pathfinder '});
assert.ok(padded.save().length<500);
assert.equal(restore(padded.save()).view(0).name,'Vale');

// Round-trip after every available branch and assert both XP reward tiers.
for(const [path,location,xp] of [
  [['ferry','trade','race'],'market',45],
  [['ferry','patrol','train'],'keep',45],
  [['ford','scout','escape'],'keep',45],
  [['ford','forage','haul'],'market',40],
]){
  let next=campaign();
  next.act(first);
  for(const [i,choice] of path.entries()){
    next.act(trip(0,choice));
    const restored=restore(next.save());
    assert.deepEqual(restored.view(0),next.view(0));
    if(i===1)assert.equal(restored.view(0).location,location);
    next=restored;
  }
  assert.equal(next.view(0).location,'crossing');
  assert.equal(next.view(0).xp,xp);
}
const family=campaign();
family.act(first);
family.act({...first,name:'Frost',birthPerk:'Brave'});
const child={...first,name:'Wren',birthPerk:'Swift',
  inheritance:[{id:0,perk:'Pathfinder'},{id:1,perk:'Brave'}]};
family.act(child);
const restored=restore(family.save());
assert.deepEqual(restored.view(2).perks,['Swift','Pathfinder','Brave']);
for(const inheritance of [
  [{id:4,perk:'Swift'}],
  [{id:1,perk:'Swift'}],
  [{id:2,perk:'Pathfinder'},{id:2,perk:'Brave'}]
]){
  assert.throws(()=>restored.act({...child,inheritance}));
  assert.equal(restored.save(),family.save());
}
restored.act({...child,name:'Sun',birthPerk:'Stoic',inheritance:[{id:2,perk:'Brave'}]});
assert.deepEqual(restore(restored.save()).view(3).perks,['Stoic','Brave']);
console.log('Campaign replay, all routes, two parents, respec, isolation and malformed saves passed');

// Maximum-length JSON-escaped labels previously made a valid save unreadable.
const full=campaign();
const escaped=n=>String.fromCharCode(n).repeat(64);
full.act({...first,name:escaped(0),birthPerk:escaped(1)});
full.act({...first,name:escaped(0),birthPerk:escaped(2)});
const large={...first,name:escaped(0),birthPerk:escaped(3),
  inheritance:[{id:0,perk:escaped(1)},{id:1,perk:escaped(2)}]};
for(let i=2;i<10000;i++)full.act(large);
assert.throws(()=>full.act(first));
const largest=full.save();
assert.ok(largest.length>16000000);
assert.deepEqual(restore(largest).view(9999),full.view(9999));
console.log('10,000-action escaped save passed');
