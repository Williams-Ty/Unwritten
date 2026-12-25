// Offline design experiment. No persistence or live Arena dependencies.
// Proposed rules: one distinct birth perk plus up to one inherited perk from
// each parent. Perks never consume allocation points and survive respecs.
// Allocation uses Arena's seven familiar base attributes as a placeholder.
export const attributes = Object.freeze([
  'strength', 'speed', 'endurance', 'strategy', 'stealth', 'combat_skill', 'survival_skills'
]);
const lives = new WeakMap();

function allocation(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== attributes.length)
    throw new Error('Provide all seven attributes.');
  const result = {};
  let total = 0;
  for (const key of attributes) {
    const v = Object.getOwnPropertyDescriptor(input,key)?.value;
    if (!Number.isInteger(v) || v < 5 || v > 20)
      throw new Error('Each base attribute must be an integer from 5 to 20.');
    result[key] = v;
    total += v;
  }
  if (total !== 100) throw new Error('Allocate exactly 100 points.');
  return Object.freeze(result);
}

function label(value) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 64)
    throw new Error('Expected a name of 1–64 characters.');
  return value.trim();
}

export function birth({name, stats, birthPerk, inheritance = []}) {
  if (!Array.isArray(inheritance) || inheritance.length > 2)
    throw new Error('At most two parents may contribute.');
  const parents = new Set();
  const perks = [label(birthPerk)];
  for (const {parent, perk} of inheritance) {
    const chosen = label(perk);
    if (!lives.has(parent) || parents.has(parent))
      throw new Error('Choose distinct parents from this session.');
    if (!parent.perks.includes(chosen)) throw new Error('Parent lacks this perk.');
    if (perks.some(p => p.toLowerCase() === chosen.toLowerCase()))
      throw new Error('Duplicate perk.');
    parents.add(parent);
    perks.push(chosen);
  }
  const life = Object.freeze({
    name: label(name),
    perks: Object.freeze(perks),
    get stats() { return lives.get(this).stats; },
    get freeRespecs() { return lives.get(this).freeRespecs; },
  });
  lives.set(life, {stats: allocation(stats), freeRespecs: 1});
  return life;
}

export function respec(life, stats) {
  const next = allocation(stats);
  const state = lives.get(life);
  if (!state) throw new Error('Unknown character.');
  if (!state.freeRespecs) throw new Error('Free respec already used.');
  lives.set(life, {stats: next, freeRespecs: 0});
  return life;
}
