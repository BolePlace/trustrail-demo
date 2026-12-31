import {describe,expect,it} from 'vitest';
import {acceptanceChecks,buildScenarioPack,loadScenario,readScenario,resetScenario,SCENARIO_IDS} from '../lib/scenarios';
function memory(){const data:Record<string,string>={};return {getItem:(key:string)=>data[key]??null,setItem:(key:string,value:string)=>{data[key]=value},removeItem:(key:string)=>{delete data[key]}}}
describe('pilot scenario packs',()=>{
 it('builds all three complete scenario chains',()=>{for(const id of SCENARIO_IDS){const pack=buildScenarioPack(id);const checks=acceptanceChecks(pack);expect(pack.simulationOnly).toBe(true);expect(Object.values(checks).every(Boolean)).toBe(true);expect(pack.sourceHealth).toHaveLength(3);expect(pack.auditLog).toHaveLength(4)}});
 it('loads and resets a scenario without touching other records',()=>{const storage=memory();storage.setItem('trustrail-policies-v1',JSON.stringify([{id:'user-policy'}]));const pack=loadScenario('sequencer-continuity',storage);expect(readScenario(storage)?.id).toBe(pack.id);expect(JSON.parse(storage.getItem('trustrail-policies-v1')!)[0].id).toBe('user-policy');resetScenario(storage);expect(readScenario(storage)).toBeNull();expect(JSON.parse(storage.getItem('trustrail-policies-v1')!)[0].id).toBe('user-policy')});
 it('keeps scenario identifiers and evidence links deterministic',()=>{const a=buildScenarioPack('withdrawal-continuity');const b=buildScenarioPack('withdrawal-continuity');expect(a.evidencePacket.hash).toBe(b.evidencePacket.hash);expect(a.evidencePacket.eventId).toBe(a.riskEvent.id);expect(a.settlement.claimId).toBe(a.claim.id)});
 it('preserves explicit exclusions for each scenario',()=>{expect(buildScenarioPack('validator-slashing-guard').exclusions.length).toBeGreaterThan(0)});
});
