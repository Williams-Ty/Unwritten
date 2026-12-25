// Offline review of separately supplied claims. Does not read prose, certify
// a story or publish anything. Only pass a trusted private engine package.
const requireFact=(ok,message)=>{ if (!ok) throw Error(message); };
function roster(snapshot) {
  const byId=new Map();
  for(const {contenderId:id,status} of snapshot.characters){
    requireFact(typeof id==='string' && id && !byId.has(id) &&
      ['Alive','Eliminated'].includes(status),'Invalid roster');
    byId.set(id,status);
  }
  requireFact(alive(byId).length===snapshot.aliveCount &&
    byId.size-snapshot.aliveCount===snapshot.eliminatedCount,'Roster count mismatch');
  return byId;
}
const alive=map=>[...map.keys()].filter(id=>map.get(id)==='Alive');
function checkIds(expected,actual,label){
  requireFact(Array.isArray(actual)&&actual.length===expected.length&&
    new Set(actual).size===actual.length&&expected.every(id=>actual.includes(id)),label);
}

// Frozen engine 1.0.5 durability. These are lab checks, not gameplay settings.
const uses=new Map(Object.entries({
  Bola:2,'Smoke Bomb':2,'Round Steel Shield':8,'Bear Trap':1,
  'Medical Kit':2,'Light Armor':12,Decoy:2
}));
function inventory(snapshot){
  const bags=new Map();
  for(const {contenderId:id,inventory:items} of snapshot.characters){
    requireFact(Array.isArray(items)&&items.length<=3&&!bags.has(id),'Unknown inventory');
    const bag=new Map();
    for(const entry of items){
      const {name,remainingUses:n}=entry??{};
      requireFact(!bag.has(name)&&Number.isInteger(n)&&n>0&&n<=uses.get(name),'Invalid item');
      bag.set(name,n);
    }
    bags.set(id,bag);
  }
  return bags;
}
function sameInventory(a,b){
  return a.size===b.size&&[...a].every(([id,bag])=>bag.size===b.get(id)?.size&&
    [...bag].every(([name,n])=>n===b.get(id).get(name)));
}

// Produce a private checklist from the current episode only. A reviewer must
// submit independent equipment claims, not merely echo this checklist.
export function equipmentChecklist(pack){
  const bags=inventory(pack.opening), changes=[];
  for(const e of pack.events){
    const {actorId:id,targetId:target,eventNumber:n,item}=e;
    function spend(owner,name){
      const bag=bags.get(owner);
      requireFact(bag?.has(name),'Missing or depleted item at '+n);
      const left=bag.get(name)-1;
      if(left)bag.set(name,left); else bag.delete(name);
      changes.push({eventNumber:n,actorId:owner,action:'use',item:name,remainingUses:left,fromId:null});
    }
    if(e.type==='EQUIPMENT_ACQUIRED'||e.type==='EQUIPMENT_STOLEN'||
       (e.type==='FORTUNE'&&e.effect==='EQUIPMENT_FOUND')){
      const theft=e.type==='EQUIPMENT_STOLEN', bag=bags.get(id);
      const count=theft?bags.get(target)?.get(item):uses.get(item);
      requireFact(count&&bag&&bag.size<3&&!bag.has(item)&&
        (e.remainingUses==null||e.remainingUses===count),'Invalid item transfer at '+n);
      if(theft)bags.get(target).delete(item);
      bag.set(item,count);
      changes.push({eventNumber:n,actorId:id,action:theft?'steal':'acquire',item,
        remainingUses:count,fromId:theft?target:null});
    }
    if(e.type==='ATTACK'&&e.defensiveEquipment)spend(e.defenderId,e.defensiveEquipment);
    if(e.type==='ESCAPE'&&e.equipment)spend(id,e.equipment);
    if(e.type==='TACTICAL'){
      spend(id,e.equipment);
      if(e.success&&e.equipment==='Bear Trap'&&bags.get(target)?.has('Light Armor'))
        spend(target,'Light Armor');
    }
    if(['MEDICAL_TREATMENT','HEAL'].includes(e.type))spend(id,'Medical Kit');
  }
  requireFact(sameInventory(bags,inventory(pack.closing)),'Closing inventory mismatch');
  return changes;
}

// Keep continuity evidence off the exposed result. Recheck earlier episodes
// in order after a restart instead of accepting an unverified prior death.
const evidence=new WeakMap();

// Claims use seasonId, episodeNumber, openingAlive, closingAlive,
// mentionedIds (all contenders addressed in the episode), outcomes (in
// event order, with engine field names), and championId on finale only.
export function reviewClaims(pack,claims,previous){
  requireFact(pack.visibility==='PRIVATE' && pack.packageType==='NARRATIVE_EPISODE' &&
    pack.futureEventAccessAllowed===false && claims.seasonId===pack.seasonId &&
    claims.episodeNumber===pack.episodeNumber,'Wrong package');
  const total=pack.endEventNumber-pack.startEventNumber+1;
  requireFact(Number.isSafeInteger(pack.startEventNumber)&&Number.isSafeInteger(total)&&total>0&&
    Number.isSafeInteger(pack.episodeNumber)&&pack.episodeNumber>0,'Invalid episode boundaries');
  // Compressed exports omit low-level intent and round steps. Gaps are
  // legitimate only when accounted for by the export metadata.
  if(pack.compressionVersion!==undefined){
    const counts=Object.entries(pack.omittedEventTypes??{});
    const safe=['ACTION_INTENT','ACTION_SELECTED','ENCOUNTER_CANDIDATE','ROUND_START'];
    requireFact(pack.compressionVersion==='1.0.0'&&pack.originalEventCount===total&&
      pack.retainedEventCount===pack.events.length&&total===pack.events.length+pack.omittedEventCount&&
      counts.every(([type,n])=>safe.includes(type)&&Number.isSafeInteger(n)&&n>0)&&
      counts.reduce((sum,[,n])=>sum+n,0)===pack.omittedEventCount,'Invalid compression evidence');
  }else requireFact(pack.events.length===total,'Missing events');
  const state=roster(pack.opening), end=roster(pack.closing);
  checkIds(alive(state),claims.openingAlive,'Opening roster');
  const last=evidence.get(previous);
  if(pack.episodeNumber===1){
    requireFact(previous===undefined&&pack.startEventNumber===1&&alive(state).length===state.size,
      'Invalid first episode');
  }else{
    requireFact(last&&!last.finale&&last.season===pack.seasonId&&last.number+1===pack.episodeNumber&&
      last.end+1===pack.startEventNumber&&last.state.size===state.size&&
      [...state].every(([id,status])=>last.state.get(id)===status)&&
      sameInventory(last.bags,inventory(pack.opening)),'Prior episode evidence missing or inconsistent');
  }
  const expected=equipmentChecklist(pack);
  requireFact(Array.isArray(claims.equipment)&&expected.length===claims.equipment.length&&
    expected.every((row,i)=>Object.entries(row).every(([key,value])=>claims.equipment[i]?.[key]===value)),
    'Equipment claims mismatch');
  const required=new Set(alive(state)), deaths=new Map(last?.deaths);
  let prior=pack.startEventNumber-1, count=0, winner=null;
  requireFact(Array.isArray(claims.outcomes),'Missing outcomes');
  for(const e of pack.events){
    const {eventNumber:n,actorId:a,targetId:t,type}=e;
    requireFact(Number.isInteger(n)&&n>prior&&n<=pack.endEventNumber&&!winner,'Event boundary');
    prior=n;
    if(type==='ATTACK'){
      requireFact(e.attackerId!==e.defenderId && state.get(e.attackerId)==='Alive' &&
        state.get(e.defenderId)==='Alive','Inactive combatant at '+n);
    }
    if(type==='PLACEMENT') requireFact(pack.championRevealAllowed===true,'Premature placement');
    if(type==='VICTORY'){
      requireFact(pack.championRevealAllowed===true && alive(state).length===1 &&
        state.get(t)==='Alive','Invalid victory');
      winner=t;
    }
    if(!['KILL','ARENA_ELIMINATION','REVIVAL'].includes(type))continue;
    const claim=claims.outcomes[count++];
    requireFact(claim && claim.eventNumber===n && claim.type===type &&
      claim.targetId===t && claim.actorId===(a??null),'Attribution at '+n);
    if(type==='REVIVAL'){
      const death=deaths.get(t);
      requireFact(state.get(t)==='Eliminated' && (a==null||state.has(a)) &&
        Number.isInteger(e.originalEliminationEvent)&&e.originalEliminationEvent>0 &&
        death && death.eventNumber===e.originalEliminationEvent &&
         (death.actorId??null)===(e.originalKillerId??null) &&
        claim.originalEliminationEvent===e.originalEliminationEvent &&
        claim.originalKillerId===(e.originalKillerId??null) &&
        !!e.method && claim.method===e.method,'Revival at '+n);
      required.add(t); state.set(t,'Alive'); deaths.delete(t);
    }else{
      requireFact(state.get(t)==='Alive' && (type==='KILL' ?
        state.get(a)==='Alive'&&a!==t : a==null),'Elimination at '+n);
      requireFact(typeof e.cause==='string' && e.cause.trim() && claim.cause===e.cause,'Cause at '+n);
      state.set(t,'Eliminated'); deaths.set(t,{eventNumber:n,actorId:a});
    }
  }
  requireFact(count===claims.outcomes.length,'Extra outcomes');
  requireFact(state.size===end.size&&[...state].every(([id,s])=>end.get(id)===s),'Closing state mismatch');
  checkIds(alive(state),claims.closingAlive,'Closing roster');
  requireFact(Array.isArray(claims.mentionedIds)&&claims.mentionedIds.every(id=>state.has(id))&&
    [...required].every(id=>claims.mentionedIds.includes(id)),'Unaccounted contender');
  requireFact(pack.championRevealAllowed===true ?
    winner!==null && winner===pack.championId && claims.championId===winner :
    claims.championId==null && pack.championId==null && !winner,'Champion mismatch');
  const result={verifiedOutcomes:count,accountedFor:required.size,verifiedEquipment:expected.length};
  evidence.set(result,{season:pack.seasonId,number:pack.episodeNumber,end:pack.endEventNumber,
    state:end,bags:inventory(pack.closing),deaths,finale:pack.championRevealAllowed});
  return result;
}

// Optional writing prompts. Never change outcomes or identify a future winner.
// The bow joke was requested for a single season, so callers opt in explicitly.
export function suggestCallbacks(pack,{bowJoke=false}={}){
  const suggestions=[];
  const weapons=new Map(pack.opening.characters.filter(c=>c.status==='Alive')
    .map(c=>[c.contenderId,c.weapon]));
  if(bowJoke && pack.episodeNumber===1 && weapons.size && [...weapons.values()].every(Boolean))
    suggestions.push([...weapons.values()].includes('Bow') ?
      'Let someone complain about overpowered bow users.' :
      'Someone notices nobody started with a bow.');
  for(const e of pack.events){
    if(['WEAPON_SWAPPED','WEAPON_ACQUIRED','WEAPON_STOLEN'].includes(e.type))
      weapons.set(e.actorId,e.newWeapon??e.weapon);
    if(['WEAPON_STOLEN','WEAPON_DROPPED'].includes(e.type))
      weapons.delete(e.type==='WEAPON_STOLEN'?e.targetId:e.actorId);
    if(e.type==='ATTACK'&&e.weapon==='Rapier'&&weapons.get(e.defenderId)==='Rapier'){
      suggestions.push('A fencing joke fits the rapier duel at event '+e.eventNumber+'.');
      break;
    }
  }
  return suggestions;
}
