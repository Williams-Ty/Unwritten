// Offline experiment only. Replay checks consistency, not authorship or rollback.
import {birth,respec} from './legacy-life.mjs';
const routes = {
  crossing: {ferry:['harbor','strategy'], ford:['ridge','endurance']},
  harbor: {trade:['market','strategy'], patrol:['keep','combat_skill']},
  ridge: {scout:['keep','stealth'], forage:['market','survival_skills']},
  market: {race:['crossing','speed'], haul:['crossing','strength']},
  keep: {train:['crossing','combat_skill'], escape:['crossing','stealth']}
};
// In a birth event four 64-code-unit labels can each expand sixfold
// during JSON escaping. Reserve 512 more units per action for keys,
// numbers and punctuation so all canonical saves fit the import limit.
const ACTION_LIMIT=10000;
const SAVE_LIMIT=ACTION_LIMIT*(4*64*6+512);
function check(ok){if(!ok)throw Error('Invalid campaign action or save');}
function fields(obj,names){
  check(obj && Object.getPrototypeOf(obj)===Object.prototype &&
    Object.keys(obj).length===names.length && names.every(k=>Object.hasOwn(obj,k)));
}
export function campaign(){
  const log=[], party=[];
  function view(id){
    check(Number.isSafeInteger(id)&&id>=0&&id<party.length);
    const {life,location,xp}=party[id];
    return {id,name:life.name,stats:life.stats,perks:life.perks,freeRespecs:life.freeRespecs,
      xp,level:1+Math.floor(xp/30),location,choices:Object.keys(routes[location])};
  }
  function act(input){
    check(log.length<ACTION_LIMIT);
    const a=structuredClone(input);
    check(a && typeof a==='object');
    let id=a.id;
    if(a.type==='birth'){
      fields(a,['type','name','stats','birthPerk','inheritance']);
      check(Array.isArray(a.inheritance)&&a.inheritance.length<=2);
      const inheritance=a.inheritance.map(entry=>{
        fields(entry,['id','perk']); view(entry.id);
        return {parent:party[entry.id].life,perk:entry.perk};
      });
      const life=birth({...a,inheritance});
      // Log only canonical data so every permitted campaign fits the restore cap.
      a.name=life.name;
      a.birthPerk=life.perks[0];
      a.stats=life.stats;
      a.inheritance=inheritance.map((_,i)=>({id:a.inheritance[i].id,perk:life.perks[i+1]}));
      id=party.length;
      party.push({life,location:'crossing',xp:0});
    }else{
      view(id);
      const p=party[id];
      if(a.type==='respec'){
        fields(a,['type','id','stats']); respec(p.life,a.stats); a.stats=p.life.stats;
      }else{
        fields(a,['type','id','choice']);
        const options=routes[p.location];
        check(a.type==='travel'&&typeof a.choice==='string'&&Object.hasOwn(options,a.choice));
        const [next,stat]=options[a.choice];
        p.xp+=p.life.stats[stat]>=15?15:10;
        p.location=next;
      }
    }
    log.push(a);
    return view(id);
  }
  return {act,view,save:()=>JSON.stringify({version:1,log})};
}
export function restore(text){
  check(typeof text==='string'&&text.length<=SAVE_LIMIT);
  const data=JSON.parse(text);
  fields(data,['version','log']);
  check(data.version===1&&Array.isArray(data.log)&&data.log.length<=ACTION_LIMIT);
  const next=campaign();
  for(const a of data.log)next.act(a);
  return next;
}
