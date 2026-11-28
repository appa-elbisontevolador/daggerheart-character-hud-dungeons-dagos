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
  if (!canEdit(actor,user,levels) || !keys.includes(key) || ![-1,1].includes(delta)) return false;
  const r=readResource(actor,key); if (!r) return false;
  const next=Math.max(0,Math.min(r.max,r.value+delta)); if(next===r.value) return false;
  if(key==='armor') {
    if(typeof actor.system.updateArmorValue!=='function') throw Error('Armor API unavailable');
    await actor.system.updateArmorValue({value:next-r.value});
  } else await actor.update({[`system.resources.${key}.value`]:next});
  return true;
}
