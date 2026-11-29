// P35: 698 base items, rarity bits are badges only. No power or reward is granted.
import {allBases, itemBase, gradeOf} from './items.js';
const BASES = allBases(), KNOWN = new Set(BASES);
const validBits = (b,bits) => KNOWN.has(b) && Number.isInteger(bits) && bits > 0 && bits <= 7 ? bits & (itemBase(b).unique ? 4 : 3) : 0;
const bitOf = it => it && KNOWN.has(it.b) && Number.isInteger(it.g) && it.g >= 0 && it.g <= 3 ? 1 << gradeOf(it.b,it.g) : 0;
export function mergeCollection(p) {
  const m = new Map(); const put = (b,bits) => { const n = validBits(b,bits); if(n) m.set(b,(m.get(b)||0)|n); };
  const c=p.collection;
  if(c?.v===2 && Array.isArray(c.items)) for(const row of c.items) { if(Array.isArray(row)&&row.length===2) put(row[0],row[1]); }
  if(c?.v===1 && Array.isArray(c.items)) for(const key of c.items) { if(typeof key!=='string')continue;const i=key.lastIndexOf('|'),g=key.slice(i+1);if(i>0&&/^[0-3]$/.test(g)){const b=key.slice(0,i);put(b,bitOf({b,g:Number(g)}));} }
  for(const it of Array.isArray(p.items)?p.items:[]) if(it) put(it.b,bitOf(it));
  return {v:2,items:[...m].sort(([a],[b])=>a<b?-1:a>b?1:0)};
}
// Called before mutations for legacy accounts and at first award for new accounts.
export function ensureCollection(p) {
  if(p.collection?.v!==2 || !Array.isArray(p.collection.items) || p.p35CollectionPolicy!==1){p.collection=mergeCollection(p);p.p35CollectionPolicy=1;}
  return p.collection;
}
export function recordCollection(p,it) {
  const bits=bitOf(it); if(!bits)return;
  const c=ensureCollection(p),row=c.items.find(x=>x[0]===it.b);
  if(row)row[1]|=bits;else c.items.push([it.b,bits]);
}
export function collectionView(p) {
  const m=new Map(mergeCollection(p).items);
  return {collected:m.size,total:BASES.length,items:BASES.map(b=>{const B=itemBase(b),bits=m.get(b)||0;return {b,name:B.name,kind:B.kind,unique:!!B.unique,owned:!!bits,badges:[0,1,2].filter(g=>bits&(1<<g))};})};
}
