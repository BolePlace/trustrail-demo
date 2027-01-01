import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
const page=()=>readFileSync(new URL('../app/protect/WithdrawalHeroDemo.tsx',import.meta.url),'utf8');
const protect=()=>readFileSync(new URL('../app/protect/page.tsx',import.meta.url),'utf8');
describe('Withdrawal Hero Demo',()=>{
 it('contains the three replay scenarios and six-step chain',()=>{const s=page();expect(s).toContain("'success'|'not-triggered'|'source-conflict'");expect(s).toContain('RiskEvent → EvidencePacket → PolicyRule v1.0 → Claim → Settlement → AuditLog');expect(s).toContain('source-conflict');});
 it('has reset and bilingual controls',()=>{const s=page();expect(s).toContain('data-testid="withdrawal-hero-demo"');expect(s).toContain('aria-label={t.scenario}');expect(s).toContain('setStep(0)');expect(protect()).toContain("import WithdrawalHeroDemo from './WithdrawalHeroDemo'");});
});
