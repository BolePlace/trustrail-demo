'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Database,
  Fingerprint,
  Layers3,
  LockKeyhole,
  Network,
  Radar,
  ShieldCheck,
} from 'lucide-react';

type Lang = 'zh' | 'en';
type Pair = readonly [string, string];
type Icon = typeof ShieldCheck;

const ui = {
  zh: {
    tagline: '参数型保险的加密轨道',
    navProducts: '产品系统',
    navHow: '如何运作',
    navPrinciples: '设计原则',
    navPartners: '合作伙伴',
    protect: '体验 Protect',
    console: 'Partner Console',
    switchTo: 'English',
    eyebrow: '面向持牌承保伙伴的数字资产风险基础设施',
    title: '让可验证的风险事件，',
    accent: '触发可审计的保障。',
    body: 'TrustRail 把事件监测、参数规则、保单运营和自动理赔连接成一条清晰的数字资产风险保障轨道。',
    cta: '体验 Protect',
    secondary: '查看合作方 Console',
    flowTitle: '风险事件控制台',
    beta: 'Beta · Simulation only',
    verified: '已验证',
    sources: '5 个来源一致',
    rule: '规则版本',
    locked: '可追溯 · 已锁定',
    claim: '自动理赔流程',
    complete: '4 / 4 完成',
    timeline: '证据登记 · 规则评估 · 赔付计算 · 审计记录',
    live: '实时监测',
    rules: '参数规则',
    audit: '可审计',
    principlesLabel: '01 · TRUSTRAIL PRINCIPLES',
    principlesTitle: '把复杂风险，变成',
    principlesAccent: '可验证的保障链。',
    principlesBody: '每一份保障都从明确的风险对象、客观的数据来源和可复核的触发条件开始。事件、规则和结算在同一条可追踪链路里运行。',
    chainTitle: '可验证保障链',
    chainFoot: '每一步都保留状态、来源与规则版本',
    auditOn: '审计轨迹已开启',
    evidenceTitle: '把“发生了什么”变成可复核的记录',
    evidenceBody: '事件状态、来源一致性、规则版本和审计记录在同一视图中呈现。数据只用于产品演示，不代表真实承保、真实资金或真实理赔。',
    productsLabel: 'PRODUCT SYSTEM',
    productsTitle: '从基础设施中断，到资产价格事件',
    viewProtect: '体验 Protect',
    howLabel: 'HOW IT WORKS',
    howTitle: '从数据到赔付，保持每一步可解释',
    partnerLabel: 'FOR PARTNERS',
    partnerTitle: '为 MGA 与持牌承保伙伴准备',
    partnerBody: '首阶段以模拟产品和伙伴试点为主，不向公众销售真实保险，不收取真实保费，不承担承保风险。',
    openConsole: '打开 Partner Console',
    footer: '演示环境 · 数据为模拟数据 · 不构成保险要约',
  },
  en: {
    tagline: 'Crypto rails for insurance',
    navProducts: 'Products',
    navHow: 'How it works',
    navPrinciples: 'Principles',
    navPartners: 'Partners',
    protect: 'Explore Protect',
    console: 'Partner Console',
    switchTo: '中文',
    eyebrow: 'Digital-asset risk infrastructure for licensed underwriting partners',
    title: 'Turn verifiable risk events into',
    accent: 'auditable protection.',
    body: 'TrustRail connects event monitoring, parametric rules, policy operations, and automated claims into a clear protection rail for digital assets.',
    cta: 'Explore Protect',
    secondary: 'View Partner Console',
    flowTitle: 'Risk event console',
    beta: 'Beta · Simulation only',
    verified: 'Verified',
    sources: '5 sources consistent',
    rule: 'Rule version',
    locked: 'Traceable · locked',
    claim: 'Automatic claims flow',
    complete: '4 / 4 complete',
    timeline: 'Evidence register · Rule evaluation · Payout calculation · Audit record',
    live: 'Live monitoring',
    rules: 'Parametric rules',
    audit: 'Auditable',
    principlesLabel: '01 · TRUSTRAIL PRINCIPLES',
    principlesTitle: 'Make complex risk a',
    principlesAccent: 'verifiable protection chain.',
    principlesBody: 'Every protection product starts with a defined risk object, objective data sources, and reviewable trigger conditions. Events, rules, and settlement run on one traceable path.',
    chainTitle: 'Protection chain',
    chainFoot: 'Every step retains state, source, and rule version',
    auditOn: 'Audit trail enabled',
    evidenceTitle: 'Turn “what happened” into a reviewable record',
    evidenceBody: 'Event status, source consistency, rule version, and audit records appear in one view. Data is for product demonstration only and is not real underwriting, funds, or claims.',
    productsLabel: 'PRODUCT SYSTEM',
    productsTitle: 'From infrastructure outages to asset-price events',
    viewProtect: 'Explore Protect',
    howLabel: 'HOW IT WORKS',
    howTitle: 'Keep every step from data to settlement explainable',
    partnerLabel: 'FOR PARTNERS',
    partnerTitle: 'Built for MGAs and licensed underwriting partners',
    partnerBody: 'Phase one focuses on simulated products and partner pilots. No public insurance sales, real premiums, or underwriting risk.',
    openConsole: 'Open Partner Console',
    footer: 'Demo environment · Simulated data · Not an insurance offer',
  },
} as const;

const products: Array<{ number: string; icon: Icon; title: Pair; description: Pair; status: Pair }> = [
  { number: '01', icon: ShieldCheck, title: ['链与排序器停机保障', 'Chain & sequencer continuity'], description: ['指定链、排序器和关键基础设施的可验证停机事件保障', 'Verifiable downtime protection for specified chains, sequencers, and critical infrastructure'], status: ['试点优先', 'Pilot priority'] },
  { number: '02', icon: ArrowRight, title: ['交易所提币延迟保障', 'Exchange withdrawal continuity'], description: ['指定平台、资产和网络的短期提现连续性保障', 'Short-window withdrawal continuity for a specified platform, asset, and network'], status: ['试点优先', 'Pilot priority'] },
  { number: '03', icon: Radar, title: ['稳定币脱锚保障', 'Stablecoin depeg protection'], description: ['以多源价格指数和持续时间定义事件边界', 'Multi-source price indexes and duration thresholds define the event boundary'], status: ['目录产品', 'Catalog product'] },
  { number: '04', icon: Fingerprint, title: ['验证者罚没保障', 'Validator slashing protection'], description: ['围绕登记验证者的可归因协议罚没事件', 'Protection around attributable protocol slashing events for registered validators'], status: ['目录产品', 'Catalog product'] },
];

const principles: Array<{ number: string; label: Pair; title: Pair; body: Pair; icon: Icon; meta: Pair }> = [
  { number: '01', label: ['RULES FIRST', 'RULES FIRST'], title: ['规则先于承诺', 'Rules before promises'], body: ['规则版本、触发窗口与赔付比例先被写清楚，再进入承保沟通。', 'Rule versions, trigger windows, and payout ratios are defined before underwriting conversations.'], icon: ShieldCheck, meta: ['v1.0 · 可追溯', 'v1.0 · Traceable'] },
  { number: '02', label: ['EVIDENCE LED', 'EVIDENCE LED'], title: ['多源验证', 'Evidence-led verification'], body: ['把链上状态、基础设施指标和外部数据组织为可复核的事件证据。', 'On-chain state, infrastructure metrics, and external data are organized into reviewable event evidence.'], icon: Network, meta: ['5 sources · 一致性', '5 sources · Consistent'] },
  { number: '03', label: ['CLEAR BOUNDARIES', 'CLEAR BOUNDARIES'], title: ['边界清晰', 'Clear boundaries'], body: ['承保由持牌伙伴承担，TrustRail 专注风险事件、保单与理赔运营。', 'Licensed partners bear underwriting risk; TrustRail focuses on events, policies, and claims operations.'], icon: LockKeyhole, meta: ['Partner-led · 模拟', 'Partner-led · Simulated'] },
];

const chain: Array<{ number: string; title: Pair; detail: Pair; icon: Icon }> = [
  { number: '01', title: ['Risk Object', 'Risk Object'], detail: ['锁定标的、资产与网络', 'Define object, asset, and network'], icon: ShieldCheck },
  { number: '02', title: ['Evidence', 'Evidence'], detail: ['多源事件证据', 'Multi-source event evidence'], icon: Network },
  { number: '03', title: ['Versioned Rule', 'Versioned Rule'], detail: ['版本化触发规则', 'Versioned trigger rule'], icon: Layers3 },
  { number: '04', title: ['Settlement', 'Settlement'], detail: ['可审计结算记录', 'Auditable settlement record'], icon: LockKeyhole },
];

const steps: Array<{ number: string; title: Pair; detail: Pair; icon: Icon }> = [
  { number: '01', title: ['定义风险', 'Define risk'], detail: ['锁定标的、网络、资产和触发窗口', 'Lock the object, network, asset, and trigger window'], icon: Database },
  { number: '02', title: ['监测事件', 'Monitor event'], detail: ['接收多源数据并记录时间线', 'Ingest multi-source data and record the timeline'], icon: Activity },
  { number: '03', title: ['验证证据', 'Verify evidence'], detail: ['校验来源一致性和规则版本', 'Check source consistency and rule version'], icon: ShieldCheck },
  { number: '04', title: ['执行理赔', 'Execute claim'], detail: ['按规则计算并生成审计记录', 'Calculate by rule and create an audit record'], icon: CheckCircle2 },
];

export default function Landing() {
  const [language, setLanguage] = useState<Lang>('zh');
  const t = ui[language];
  const pick = (pair: Pair) => pair[language === 'zh' ? 0 : 1];

  useEffect(() => {
    document.title = 'TrustRail · Digital Asset Protection Rails';
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#eef4f8] text-[#10283d]">
      <nav className="border-b border-white/10 bg-[#0d2436] text-white shadow-[0_8px_30px_rgba(5,25,42,.16)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/landing/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-300 to-cyan-200 text-xl font-bold text-[#0b3447] shadow-[0_0_24px_rgba(94,234,212,.25)]">◈</div>
            <div><div className="text-xl font-bold tracking-tight">TrustRail</div><div className="text-[11px] text-slate-300">{t.tagline}</div></div>
          </a>
          <div className="hidden items-center gap-8 text-sm text-slate-200 md:flex">
            <a href="#products" className="transition hover:text-teal-200">{t.navProducts}</a>
            <a href="#how" className="transition hover:text-teal-200">{t.navHow}</a>
            <a href="#principles" className="transition hover:text-teal-200">{t.navPrinciples}</a>
            <a href="#partners" className="transition hover:text-teal-200">{t.navPartners}</a>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')} className="hidden items-center gap-1 rounded-lg border border-white/25 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:border-teal-200 hover:bg-white/10 sm:flex">{t.switchTo}<ChevronDown size={14} /></button>
            <a href="/protect/" className="rounded-lg bg-gradient-to-r from-teal-300 to-cyan-200 px-4 py-2 text-sm font-bold text-[#0a3142] transition hover:brightness-105">{t.protect}</a>
            <a href="/console/" className="hidden rounded-lg border border-white/25 px-4 py-2 text-sm font-semibold text-white transition hover:border-teal-200 hover:text-teal-100 lg:block">{t.console}</a>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#0d2436_0%,#123c57_52%,#275b70_100%)] text-white">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(226,242,247,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(226,242,247,.12)_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="absolute -right-20 top-12 h-96 w-96 rounded-full bg-cyan-200/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-[1.02fr_.98fr] lg:py-32">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/40 bg-white/10 px-4 py-2 text-xs font-bold text-teal-100"><span className="h-2 w-2 rounded-full bg-teal-200 shadow-[0_0_16px_rgba(153,246,228,.9)]" />{t.eyebrow}</div>
            <h1 className="mt-8 max-w-3xl text-5xl font-bold leading-[1.03] tracking-[-.04em] md:text-7xl">{t.title}<span className="text-teal-200">{t.accent}</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-200">{t.body}</p>
            <div className="mt-9 flex flex-wrap gap-3"><a href="/protect/" className="rounded-xl bg-gradient-to-r from-teal-300 to-cyan-200 px-5 py-3 font-bold text-[#0a3142] shadow-[0_0_30px_rgba(94,234,212,.25)] transition hover:-translate-y-0.5">{t.cta} <ArrowRight size={17} className="ml-2 inline" /></a><a href="/console/" className="rounded-xl border border-white/30 bg-white/5 px-5 py-3 font-semibold text-white transition hover:border-teal-200 hover:bg-white/10">{t.secondary}</a></div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6">{[['04', language === 'zh' ? '演示保障产品' : 'Demo products'], ['05+', language === 'zh' ? '风险数据类别' : 'Data categories'], ['24/7', language === 'zh' ? '事件监测思路' : 'Monitoring model']].map(([value, label]) => <div key={label} className="border-l border-teal-200/50 pl-4"><div className="text-2xl font-bold text-teal-100">{value}</div><div className="mt-1 text-xs text-slate-300">{label}</div></div>)}</div>
          </div>
          <div className="relative"><div className="absolute -inset-8 rounded-full bg-cyan-200/15 blur-3xl" /><div className="relative rounded-[2rem] border border-white/30 bg-white/15 p-3 shadow-2xl backdrop-blur-xl"><div className="rounded-[1.5rem] border border-cyan-100/25 bg-[#eaf4f8]/10 p-6">
            <div className="flex items-center justify-between"><div><div className="text-xs font-bold uppercase tracking-[.22em] text-teal-100">TRUSTRAIL EVIDENCE OS</div><div className="mt-2 text-2xl font-bold">{t.flowTitle}</div></div><span className="rounded-full bg-amber-200/20 px-3 py-1 text-xs font-bold text-amber-100">{t.beta}</span></div>
            <div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/20 bg-white/10 p-5"><div className="text-xs text-slate-200">{language === 'zh' ? '事件状态' : 'Event status'}</div><div className="mt-3 text-3xl font-bold text-emerald-200">{t.verified}</div><div className="mt-2 text-xs text-teal-100">{t.sources}</div></div><div className="rounded-2xl border border-white/20 bg-white/10 p-5"><div className="text-xs text-slate-200">{t.rule}</div><div className="mt-3 text-3xl font-bold text-teal-100">v1.0</div><div className="mt-2 text-xs text-slate-200">{t.locked}</div></div></div>
            <div className="mt-3 rounded-2xl border border-white/20 bg-white/10 p-5"><div className="flex items-center justify-between text-sm"><span className="font-semibold">{t.claim}</span><span className="text-emerald-200">{t.complete}</span></div><div className="mt-4 flex gap-2">{[1, 2, 3, 4].map((step) => <div key={step} className="h-2 flex-1 rounded-full bg-teal-200 shadow-[0_0_12px_rgba(153,246,228,.35)]" />)}</div><div className="mt-3 text-xs text-slate-200">{t.timeline}</div></div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-xs text-teal-50">{([[Activity, t.live], [Radar, t.rules], [Fingerprint, t.audit]] as Array<[Icon, string]>).map(([Icon, label]) => <div key={label} className="rounded-xl border border-white/20 bg-white/10 p-3"><Icon size={17} className="text-teal-100" /><div className="mt-2">{label}</div></div>)}</div>
          </div></div></div>
        </div>
        <svg className="absolute bottom-[-1px] left-0 h-36 w-full opacity-70" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 118 C180 78 280 145 470 108 S760 65 920 108 S1190 145 1440 84" fill="none" stroke="rgba(153,246,228,.65)" strokeWidth="2" /><path d="M0 130 C180 90 300 152 500 119 S800 80 980 116 S1210 150 1440 98" fill="none" stroke="rgba(207,250,254,.28)" strokeWidth="1" /><path d="M0 147 C180 110 300 160 500 132 S800 92 980 130 S1210 160 1440 112" fill="none" stroke="rgba(207,250,254,.18)" strokeWidth="1" /></svg>
      </section>

      <section id="principles" className="relative overflow-hidden bg-[#edf4f8]"><div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-cyan-200/30 blur-3xl" /><div className="relative mx-auto max-w-7xl px-6 py-24">
        <div className="grid items-end gap-12 lg:grid-cols-[.8fr_1.2fr]"><div><div className="flex items-center gap-3 text-sm font-bold text-teal-700"><span className="h-px w-8 bg-teal-600" />{t.principlesLabel}</div><h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-[#10283d] md:text-6xl">{t.principlesTitle}<span className="text-teal-700">{t.principlesAccent}</span></h2><p className="mt-6 max-w-lg leading-8 text-[#587083]">{t.principlesBody}</p><div className="mt-10 grid max-w-lg grid-cols-3 gap-4">{[['04', language === 'zh' ? '演示保障产品' : 'Demo products'], ['05+', language === 'zh' ? '风险数据类别' : 'Data categories'], ['1', language === 'zh' ? '审计轨道' : 'Audit rail']].map(([value, label]) => <div key={label} className="rounded-2xl border border-white bg-white/75 p-4 shadow-[0_8px_24px_rgba(25,61,80,.06)]"><div className="text-2xl font-bold text-teal-700">{value}</div><div className="mt-1 text-xs text-[#688092]">{label}</div></div>)}</div></div>
          <div className="rounded-3xl border border-[#cfe0e8] bg-white/80 p-6 shadow-[0_18px_55px_rgba(27,67,88,.12)] backdrop-blur"><div className="flex items-center justify-between gap-4"><div><div className="text-xs font-bold uppercase tracking-[.22em] text-teal-700">VERIFIABLE PROTECTION CHAIN</div><div className="mt-2 text-2xl font-bold text-[#10283d]">{t.chainTitle}</div></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">{t.beta}</span></div><div className="mt-7 grid gap-2 sm:grid-cols-4">{chain.map(({ number, title, detail, icon: Icon }) => <div key={number} className="rounded-2xl border border-[#d7e5eb] bg-[#f7fbfd] p-4 transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-[0_10px_22px_rgba(22,132,126,.12)]"><div className="flex items-center justify-between"><span className="text-xs font-bold text-teal-700">{number}</span><Icon size={17} className="text-teal-700" /></div><div className="mt-8 text-sm font-bold text-[#10283d]">{pick(title)}</div><div className="mt-2 text-xs text-[#6a8190]">{pick(detail)}</div></div>)}</div><div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs"><span className="text-teal-800">{t.chainFoot}</span><span className="flex items-center gap-1 text-emerald-700"><CircleCheck size={14} />{t.auditOn}</span></div></div></div>
        <div className="mt-16 grid gap-5 md:grid-cols-3">{principles.map(({ number, label, title, body, icon: Icon, meta }) => <div key={number} className="group rounded-3xl border border-[#d5e3e9] bg-white p-7 shadow-[0_8px_28px_rgba(25,61,80,.05)] transition duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-[0_18px_42px_rgba(22,132,126,.13)]"><div className="flex items-center justify-between"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Icon size={21} /></div><span className="text-sm font-bold text-[#b1c1ca]">{number}</span></div><div className="mt-7 text-[10px] font-bold tracking-[.2em] text-teal-700">{pick(label)}</div><h3 className="mt-2 text-2xl font-bold text-[#10283d]">{pick(title)}</h3><p className="mt-4 min-h-[84px] text-sm leading-7 text-[#5d7482]">{pick(body)}</p><div className="mt-6 flex items-center justify-between border-t border-[#e1ebef] pt-4 text-xs font-semibold text-[#708492]"><span>{pick(meta)}</span><ChevronRight size={15} className="text-teal-600 transition group-hover:translate-x-1" /></div></div>)}</div>
        <div className="mt-10 rounded-3xl border border-[#cfe0e8] bg-[#f9fcfd] p-6 shadow-[0_10px_35px_rgba(25,61,80,.06)] md:p-8"><div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]"><div><div className="flex items-center gap-2 text-xs font-bold tracking-[.2em] text-teal-700"><span className="h-2 w-2 rounded-full bg-amber-400" />TRUSTRAIL EVIDENCE PANEL</div><h3 className="mt-4 text-2xl font-bold text-[#10283d] md:text-3xl">{t.evidenceTitle}</h3><p className="mt-3 max-w-2xl leading-7 text-[#5d7482]">{t.evidenceBody}</p></div><div className="min-w-[260px] rounded-2xl border border-[#d7e5eb] bg-white p-5 shadow-[0_8px_22px_rgba(25,61,80,.06)]"><div className="flex justify-between text-xs text-[#718694]"><span>SIMULATION STATUS</span><span className="text-amber-600">BETA</span></div><div className="mt-4 text-2xl font-bold text-[#10283d]">Evidence ready</div><div className="mt-5 space-y-3 text-xs"><div className="flex justify-between"><span className="text-[#718694]">{language === 'zh' ? '来源一致性' : 'Source consistency'}</span><span className="text-emerald-700">5 / 5</span></div><div className="flex justify-between"><span className="text-[#718694]">{language === 'zh' ? '规则版本' : 'Rule version'}</span><span className="text-teal-700">withdrawal-v1</span></div><div className="flex justify-between"><span className="text-[#718694]">{language === 'zh' ? '审计状态' : 'Audit status'}</span><span className="text-emerald-700">{language === 'zh' ? '已记录' : 'Recorded'}</span></div></div></div></div></div>
      </div></section>

      <section id="products" className="bg-white"><div className="mx-auto max-w-7xl px-6 py-24"><div className="flex flex-wrap items-end justify-between gap-6"><div><div className="text-sm font-bold text-teal-700">{t.productsLabel}</div><h2 className="mt-3 text-4xl font-bold tracking-tight text-[#10283d] md:text-5xl">{t.productsTitle}</h2></div><a href="/protect/" className="text-sm font-bold text-teal-700">{t.viewProtect} <ChevronRight size={16} className="inline" /></a></div><div className="mt-10 grid gap-4 md:grid-cols-2">{products.map(({ number, icon: Icon, status, title, description }) => <div key={number} className="rounded-3xl border border-[#d5e3e9] bg-[#f8fbfd] p-7 shadow-[0_8px_25px_rgba(25,61,80,.04)] transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-[0_16px_38px_rgba(22,132,126,.12)]"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Icon size={20} /></div><span className="text-sm font-bold text-[#9aaeb9]">{number}</span></div><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">{pick(status)}</span></div><h3 className="mt-8 text-2xl font-bold text-[#10283d]">{pick(title)}</h3><p className="mt-3 max-w-xl leading-7 text-[#5d7482]">{pick(description)}</p><div className="mt-7 text-sm font-bold text-teal-700">{language === 'zh' ? '查看保障逻辑' : 'View protection logic'} <ArrowRight size={15} className="ml-1 inline" /></div></div>)}</div></div></section>

      <section id="how" className="border-y border-[#cfdee5] bg-[#e8f1f5]"><div className="mx-auto max-w-7xl px-6 py-24"><div className="max-w-2xl"><div className="text-sm font-bold text-teal-700">{t.howLabel}</div><h2 className="mt-3 text-4xl font-bold text-[#10283d] md:text-5xl">{t.howTitle}</h2></div><div className="mt-14 grid gap-5 md:grid-cols-4">{steps.map(({ number, title, detail, icon: Icon }) => <div key={number} className="border-t-2 border-teal-600 pt-5"><div className="flex items-center justify-between text-teal-700"><span className="text-sm font-bold">{number}</span><Icon size={18} /></div><h3 className="mt-5 text-xl font-bold text-[#10283d]">{pick(title)}</h3><p className="mt-2 text-sm leading-6 text-[#5d7482]">{pick(detail)}</p></div>)}</div></div></section>

      <section id="partners" className="bg-[#f7fafc]"><div className="mx-auto max-w-7xl px-6 py-24"><div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-8 shadow-[0_16px_45px_rgba(25,61,80,.07)] md:p-12"><div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]"><div><div className="text-sm font-bold text-teal-700">{t.partnerLabel}</div><h2 className="mt-3 text-4xl font-bold text-[#10283d]">{t.partnerTitle}</h2><p className="mt-4 max-w-xl leading-7 text-[#5d7482]">{t.partnerBody}</p><div className="mt-6 flex flex-wrap gap-3 text-xs text-[#4d6574]"><span className="rounded-full border border-teal-200 bg-white px-3 py-2">{language === 'zh' ? '不承保' : 'No underwriting'}</span><span className="rounded-full border border-teal-200 bg-white px-3 py-2">{language === 'zh' ? '不托管' : 'No custody'}</span><span className="rounded-full border border-teal-200 bg-white px-3 py-2">{language === 'zh' ? '不接主网' : 'No mainnet'}</span><span className="rounded-full border border-teal-200 bg-white px-3 py-2">Simulation only</span></div></div><a href="/console/" className="rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3 font-bold text-white shadow-[0_8px_22px_rgba(13,148,136,.2)] transition hover:brightness-105">{t.openConsole} <ArrowRight size={17} className="ml-2 inline" /></a></div></div></div></section>

      <footer className="border-t border-white/10 bg-[#0d2436] text-white"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-sm text-slate-300 md:flex-row"><span>© 2026 TrustRail</span><div className="flex gap-5"><a href="/landing/" className="hover:text-teal-200">Landing</a><a href="/protect/" className="hover:text-teal-200">Protect</a><a href="/console/" className="hover:text-teal-200">Console</a></div><span>{t.footer}</span></div></footer>
    </main>
  );
}

