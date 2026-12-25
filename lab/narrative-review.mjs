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

// Claims use seasonId, episodeNumber, openingAlive, closingAlive,
// mentionedIds (all contenders addressed in the episode), outcomes (in
// event order, with engine field names), and championId on finale only.
export function reviewClaims(pack,claims){
  requireFact(pack.visibility==='PRIVATE' && pack.packageType==='NARRATIVE_EPISODE' &&
    pack.futureEventAccessAllowed===false && claims.seasonId===pack.seasonId &&
    claims.episodeNumber===pack.episodeNumber,'Wrong package');
  const state=roster(pack.opening), end=roster(pack.closing);
  checkIds(alive(state),claims.openingAlive,'Opening roster');
  const required=new Set(alive(state)), deaths=new Map();
  let prior=pack.startEventNumber-1, count=0, winner=null;
  requireFact(Array.isArray(claims.outcomes),'Missing outcomes');
  for(const e of pack.events){
    const {eventNumber:n,actorId:a,targetId:t,type}=e;
    requireFact(Number.isInteger(n)&&n>prior&&n<=pack.endEventNumber&&!winner,'Event boundary');
    prior=n;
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
        (death ? death.eventNumber===e.originalEliminationEvent &&
         (death.actorId??null)===(e.originalKillerId??null)
         : e.originalEliminationEvent<pack.startEventNumber) &&
        claim.originalEliminationEvent===e.originalEliminationEvent &&
        claim.originalKillerId===(e.originalKillerId??null) &&
        !!e.method && claim.method===e.method,'Revival at '+n);
      required.add(t); state.set(t,'Alive'); deaths.delete(t);
    }else{
      requireFact(state.get(t)==='Alive' && (type==='KILL' ?
        state.get(a)==='Alive'&&a!==t : a==null),'Elimination at '+n);
      requireFact(typeof e.cause==='string' && e.cause.trim() && claim.cause===e.cause,'Cause at '+n);
      state.set(t,'Eliminated'); deaths.set(t,e);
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
  return {verifiedOutcomes:count,accountedFor:required.size};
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
