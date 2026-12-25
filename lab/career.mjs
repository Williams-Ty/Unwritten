// Offline projection, independent of Arena and the published views. Feed complete
// snapshot history including withdrawals. Never send private records to browsers.
const valid=(ok,why)=>{if(!ok)throw Error(why)};
const idOk=x=>typeof x==='string' && x.trim()!=='' && x.trim()===x;
const positive=x=>Number.isSafeInteger(x)&&x>0;
const order=(a,b)=>a===b?0:(a<b?-1:1);

function standings(season){
  valid(positive(season.season_order),'Invalid season order');
  valid(Array.isArray(season.rows)&&season.rows.length>=2,'Missing standings');
  const ids=new Set(),places=new Set(),rows=[];
  for(const {career_id:id,display_name:name,placement:place,eliminations:kills} of season.rows){
    valid(idOk(id)&&idOk(name)&&!ids.has(id),'Invalid or duplicate career');
    valid(positive(place)&&place<=season.rows.length&&!places.has(place),'Invalid or duplicate placement');
    valid(Number.isSafeInteger(kills)&&kills>=0,'Invalid elimination count');
    ids.add(id);
    places.add(place);
    rows.push({id,name,place,kills});
  }
  return {order:season.season_order,rows:rows.sort((a,b)=>a.place-b.place)};
}

// Rebuild instead of incrementing. Only the newest revision of each season counts.
// A withdrawal or unpublished finale at the newest revision suppresses older data.
export function projectCareers(history){
  const groups=new Map();
  for(const snapshot of history){
    valid(idOk(snapshot.season_id)&&positive(snapshot.revision),'Invalid snapshot identity');
    const current=groups.get(snapshot.season_id);
    if(!current || snapshot.revision>current[0].revision)groups.set(snapshot.season_id,[snapshot]);
    else if(snapshot.revision===current[0].revision)current.push(snapshot);
  }
  const finals=[];
  for(const group of groups.values()){
    if(!group.every(s=>s.visibility==='PUBLIC' && s.completed===true &&
        s.finale_published===true && s.champion_revealed===true))continue;
    const first=standings(group[0]);
    for(const extra of group.slice(1)){
      valid(JSON.stringify(first)===JSON.stringify(standings(extra)),'Conflicting revision');
    }
    finals.push({season:group[0].season_id,...first});
  }
  const totals=new Map();
  for(const final of finals.sort((a,b)=>a.order-b.order||order(a.season,b.season))){
    for(const {id,name,place,kills} of final.rows){
      const row=totals.get(id)??{id,competitions:0,championships:0,total_eliminations:0,
        top_three_finishes:0,best_placement:place,sum:0};
      row.display_name=name;
      row.competitions++;
      row.championships+=Number(place===1);
      row.top_three_finishes+=Number(place<=3);
      row.best_placement=Math.min(row.best_placement,place);
      row.sum+=place;
      row.total_eliminations+=kills;
      valid(Number.isSafeInteger(row.total_eliminations)&&Number.isSafeInteger(row.sum),'Unsafe total');
      totals.set(id,row);
    }
  }
  return [...totals.values()].map(({sum,...row})=>({...row,
    average_placement:Number((sum/row.competitions).toFixed(2)),
    win_percentage:Number((100*row.championships/row.competitions).toFixed(2))
  })).sort((a,b)=>b.championships-a.championships || b.total_eliminations-a.total_eliminations ||
    a.average_placement-b.average_placement || order(a.display_name,b.display_name) || order(a.id,b.id));
}
