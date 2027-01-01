import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';

const read=(path:string)=>readFileSync(new URL(`../${path}`,import.meta.url),'utf8');

describe('TrustRail route and language contracts',()=>{
  const landing=read('app/landing/page.tsx');
  const protect=read('app/protect/page.tsx');
  const consolePage=read('app/console/page.tsx');
  const root=read('app/page.tsx');
  const legacyAdmin=read('app/admin/page.tsx');
  it('keeps the three formal entry points connected',()=>{
    expect(root).toContain("import Landing from './landing/page'");
    expect(landing).toContain('href="/protect/"');
    expect(landing).toContain('href="/console/"');
    expect(protect).toContain('href="/landing/"');
    expect(protect).toContain('href="/console/"');
    expect(consolePage).toContain('href="/landing/"');
    expect(consolePage).toContain('href="/protect/"');
    expect(legacyAdmin).toContain("window.location.replace('/console/')");
  });
  it('keeps legacy principles as an internal landing anchor',()=>{
    expect(landing).toContain('id="principles"');
    expect(landing).not.toContain('href="/principles"');
  });
  it('uses one shared language toggle on all formal entries',()=>{
    expect(landing).toContain("import LanguageToggle from '../components/LanguageToggle'");
    expect(protect).toContain("import LanguageToggle from '../components/LanguageToggle'");
    expect(consolePage).toContain("import LanguageToggle from '../components/LanguageToggle'");
    const toggle=read('app/components/LanguageToggle.tsx');
    expect(toggle).toContain('Switch to Chinese');
    expect(toggle).toContain('切换到 English');
  });
  it('keeps simulation-only disclosure and accessible controls',()=>{
    expect(protect).toContain('不销售真实保险');
    expect(consolePage).toContain('Simulation-only');
    const toggle=read('app/components/LanguageToggle.tsx');
    expect(toggle).toContain('aria-label');
  });
  it('keeps fundraising claims grounded in the simulation state',()=>{
    expect(landing).toContain('Simulation mode');
    expect(landing).toContain('Partner Console');
    expect(landing).not.toContain('$128.4M');
    expect(landing).not.toContain('Protection Flow (Live)');
    expect(read('docs/DEMO_SITE_FREEZE.md')).toContain('institutional');
    expect(read('docs/DEMO_SITE_FREEZE.md')).toContain('Partner Pilot');
  });
  it('keeps console anchors used by partner navigation',()=>{
    expect(consolePage).toContain('<ReadinessCenter language={language}/>');
    expect(read('app/console/ReadinessCenter.tsx')).toContain('id="readiness-center"');
    expect(read('app/console/IntegrationKitPanel.tsx')).toContain('id="integration-kit"');
    expect(read('app/console/ScenarioPackPanel.tsx')).toContain('id="scenario-pack"');
    expect(read('app/console/ReviewQueuePanel.tsx')).toContain('id="review-queue"');
    expect(read('app/console/PilotReadinessPanel.tsx')).toContain('id="evidence-foundation"');
  });
});
