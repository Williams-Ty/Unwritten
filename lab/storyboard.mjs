// Private, offline shot-planning inputs. Only use trusted episode packages and
// separately supplied structured claims. No prose, inferred deaths or future data.
import {reviewClaims,equipmentChecklist} from './narrative-review.mjs';

const focus=new Set(['AMBUSH_ATTEMPT','AMBUSH_POSITIONING','ATTACK','DEFEND',
  'RELOAD','TACTICAL','ESCAPE','KILL','ARENA_ELIMINATION','REVIVAL','VICTORY']);
const optional=['day','period','round','weapon','terrain','distance','success','hit',
  'critical','damage','ambush','cause','method','originalEliminationEvent','originalKillerId'];

export function storyboard(pack,claims,previousEvidence){
  const evidence=reviewClaims(pack,claims,previousEvidence);
  const ids=new Set(pack.opening.characters.map(c=>c.contenderId));
  const equipment=new Map();
  for(const change of equipmentChecklist(pack)){
    if(!equipment.has(change.eventNumber))equipment.set(change.eventNumber,[]);
    equipment.get(change.eventNumber).push(change);
  }
  const beats=[];
  for(const event of pack.events){
    const {type,eventNumber}=event;
    if(!focus.has(type)&&!equipment.has(eventNumber))continue;
    const actorId=(type==='ATTACK'?event.attackerId:event.actorId)??null;
    const targetId=(type==='ATTACK'?event.defenderId:event.targetId)??null;
    if([actorId,targetId].some(x=>x!==null&&!ids.has(x))||
       (type==='ATTACK'&&(!actorId||!targetId||actorId===targetId)))
      throw Error('Invalid combat participants at '+eventNumber);
    const beat={eventNumber,type,actorId,targetId,equipment:equipment.get(eventNumber)??[]};
    for(const key of optional){
      const value=event[key];
      if(value==null)continue;
      if(!['string','boolean'].includes(typeof value)&&!Number.isFinite(value))
        throw Error('Invalid '+key+' at '+eventNumber);
      beat[key]=value;
    }
    beats.push(beat);
  }
  return {visibility:'PRIVATE',seasonId:pack.seasonId,episodeNumber:pack.episodeNumber,beats,evidence};
}
