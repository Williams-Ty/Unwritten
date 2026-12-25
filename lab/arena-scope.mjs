// Offline proposal. A policy fixture stands in for authenticated identity
// and arena membership. No live data, database enforcement or public reads.
const id=value=>{
  if(typeof value!=='string'||!value||value.trim()!==value)throw Error('Invalid scope ID');
  return value;
};
export function arenaLab(config){
  const arenas=new Map();
  for(const {arenaId,staff,seasons} of config){
    if(arenas.has(id(arenaId))||!Array.isArray(staff)||!Array.isArray(seasons))
      throw Error('Invalid arena');
    const data=new Map();
    for(const key of seasons){
      if(data.has(id(key)))throw Error('Duplicate season');
      data.set(key,{draft:new Map(),result:new Map()});
    }
    arenas.set(arenaId,{staff:new Set(staff.map(id)),data});
  }
  // Each editor session has its own generation token. Even leaving and
  // returning to the same season rejects old callbacks. Never fall back.
  return function session(subject){
    id(subject);
    let current=null,closed=false;
    function select(arenaId,seasonId){
      current=null;
      const arena=arenas.get(id(arenaId));
      if(closed||!arena?.staff.has(subject)||!arena.data.has(id(seasonId)))throw Error('Denied');
      const tables=arena.data.get(seasonId);
      const token=current={};
      function check(){
        if(token!==current)throw Error('Stale arena or season');
      }
      function table(kind,episode){
        check();
        if(typeof kind!=='string'||!Object.hasOwn(tables,kind)||
          !Number.isSafeInteger(episode)||episode<1)throw Error('Invalid episode key');
        return tables[kind];
      }
      return Object.freeze({
        arenaId,seasonId,
        put(kind,episode,data){
          check();
          const snapshot=structuredClone(data);
          if(!snapshot||snapshot.arenaId!==arenaId||snapshot.seasonId!==seasonId||
             snapshot.episode!==episode||snapshot.kind!==kind)throw Error('Mismatched record');
          table(kind,episode).set(episode,snapshot);
        },
        async read(kind,episode,delay=Promise.resolve()){
          table(kind,episode);
          await delay;
          return structuredClone(table(kind,episode).get(episode)??null);
        }
      });
    }
    return {select,logout(){current=null;closed=true;}};
  };
}
