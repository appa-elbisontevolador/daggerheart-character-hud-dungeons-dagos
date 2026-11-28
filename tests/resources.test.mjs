import test from 'node:test';import assert from 'node:assert/strict';import {changeResource,canView} from '../scripts/resources.mjs';
const levels={OWNER:3,OBSERVER:2};const user={isGM:false};
function actor(permission=3,type='character'){return {type,testUserPermission:(_,l)=>permission>=l,system:{resources:{hitPoints:{value:2,max:3},armor:{value:1,max:3}},async updateArmorValue(o){this.called=o;}},async update(o){this.called=o;}};}
test('owner increments hit points',async()=>{const a=actor();assert.equal(await changeResource(a,'hitPoints',1,user,levels),true);assert.deepEqual(a.called,{'system.resources.hitPoints.value':3});});
test('observer read only',async()=>{const a=actor(2);assert.equal(canView(a,user,levels),true);assert.equal(await changeResource(a,'hitPoints',1,user,levels),false);});
test('adversary excluded even for GM',()=>assert.equal(canView(actor(3,'adversary'),{isGM:true},levels),false));
test('armor delegates to system',async()=>{const a=actor();await changeResource(a,'armor',-1,user,levels);assert.deepEqual(a.system.called,{value:-1});});
test('maximum enforced',async()=>{const a=actor();a.system.resources.hitPoints.value=3;assert.equal(await changeResource(a,'hitPoints',1,user,levels),false);});
