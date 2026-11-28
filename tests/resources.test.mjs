import test from 'node:test';import assert from 'node:assert/strict';import {changeResource,canView,displayResource,readThresholds,applyThresholdDamage} from '../scripts/resources.mjs';
const levels={OWNER:3,OBSERVER:2};const user={isGM:false};
function actor(permission=3,type='character'){return {type,testUserPermission:(_,l)=>permission>=l,system:{resources:{hitPoints:{value:2,max:3},armor:{value:1,max:3}},async updateArmorValue(o){this.called=o;}},async update(o){this.called=o;}};}
test('owner increments hit points',async()=>{const a=actor();assert.equal(await changeResource(a,'hitPoints',1,user,levels),true);assert.deepEqual(a.called,{'system.resources.hitPoints.value':3});});
test('observer read only',async()=>{const a=actor(2);assert.equal(canView(a,user,levels),true);assert.equal(await changeResource(a,'hitPoints',1,user,levels),false);});
test('adversary excluded even for GM',()=>assert.equal(canView(actor(3,'adversary'),{isGM:true},levels),false));
test('armor delegates to system',async()=>{const a=actor();await changeResource(a,'armor',-1,user,levels);assert.deepEqual(a.system.called,{value:-1});});
test('maximum enforced',async()=>{const a=actor();a.system.resources.hitPoints.value=3;assert.equal(await changeResource(a,'hitPoints',1,user,levels),false);});

test('HP and armor display remaining slots without changing stored values',()=>{const a=actor();assert.deepEqual(displayResource(a,'hitPoints'),{value:1,max:3});assert.deepEqual(displayResource(a,'armor'),{value:2,max:3});assert.equal(a.system.resources.hitPoints.value,2);});
test('stress and hope unchanged',()=>{const a=actor();for(const key of ['stress','hope']){a.system.resources[key]={value:2,max:6};assert.deepEqual(displayResource(a,key),{value:2,max:6});}});
test('threshold ranges use actor values',()=>{const a=actor();a.system.damageThresholds={major:7,severe:14};assert.deepEqual(readThresholds(a).map(t=>t.range),['1–6','7–13','14+']);});
test('invalid or absent thresholds unavailable',()=>{const a=actor();assert.equal(readThresholds(a),null);a.system.damageThresholds={major:8,severe:4};assert.equal(readThresholds(a),null);});
test('each threshold marks HP atomically and respects max',async()=>{for(const [key,damage] of [['minor',1],['major',2],['severe',3]]){const a=actor();a.system.resources.hitPoints={value:0,max:6};a.system.damageThresholds={major:7,severe:14};assert.equal(await applyThresholdDamage(a,key,user,levels),true);assert.deepEqual(a.called,{'system.resources.hitPoints.value':damage});}const a=actor();a.system.damageThresholds={major:7,severe:14};await applyThresholdDamage(a,'severe',user,levels);assert.deepEqual(a.called,{'system.resources.hitPoints.value':3});});
test('observer cannot apply damage',async()=>{const a=actor(2);a.system.damageThresholds={major:7,severe:14};assert.equal(await applyThresholdDamage(a,'major',user,levels),false);assert.equal(a.called,undefined);});
