// Local structured review only. Never print paths, package fields, callbacks,
// exception messages, stacks, identifiers, names, story text or event numbers.
import {readFileSync,statSync} from 'node:fs';
import {reviewClaims,suggestCallbacks} from './narrative-review.mjs';

function check(ok){if(!ok)throw Error();}
function load(path){
  const info=statSync(path);
  check(info.isFile()&&info.size>0&&info.size<=64*1024*1024);
  const bytes=readFileSync(path);
  check(bytes.length===info.size);
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
function policyFor(path,seasonId){
  if(!path)return new Set();
  const policy=load(path);
  check(policy?.seasonId===seasonId&&Object.keys(policy).length===2&&
    Array.isArray(policy.allow)&&policy.allow.every(key=>['bow','fencing'].includes(key)));
  return new Set(policy.allow);
}
function callbackCount(pack,enabled){
  if(!enabled.size)return 0;
  // The first optional suggestion is the bow callback only when it changes
  // the length. The ordinary suggestion list is solely the fencing callback.
  const ordinary=suggestCallbacks(pack).length;
  const withBow=enabled.has('bow')?suggestCallbacks(pack,{bowJoke:true}).length:ordinary;
  return (enabled.has('fencing')?ordinary:0)+(withBow-ordinary);
}
const args=process.argv.slice(2);
let step='input',index=0;
try{
  check(args.length===2||args.length===3);
  const packages=load(args[0]),claims=load(args[1]);
  check(Array.isArray(packages)&&packages.length>0&&Array.isArray(claims)&&
    packages.length===claims.length);
  const season=packages[0].seasonId;
  check(typeof season==='string'&&season.trim());
  step='callback policy';
  const enabled=policyFor(args[2],season);
  let evidence,hints=0;
  for(const [i,p] of packages.entries()){
    index=i+1;
    step='package';
    check(p.seasonId===season&&p.episodeNumber===index&&
      typeof p.championRevealAllowed==='boolean'&&Number.isSafeInteger(p.endEventNumber)&&
      p.opening.throughEventNumber===p.startEventNumber-1&&
      p.closing.throughEventNumber===p.endEventNumber&&
      p.opening.characters.length>=2&&Array.isArray(p.events));
    step='claims';
    const c=claims[i];
    const allowed=['seasonId','episodeNumber','openingAlive','closingAlive','mentionedIds',
      'equipment','outcomes','championId'];
    check(Object.keys(c).every(k=>allowed.includes(k)));
    evidence=reviewClaims(p,c,evidence);
    step='callbacks';
    hints+=callbackCount(p,enabled);
  }
  process.stdout.write(JSON.stringify({status:'passed',episodes:packages.length,callbackCount:hints})+'\n');
}catch{
  process.stderr.write(JSON.stringify({status:'blocked',step,...(index?{position:index}:{})})+'\n');
  process.exitCode=1;
}
