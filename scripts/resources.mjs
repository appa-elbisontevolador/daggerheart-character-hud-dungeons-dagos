export const keys = ['hitPoints','stress','armor','hope'];
export function canView(actor,user,levels) { return actor?.type==='character' && (user.isGM || actor.testUserPermission(user,levels.OBSERVER)); }
export function canEdit(actor,user,levels) { return actor?.type==='character' && (user.isGM || actor.testUserPermission(user,levels.OWNER)); }
export function readResource(actor,key) {
  if (!keys.includes(key)) return null;
  const r=actor?.system?.resources?.[key];
  if (!r || !Number.isFinite(r.value) || !Number.isFinite(r.max)) return null;
  return {value:r.value,max:Math.max(0,r.max)};
}
export async function changeResource(actor,key,delta,user,levels) {
  if (!canEdit(actor,user,levels) || !keys.includes(key) || !([-1,1].includes(delta) || (key==='hitPoints' && [2,3].includes(delta)))) return false;
  const r=readResource(actor,key); if (!r) return false;
  const next=Math.max(0,Math.min(r.max,r.value+delta)); if(next===r.value) return false;
  if(key==='armor') {
    if(typeof actor.system.updateArmorValue!=='function') throw Error('Armor API unavailable');
    await actor.system.updateArmorValue({value:next-r.value});
  } else await actor.update({[`system.resources.${key}.value`]:next});
  return true;
}

// The system stores marked HP/armor; only the HUD displays remaining slots.
export const isAvailable = key => key === 'hitPoints' || key === 'armor' || key === 'hope';
export const isInverted = key => key === 'hitPoints' || key === 'armor';
export function displayResource(actor,key) {
  const r=readResource(actor,key);
  return r && {...r,value:isInverted(key)?Math.max(0,Math.min(r.max,r.max-r.value)):r.value};
}
export function readThresholds(actor) {
  const {major,severe}=actor?.system?.damageThresholds??{};
  if(!Number.isInteger(major)||!Number.isInteger(severe)||major<1||severe<=major)return null;
  return [
    {key:'minor',range:major===1?'—':major===2?'1':`1–${major-1}`,damage:1,valid:major>1},
    {key:'major',range:severe===major+1?String(major):`${major}–${severe-1}`,damage:2,valid:true},
    {key:'severe',range:`${severe}+`,damage:3,valid:true}
  ];
}
export async function applyThresholdDamage(actor,key,user,levels) {
  const threshold=readThresholds(actor)?.find(t=>t.key===key&&t.valid);
  if(!threshold)return false;
  return changeResource(actor,'hitPoints',threshold.damage,user,levels);
}
