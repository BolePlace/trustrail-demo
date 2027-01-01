'use client';

import { useEffect, useState } from 'react';
import LanguageToggle from '../components/LanguageToggle';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Database,
  Fingerprint,
  Layers3,
  LockKeyhole,
  Network,
  Radar,
  ShieldCheck,
} from 'lucide-react';

type Lang = 'en' | 'zh';
type Pair = readonly [string, string];
type Icon = typeof ShieldCheck;

const text = {
  en: {
    tagline: 'Crypto rails for insurance',
    nav: ['Products', 'How it works', 'Partners'],
    demo: 'View demo',
    heroEyebrow: 'Digital-asset protection rails for licensed partners',
    heroTitle: 'Programmable protection',
    heroAccent: 'for digital-asset risk',
    heroBody: 'Objective events become auditable, automatic protection.',
    bullets: ['On-chain & off-chain events', 'Verifiable evidence', 'Rule-based settlement demo'],
    flowTitle: 'Protection Flow (Simulation)',
    coverage: 'Simulation mode',
    risk: 'Risk Event',
    evidence: 'Evidence Packet',
    settlement: 'Settlement',
    riskSub: 'Objective event detected',
    evidenceSub: 'Verifiable, tamper-evident',
    settlementSub: 'Simulated settlement recorded',
    metrics: [['Current mode', 'Simulation'], ['Partner pilot', 'Planned'], ['Live underwriting', 'Not active'], ['Live data feeds', '0']],
    products: 'Products',
    evidenceOs: 'Evidence OS',
    evidenceOsBody: 'A verifiable event layer that turns real-world and on-chain events into automatic protection.',
    steps: [['Detect', 'Objective event occurs'], ['Verify', 'Build a verifiable evidence packet'], ['Trigger', 'Execute coverage logic on-chain'], ['Settle', 'Automatic, auditable payout']],
    principles: 'Principles',
    how: 'How it works',
    partners: 'For partners',
    partnerTitle: 'Built for MGAs and licensed underwriting partners',
    partnerBody: 'Phase one focuses on simulated products and partner pilots. No public insurance sales, real premiums, or underwriting risk.',
    footer: 'Demo environment · Simulated data · Not an insurance offer',
    productsTitle: 'From infrastructure outages to asset-price events',
    howTitle: 'Keep every step from data to settlement explainable',
  },
  zh: {
    tagline: '参数型保险的加密轨道',
    nav: ['产品系统', '如何运作', '合作伙伴'],
    demo: '查看演示',
    heroEyebrow: '面向持牌承保伙伴的数字资产保障轨道',
    heroTitle: '让可编程的保障',
    heroAccent: '覆盖数字资产风险',
    heroBody: '让客观事件转化为可审计、可自动执行的保障。',
    bullets: ['链上与链下事件', '可验证证据', '规则驱动的模拟结算'],
    flowTitle: '保障流程（模拟）',
    coverage: '模拟模式',
    risk: '风险事件',
    evidence: '证据包',
    settlement: '结算',
    riskSub: '已发现客观事件',
    evidenceSub: '可验证、防篡改',
    settlementSub: '已记录模拟结算',
    metrics: [['当前模式', 'Simulation'], ['伙伴试点', '规划中'], ['真实承保', '未启用'], ['真实数据源', '0']],
    products: '产品系统',
    evidenceOs: 'Evidence OS',
    evidenceOsBody: '把现实世界和链上事件转化为自动保障的可验证事件层。',
    steps: [['检测', '客观事件发生'], ['验证', '构建可验证证据包'], ['触发', '执行链上保障逻辑'], ['结算', '自动、可审计的赔付']],
    principles: '设计原则',
    how: '如何运作',
    partners: '合作伙伴',
    partnerTitle: '为 MGA 与持牌承保伙伴准备',
    partnerBody: '第一阶段聚焦模拟产品和伙伴试点，不公开销售真实保险，不收取真实保费，不承担承保风险。',
    footer: '演示环境 · 模拟数据 · 不构成保险要约',
    productsTitle: '从基础设施中断，到资产价格事件',
    howTitle: '从数据到结算，保持每一步可解释',
  },
} as const;

const productRows: Array<{ icon: Icon; title: Pair; body: Pair }> = [
  { icon: ShieldCheck, title: ['Withdrawal Continuity', '提币连续性'], body: ['Protection for user withdrawals during exchange or custody disruptions.', '交易所或托管中断期间的用户提现保障。'] },
  { icon: Layers3, title: ['Chain / Sequencer Continuity', '链与排序器连续性'], body: ['Coverage for chain or sequencer outages, halts, and prolonged downtime.', '链、排序器停机、中断和长时间不可用的保障。'] },
  { icon: Database, title: ['Validator Slashing Guard', '验证者罚没保障'], body: ['Financial protection against attributable validator slashing events.', '针对可归因验证者罚没事件的财务保障。'] },
];

const principleCards: Array<{ icon: Icon; kicker: Pair; title: Pair; body: Pair; meta: Pair }> = [
  { icon: ShieldCheck, kicker: ['RULES FIRST', '规则先于承诺'], title: ['Rules before promises', '规则先于承诺'], body: ['Rule versions, trigger windows, and payout ratios are defined first.', '先明确规则版本、触发窗口与赔付比例。'], meta: ['v1.0 · Traceable', 'v1.0 · 可追溯'] },
  { icon: Network, kicker: ['EVIDENCE LED', '多源验证'], title: ['Evidence-led verification', '多源验证'], body: ['On-chain state and infrastructure data become reviewable evidence.', '把链上状态和基础设施数据组织成可复核证据。'], meta: ['5 sources · Consistent', '5 sources · 一致性'] },
  { icon: LockKeyhole, kicker: ['CLEAR BOUNDARIES', '边界清晰'], title: ['Clear boundaries', '边界清晰'], body: ['Licensed partners underwrite; TrustRail runs the evidence and claims rail.', '持牌伙伴承担承保，TrustRail 负责证据与理赔轨道。'], meta: ['Partner-led · Simulated', 'Partner-led · 模拟'] },
];

const howSteps: Array<{ icon: Icon; title: Pair; body: Pair }> = [
  { icon: Database, title: ['Define risk', '定义风险'], body: ['Lock the object, asset, network, and trigger window.', '锁定标的、资产、网络和触发窗口。'] },
  { icon: Activity, title: ['Monitor event', '监测事件'], body: ['Ingest multi-source data and record the timeline.', '接收多源数据并记录时间线。'] },
  { icon: ShieldCheck, title: ['Verify evidence', '验证证据'], body: ['Check source consistency and the versioned rule.', '校验来源一致性和版本化规则。'] },
  { icon: CheckCircle2, title: ['Execute claim', '执行理赔'], body: ['Calculate by rule and create an audit record.', '按规则计算并生成审计记录。'] },
];

export default function Landing() {
  const [language, setLanguage] = useState<Lang>('en');
  const t = text[language];
  const pick = (pair: Pair) => pair[language === 'en' ? 0 : 1];
  const flowNodes: Array<{ title: string; sub: string; tone: 'amber' | 'cyan' | 'green'; icon: Icon }> = [
    { title: t.risk, sub: t.riskSub, tone: 'amber', icon: AlertTriangle },
    { title: t.evidence, sub: t.evidenceSub, tone: 'cyan', icon: Layers3 },
    { title: t.settlement, sub: t.settlementSub, tone: 'green', icon: ShieldCheck },
  ];

  useEffect(() => {
    document.title = 'TrustRail · Digital Asset Protection Rails';
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#eef6fa] text-[#0b2034]">
      <nav className="bg-[#0d2b40] text-white">
        <div className="mx-auto flex h-[86px] max-w-[1600px] items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-7">
            <a href="/landing/" className="flex items-center gap-3">
              <span className="relative block h-8 w-9"><i className="absolute left-0 top-1 h-5 w-3 -skew-x-[28deg] rounded-[2px] bg-[#43f2c3]" /><i className="absolute left-4 top-1 h-5 w-3 -skew-x-[28deg] rounded-[2px] bg-[#43f2c3]" /></span>
              <strong className="block text-[22px] leading-none tracking-[-.03em]">TRUSTRAIL</strong>
            </a>
            <span className="hidden h-7 w-px bg-cyan-100/40 md:block" />
          </div>
          <div className="hidden items-center gap-14 text-[16px] text-slate-200 md:flex">{t.nav.map((label, i) => <a key={label} href={i === 0 ? '#products' : i === 1 ? '#how' : '#partners'} className="transition hover:text-teal-200">{label}</a>)}</div>
          <div className="flex items-center gap-3">
            <LanguageToggle language={language} onChange={setLanguage} />
            <div className="hidden items-center gap-2 lg:flex"><a href="/protect/" className="rounded-lg border border-teal-100/80 bg-[#5cf1c9] px-4 py-2 text-sm font-bold !text-[#062236]">{t.demo}</a><a href="/console/" className="rounded-lg border border-white/30 px-4 py-2 text-sm font-bold text-white">{language === 'en' ? 'Partner Console' : 'Partner Console'}</a></div>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_82%_42%,rgba(105,204,215,.3),transparent_33%),linear-gradient(135deg,#0b2e47_0%,#0d4a65_54%,#3c7787_100%)] text-white">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(220,245,250,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(220,245,250,.12)_1px,transparent_1px)] [background-size:58px_58px]" />
        <div className="relative mx-auto grid min-h-[520px] max-w-[1600px] items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-[.98fr_1.02fr] lg:px-10 lg:pb-24 lg:pt-7">
          <div>
            <div className="inline-flex rounded-full border border-cyan-100/45 bg-white/10 px-4 py-2 text-[11px] font-semibold text-cyan-50">{t.heroEyebrow}</div>
            <h1 className="mt-8 max-w-[760px] text-[64px] font-bold leading-[.97] tracking-[-.06em] md:text-[84px] lg:text-[88px]">{t.heroTitle}<br /><span className="text-teal-200">{t.heroAccent}</span></h1>
            <p className="mt-8 max-w-[640px] text-[25px] leading-[1.35] text-slate-200">{t.heroBody}</p>
            <div className="mt-10 flex flex-wrap items-center gap-4"><a href="/protect/" className="rounded-xl border border-teal-100/80 bg-[#5cf1c9] px-7 py-4 text-lg font-bold !text-[#062236] shadow-[0_0_34px_rgba(92,241,201,.42)] transition hover:bg-[#7af6d5]">{t.demo}<ArrowRight size={18} className="ml-3 inline" /></a><a href="/console/" className="rounded-xl border border-white/45 px-7 py-4 text-lg font-bold text-white">{language === 'en' ? 'Partner Console' : 'Partner Console'}</a><div className="space-y-2 text-[16px] text-white">{t.bullets.map((bullet) => <div key={bullet} className="flex items-center gap-2"><span className="grid h-4 w-4 place-items-center rounded-full bg-teal-300 text-[10px] font-black text-[#0a3043]">✓</span>{bullet}</div>)}</div></div>
          </div>
          <div className="relative"><div className="absolute -inset-8 rounded-full bg-cyan-200/15 blur-3xl" /><div className="relative rounded-[25px] border border-cyan-100/45 bg-white/15 p-3 shadow-2xl backdrop-blur-xl"><div className="rounded-[18px] border border-cyan-100/30 bg-[#12344a]/70 p-6">
            <div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="relative block h-6 w-7"><i className="absolute left-0 top-1 h-3 w-2 -skew-x-[28deg] bg-teal-300" /><i className="absolute left-3 top-1 h-3 w-2 -skew-x-[28deg] bg-teal-300" /></span><span className="text-lg font-bold">TRUSTRAIL <span className="ml-3 border-l border-white/40 pl-3 text-sm font-normal text-slate-200">{t.flowTitle}</span></span></div><span className="rounded-full bg-emerald-300/20 px-3 py-1 text-xs font-bold text-emerald-100">◉ {t.coverage}</span></div>
            <div className="mt-7 grid grid-cols-3 gap-3">{flowNodes.map(({ title, sub, tone, icon: NodeIcon }) => <div key={title} className={`rounded-2xl border p-5 ${tone === 'amber' ? 'border-amber-200/75 bg-amber-200/10' : tone === 'green' ? 'border-emerald-200/75 bg-emerald-200/10' : 'border-cyan-100/70 bg-cyan-100/10'}`}><NodeIcon size={37} strokeWidth={1.8} className={tone === 'amber' ? 'text-[#ffe27a]' : tone === 'green' ? 'text-[#72f6d0]' : 'text-[#a7eeff]'} /><div className="mt-4 text-xl font-bold">{title}</div><div className="mt-2 text-sm leading-5 text-slate-200">{sub}</div></div>)}</div>
            <div className="mt-4 grid grid-cols-4 rounded-2xl border border-cyan-100/30 bg-white/10">{t.metrics.map(([label, value]) => <div key={label} className="border-r border-white/15 p-4 last:border-r-0"><div className="text-xs text-slate-200">{label}</div><div className="mt-2 text-2xl font-bold text-white">{value}</div></div>)}</div>
          </div></div></div>
        </div>
        <svg className="absolute bottom-[-1px] left-0 h-28 w-full" viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 125 C180 72 280 158 470 112 S760 56 920 112 S1190 158 1440 78 L1440 180 L0 180Z" fill="url(#waveFill)" opacity=".62" /><path d="M0 125 C180 72 280 158 470 112 S760 56 920 112 S1190 158 1440 78" fill="none" stroke="rgba(153,246,228,.9)" strokeWidth="2.5" /><path d="M0 146 C180 90 300 168 500 126 S800 76 980 126 S1210 168 1440 94" fill="none" stroke="rgba(207,250,254,.58)" strokeWidth="1.5" /><path d="M0 168 C180 122 300 180 500 145 S800 100 980 146 S1210 180 1440 118" fill="none" stroke="rgba(207,250,254,.28)" /><defs><linearGradient id="waveFill" x1="0" x2="1"><stop offset="0" stopColor="#b9effd" stopOpacity=".18" /><stop offset=".52" stopColor="#32e7c0" stopOpacity=".38" /><stop offset="1" stopColor="#d7f9ff" stopOpacity=".1" /></linearGradient></defs></svg>
      </section>

      <section id="products" className="-mt-1 relative z-10 bg-[#eaf4f8]"><div className="mx-auto max-w-[1600px] px-6 py-10 lg:px-10 lg:py-12"><div className="grid gap-5 md:grid-cols-3">{productRows.map(({ icon: Icon, title, body }) => <a href="/protect/" key={title[0]} className="group rounded-[27px] border border-[#c8dce6] bg-gradient-to-br from-white via-[#f9fdff] to-[#e5f3f7] p-8 shadow-[0_18px_40px_rgba(22,70,90,.13)] backdrop-blur transition hover:-translate-y-1 hover:border-teal-400"><div className="grid h-[74px] w-[74px] place-items-center rounded-2xl border border-[#a8efde] bg-gradient-to-br from-[#d9fff6] to-[#b5f1e5] text-[#087b68] shadow-[inset_0_1px_0_white]"><Icon size={34} strokeWidth={1.8} /></div><h3 className="mt-8 text-[25px] font-bold text-[#0b2034]">{pick(title)}</h3><p className="mt-4 min-h-[58px] text-[16px] leading-7 text-[#5d7482]">{pick(body)}</p><span className="mt-7 inline-flex items-center text-[15px] font-bold text-teal-700">{language === 'en' ? 'View protection logic' : '查看保障逻辑'} <ArrowRight size={15} className="ml-2 transition group-hover:translate-x-1" /></span></a>)}</div></div></section>

      <section className="bg-[#eaf4f8] pb-24"><div className="mx-auto max-w-[1600px] px-6 lg:px-10"><div className="rounded-[28px] border border-[#c8dce6] bg-white/[.84] p-8 shadow-[0_14px_40px_rgba(22,70,90,.08)] backdrop-blur md:p-10"><div className="grid items-center gap-8 lg:grid-cols-[.7fr_1.3fr]"><div><div className="flex items-start gap-5 text-teal-700"><Layers3 size={35} /><div><div className="text-[27px] font-bold">{t.evidenceOs}</div><p className="mt-3 max-w-[360px] text-[16px] leading-7 text-[#5d7482]">{t.evidenceOsBody}</p></div></div></div><div className="grid gap-4 md:grid-cols-4">{t.steps.map(([title, detail], index) => <div key={title} className="relative rounded-2xl border border-[#c7dce5] bg-[#f8fcfe] px-5 pb-5 pt-7"><span className="absolute -top-4 left-4 grid h-8 w-8 place-items-center rounded-full border-4 border-[#eaf4f8] bg-[#079775] text-sm font-bold text-white">{index + 1}</span><div className="mt-3 text-lg font-bold">{title}</div><div className="mt-2 text-xs leading-5 text-[#5d7482]">{detail}</div></div>)}</div></div></div></div></section>

      <section id="principles" className="bg-white"><div className="mx-auto max-w-[1480px] px-6 py-28 lg:px-10"><div className="grid items-end gap-10 lg:grid-cols-[.82fr_1.18fr]"><div><div className="text-xs font-bold tracking-[.22em] text-teal-700">{language === 'en' ? 'TRUSTRAIL PRINCIPLES' : 'TRUSTRAIL 设计原则'}</div><h2 className="mt-5 text-[56px] font-bold leading-[1.05] tracking-[-.055em] md:text-[68px] text-[#0b2034]">{language === 'en' ? 'Make complex risk a' : '把复杂风险，变成'}<span className="text-teal-700">{language === 'en' ? ' verifiable protection chain.' : ' 可验证的保障链。'}</span></h2></div><div className="grid gap-4 sm:grid-cols-3">{principleCards.map(({ icon: Icon, kicker, title, body, meta }) => <div key={kicker[0]} className="rounded-[28px] border border-[#d3e1e8] bg-[#f7fbfd] p-7 shadow-[0_8px_24px_rgba(25,61,80,.05)]"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Icon size={20} /></div><div className="mt-9 text-[10px] font-bold tracking-[.18em] text-teal-700">{pick(kicker)}</div><h3 className="mt-3 text-[24px]">{pick(title)}</h3><p className="mt-4 text-[16px] leading-7 text-[#5d7482]">{pick(body)}</p><div className="mt-8 border-t border-[#d5e3e9] pt-4 text-xs text-[#718694]">{pick(meta)}</div></div>)}</div></div></div></section>

      <section id="how" className="border-y border-[#cfe0e8] bg-[#e8f1f5]"><div className="mx-auto max-w-[1480px] px-6 py-28 lg:px-10"><div className="text-xs font-bold tracking-[.22em] text-teal-700">{t.how}</div><h2 className="mt-4 text-5xl font-bold tracking-[-.04em]">{t.howTitle}</h2><div className="mt-14 grid gap-5 md:grid-cols-4">{howSteps.map(({ icon: Icon, title, body }, index) => <div key={title[0]} className="border-t-2 border-teal-600 pt-5"><div className="flex items-center justify-between text-teal-700"><span className="text-sm font-bold">0{index + 1}</span><Icon size={19} /></div><h3 className="mt-5 text-xl font-bold">{pick(title)}</h3><p className="mt-2 text-sm leading-6 text-[#5d7482]">{pick(body)}</p></div>)}</div></div></section>

      <section id="partners" className="bg-[#f7fafc]"><div className="mx-auto max-w-[1480px] px-6 py-28 lg:px-10"><div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-10 shadow-[0_16px_45px_rgba(25,61,80,.07)]"><div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]"><div><div className="text-xs font-bold tracking-[.22em] text-teal-700">{t.partners}</div><h2 className="mt-4 text-4xl font-bold">{t.partnerTitle}</h2><p className="mt-4 max-w-2xl leading-7 text-[#5d7482]">{t.partnerBody}</p></div><a href="/console/" className="rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3 font-bold text-white">{language === 'en' ? 'Open Partner Console' : '打开 Partner Console'} <ArrowRight size={17} className="ml-2 inline" /></a></div></div></div></section>

      <footer className="bg-[#0d2b40] text-white"><div className="mx-auto flex max-w-[1480px] flex-col justify-between gap-4 px-6 py-8 text-sm text-slate-300 md:flex-row lg:px-10"><span>© 2026 TrustRail</span><div className="flex gap-5"><a href="/landing/">Landing</a><a href="/protect/">Protect</a><a href="/console/">Console</a></div><span>{t.footer}</span></div></footer>
    </main>
  );
}

