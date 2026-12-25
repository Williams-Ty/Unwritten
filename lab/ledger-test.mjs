import assert from 'node:assert/strict';
import {campaign} from './legacy-campaign.mjs';
import {earnings,archivePreview} from './ledger.mjs';
const game=campaign();
const stats={strength:15,speed:15,endurance:15,strategy:15,stealth:15,combat_skill:15,survival_skills:10};
for(const name of ['Vale','Nova'])game.act({type:'birth',name,birthPerk:'Sun',stats,inheritance:[]});
game.act({type:'respec',id:0,stats});
game.act({type:'travel',id:0,choice:'ford'});
const save=game.save();
assert.equal(earnings(save,0).balance,1);
assert.equal(earnings(save,1).balance,0);
assert.deepEqual(earnings(save,0),earnings(save,0));
assert.throws(()=>earnings(save,2));
assert.throws(()=>earnings(save.replace('travel','purchase'),0));
assert.throws(()=>earnings(save.replace('"log":','"balance":900,"log":'),0));

const scope={arena:'Fiction',seasonId:'A'};
const history=[['save',1],['publish',1],['publish',2],['unpublish',2]].map(
 ([type,episode],i)=>({...scope,type,episode,sequence:i+1,actor:'M',content:'private'}));
const season={...scope,staff:['M'],count:2,history,complete:true,archived:false,champion:'X',
 rows:[{id:'X',place:1,alive:true},{id:'Y',place:2,alive:false}]};
assert.deepEqual(archivePreview(season).reasons,['publication']);
history.push({...history[2],sequence:5});
const before=structuredClone(season);
const preview=archivePreview(season);
assert.ok(preview.eligible);
assert.equal(preview.history.length,5);
assert.ok(!JSON.stringify(preview).includes('private'));
assert.deepEqual(before,season);
for(const change of [{archived:true},{complete:false},{champion:'Y'},
 {rows:[season.rows[0],{id:'Y',place:1,alive:true}]}]){
 assert.equal(archivePreview({...season,...change}).eligible,false);
}
for(const change of [{type:'publish'},{sequence:7},{type:'reset'},{actor:'outsider'},
 {arena:'other'},{seasonId:'other'}]){
 const bad=structuredClone(season);
 Object.assign(bad.history[0],change);
 assert.throws(()=>archivePreview(bad));
}
console.log('Offline earned tokens, moderation history and archival preview passed');
