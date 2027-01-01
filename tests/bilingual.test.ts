import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
const read=(path:string)=>readFileSync(new URL(`../${path}`,import.meta.url),'utf8');
describe('full bilingual panel coverage',()=>{
  it('passes language into every deep Console panel',()=>{
    const consolePage=read('app/console/page.tsx');
    for(const name of ['ReadinessCenter','ScenarioPackPanel','ReviewQueuePanel','PilotReadinessPanel','PartnerApiPanel','IntegrationKitPanel']) expect(consolePage).toContain(`${name} language={language}`);
  });
  it('contains English and Chinese variants for panel actions',()=>{
    const files=['app/console/IntegrationKitPanel.tsx','app/console/ScenarioPackPanel.tsx','app/console/ReviewQueuePanel.tsx','app/console/PilotReadinessPanel.tsx','app/console/ReadinessCenter.tsx','app/console/PartnerApiPanel.tsx','app/protect/page.tsx'];
    for(const file of files){const source=read(file);expect(source).toContain("language==='en'");expect(source).toMatch(/[一-龥]/)}
  });
  it('keeps simulation-only and accessible labels in both surfaces',()=>{
    const source=read('app/console/ReviewQueuePanel.tsx');
    expect(source).toContain('aria-label={en?');
    expect(source).toContain('Simulation-only');
    expect(read('app/console/ScenarioPackPanel.tsx')).toContain('aria-label={en?');
    expect(read('app/console/PilotReadinessPanel.tsx')).toContain('aria-label={en?');
  });
});
