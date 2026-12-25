// Offline, single-writer prototype. No browser storage or network is selected automatically.
// Supply a private, tab-scoped Storage adapter. Clear the scope on logout or publication.
// Revision checks detect intervening saves, not simultaneous writes in multiple tabs.
export function draftRecovery(storage, {moderatorId,seasonId,episodeNumber}, now=Date.now){
  const validId=v=>typeof v==='string'&&v.trim().length>0;
  if(!validId(moderatorId)||!validId(seasonId)||!Number.isSafeInteger(episodeNumber)||episodeNumber<1)
    throw Error('Invalid draft scope');
  const key='unwritten.draft.v1.'+JSON.stringify([moderatorId,seasonId,episodeNumber]);
  const limit=10;
  const validDraft=d=>d && typeof d.title==='string' && typeof d.content==='string';
  const validVersion=n=>Number.isSafeInteger(n)&&n>=1;
  function history(){
    const raw=storage.getItem(key);
    if(raw===null)return [];
    let log;
    try{log=JSON.parse(raw)}catch{throw Error('Unreadable draft history')}
    if(log?.key!==key||!Array.isArray(log.entries)||!log.entries.length||log.entries.length>limit||
      !log.entries.every((d,i,a)=>validDraft(d)&&validVersion(d.version)&&
        Number.isSafeInteger(d.savedAt)&&d.savedAt>=0&&
        (i===0||a[i-1].version+1===d.version)))throw Error('Invalid draft history');
    return log.entries;
  }
  function checked(expected){
    const entries=history();
    if((entries.at(-1)?.version??0)!==expected)throw Error('Draft revision conflict');
    return entries;
  }
  function save(draft,expected){
    if(!validDraft(draft))throw Error('Invalid draft');
    const entries=checked(expected);
    const last=entries.at(-1);
    if(last&&last.title===draft.title&&last.content===draft.content)return last;
    const savedAt=now(),version=expected+1;
    if(!validVersion(version)||!Number.isSafeInteger(savedAt)||savedAt<0)throw Error('Invalid revision metadata');
    const entry={version,savedAt,title:draft.title,content:draft.content};
    storage.setItem(key,JSON.stringify({key,entries:[...entries,entry].slice(-limit)}));
    return entry;
  }
  function restore(version,expected){
    const draft=checked(expected).find(d=>d.version===version);
    if(!draft)throw Error('Revision unavailable');
    return save(draft,expected);
  }
  function clear(expected){checked(expected);storage.removeItem(key)}
  return Object.freeze({history,latest:()=>history().at(-1)??null,save,restore,clear});
}
