// Fictional, in-memory projections only. No purchases, payouts, persistent
// audit trail or archive/reset operations. Fixtures cannot prove identity,
// completeness or integrity. Never use these balances for entitlements.
import {restore} from './legacy-campaign.mjs';

// Proposed rate: one token per completed travel choice. Derive from the
// replayed log each time so loading a save again cannot double-credit it.
export function earnings(save,id){
  const game=restore(save);
  game.view(id);
  const entries=[];
  for(const [i,event] of JSON.parse(game.save()).log.entries()){
    if(event.type==='travel'&&event.id===id)
      entries.push({action:i+1,reason:event.choice,amount:1});
  }
  return {id,entries,balance:entries.length};
}

const valid=v=>typeof v==='string'&&v.trim()===v&&v.length>0;
function check(ok){if(!ok)throw Error('Invalid season fixture');}

// Single-season, single-winner preview. Only trusted fixture staff may
// contribute history. Omit draft contents and expose no unreleased names.
export function archivePreview(season){
  const {arena,seasonId,staff,count,history,rows,champion,complete,archived}=season;
  check(valid(arena)&&valid(seasonId)&&Array.isArray(staff)&&Array.isArray(history)
    &&Array.isArray(rows)&&Number.isSafeInteger(count)&&count>0);
  const published=new Set(),log=[];
  for(const [i,e] of history.entries()){
    check(e.arena===arena&&e.seasonId===seasonId&&e.sequence===i+1&&
      valid(e.actor)&&staff.includes(e.actor)&&Number.isSafeInteger(e.episode)&&
      e.episode>0&&e.episode<=count);
    if(e.type==='publish'){
      check(e.episode===published.size+1);
      published.add(e.episode);
    }else if(e.type==='unpublish'){
      check(e.episode===published.size);
      published.delete(e.episode);
    }else check(e.type==='save'&&!published.has(e.episode));
    log.push({sequence:i+1,actor:e.actor,type:e.type,episode:e.episode});
  }
  const reasons=[];
  if(complete!==true||archived!==false)reasons.push('season status');
  if(published.size!==count)reasons.push('publication');
  const ids=new Set(),places=new Set();
  for(const row of rows){
    check(valid(row.id)&&!ids.has(row.id));
    ids.add(row.id);
    if(Number.isInteger(row.place)&&row.place>0&&row.place<=rows.length&&
       row.alive===(row.place===1)&&(row.id===champion)===(row.place===1))places.add(row.place);
  }
  if(rows.length<2||places.size!==rows.length)reasons.push('standings');
  return {arena,seasonId,eligible:!reasons.length,reasons,history:log};
}
