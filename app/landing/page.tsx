'use client';

import { useEffect } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleCheck,
  Database,
  Fingerprint,
  Layers3,
  LockKeyhole,
  Network,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

type Icon = typeof ShieldCheck;

const products: Array<[string, string, string, string]> = [
  ['01', '链与排序器停机保障', '指定链、排序器和关键基础设施的可验证停机事件保障', '试点优先'],
  ['02', '交易所提币延迟保障', '指定平台、资产和网络的短期提现连续性保障', '试点优先'],
  ['03', '稳定币脱锚保障', '以多源价格指数和持续时间定义事件边界', '目录产品'],
  ['04', '验证者罚没保障', '围绕登记验证者的可归因协议罚没事件', '目录产品'],
];

const chain: Array<[string, string, string, Icon]> = [
  ['01', 'Risk Object', '锁定标的、资产与网络', ShieldCheck],
  ['02', 'Evidence', '多源事件证据', Network],
  ['03', 'Versioned Rule', '版本化触发规则', Layers3],
  ['04', 'Settlement', '可审计结算记录', LockKeyhole],
];

const principles: Array<[string, string, string, string, Icon, string]> = [
  ['01', 'RULES FIRST', '规则先于承诺', '规则版本、触发窗口与赔付比例先被写清楚，再进入承保沟通。', ShieldCheck, 'v1.0 · 可追溯'],
  ['02', 'EVIDENCE LED', '多源验证', '把链上状态、基础设施指标和外部数据组织为可复核的事件证据。', Network, '5 sources · 一致性'],
  ['03', 'CLEAR BOUNDARIES', '边界清晰', '承保由持牌伙伴承担，TrustRail 专注风险事件、保单与理赔运营。', LockKeyhole, 'Partner-led · 模拟'],
];

const steps: Array<[string, string, string, Icon]> = [
  ['01', '定义风险', '锁定标的、网络、资产和触发窗口', Database],
  ['02', '监测事件', '接收多源数据并记录时间线', Activity],
  ['03', '验证证据', '校验来源一致性和规则版本', ShieldCheck],
  ['04', '执行理赔', '按规则计算并生成审计记录', CheckCircle2],
];

export default function Landing() {
  useEffect(() => {
    document.title = 'TrustRail · Digital Asset Protection Rails';
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#06151c] text-white">
      <nav className="border-b border-white/10 bg-[#06151c]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/landing/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-400 text-xl font-bold text-[#06202a]">◈</div>
            <div>
              <div className="text-xl font-bold tracking-tight">TrustRail</div>
              <div className="text-[11px] text-slate-400">参数型保险的加密轨道</div>
            </div>
          </a>
          <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            <a href="#products" className="transition hover:text-teal-300">产品</a>
            <a href="#how" className="transition hover:text-teal-300">如何运作</a>
            <a href="#principles" className="transition hover:text-teal-300">理念</a>
            <a href="#partners" className="transition hover:text-teal-300">合作伙伴</a>
          </div>
          <div className="flex items-center gap-2">
            <a href="/protect/" className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-bold text-[#06202a] transition hover:bg-teal-300">体验 Protect</a>
            <a href="/console/" className="hidden rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-teal-300 hover:text-teal-200 sm:block">Partner Console</a>
          </div>
        </div>
      </nav>

      <section className="relative border-b border-white/10 bg-[radial-gradient(circle_at_78%_25%,rgba(20,184,166,.24),transparent_34%),radial-gradient(circle_at_15%_70%,rgba(14,116,144,.2),transparent_35%)]">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(148,163,184,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.08)_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-[1.02fr_.98fr] lg:py-32">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-4 py-2 text-xs font-bold text-teal-200">
              <span className="h-2 w-2 rounded-full bg-teal-300 shadow-[0_0_16px_rgba(94,234,212,.9)]" />
              面向持牌承保伙伴的数字资产风险基础设施
            </div>
            <h1 className="mt-8 max-w-3xl text-5xl font-bold leading-[1.03] tracking-[-.04em] md:text-7xl">
              让可验证的风险事件，
              <span className="text-teal-300">触发可审计的保障。</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300">
              TrustRail 把事件监测、参数规则、保单运营和自动理赔连接成一条清晰的数字资产风险保障轨道。
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="/protect/" className="rounded-xl bg-teal-400 px-5 py-3 font-bold text-[#06202a] shadow-[0_0_30px_rgba(45,212,191,.22)] transition hover:-translate-y-0.5 hover:bg-teal-300">
                体验 Protect <ArrowRight size={17} className="ml-2 inline" />
              </a>
              <a href="/console/" className="rounded-xl border border-white/20 px-5 py-3 font-semibold text-white transition hover:border-teal-300 hover:text-teal-200">
                查看合作方 Console
              </a>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6">
              {[
                ['04', '演示产品'],
                ['05+', '监测数据类别'],
                ['24/7', '事件监测思路'],
              ].map(([value, label]) => (
                <div key={label} className="border-l border-teal-300/40 pl-4">
                  <div className="text-2xl font-bold text-teal-200">{value}</div>
                  <div className="mt-1 text-xs text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-8 rounded-full bg-teal-400/15 blur-3xl" />
            <div className="relative rounded-[2rem] border border-white/15 bg-white/[.07] p-3 shadow-2xl backdrop-blur-xl">
              <div className="rounded-[1.5rem] border border-teal-300/20 bg-[#0b2732] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[.22em] text-teal-300">TRUSTRAIL EVIDENCE OS</div>
                    <div className="mt-2 text-2xl font-bold">风险事件控制台</div>
                  </div>
                  <span className="rounded-full bg-amber-300/15 px-3 py-1 text-xs font-bold text-amber-200">Beta · Simulation only</span>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[.06] p-5">
                    <div className="text-xs text-slate-400">事件状态</div>
                    <div className="mt-3 text-3xl font-bold text-emerald-300">已验证</div>
                    <div className="mt-2 text-xs text-teal-200">5 个来源一致</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[.06] p-5">
                    <div className="text-xs text-slate-400">规则版本</div>
                    <div className="mt-3 text-3xl font-bold text-teal-200">v1.0</div>
                    <div className="mt-2 text-xs text-slate-400">可追溯 · 已锁定</div>
                  </div>
                </div>
                <div className="mt-3 rounded-2xl border border-white/10 bg-white/[.06] p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">自动理赔流程</span>
                    <span className="text-emerald-300">4 / 4 完成</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {[1, 2, 3, 4].map((step) => <div key={step} className="h-2 flex-1 rounded-full bg-teal-300 shadow-[0_0_12px_rgba(94,234,212,.3)]" />)}
                  </div>
                  <div className="mt-3 text-xs text-slate-400">证据登记 · 规则评估 · 赔付计算 · 审计记录</div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-xs text-teal-100">
                  {[
                    [Activity, '实时监测'],
                    [Radar, '参数规则'],
                    [Fingerprint, '可审计'],
                  ].map(([Icon, label]) => (
                    <div key={label as string} className="rounded-xl border border-white/10 bg-white/[.04] p-3">
                      <Icon size={17} className="text-teal-300" />
                      <div className="mt-2">{label as string}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="principles" className="relative overflow-hidden border-b border-white/10 bg-[#081d26]">
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 py-24">
          <div className="grid items-end gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <div>
              <div className="flex items-center gap-3 text-sm font-bold text-teal-300"><span className="h-px w-8 bg-teal-300" />01 · TRUSTRAIL PRINCIPLES</div>
              <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight md:text-6xl">把复杂风险，变成<span className="text-teal-300">可验证的保障链。</span></h2>
              <p className="mt-6 max-w-lg leading-8 text-slate-300">每一份保障都从明确的风险对象、客观的数据来源和可复核的触发条件开始。事件、规则和结算在同一条可追踪链路里运行。</p>
              <div className="mt-10 grid max-w-lg grid-cols-3 gap-4">
                {[['04', '演示保障产品'], ['05+', '风险数据类别'], ['1 条', '审计轨道']].map(([value, label]) => <div key={label} className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><div className="text-2xl font-bold text-teal-200">{value}</div><div className="mt-1 text-xs text-slate-400">{label}</div></div>)}
              </div>
            </div>
            <div className="rounded-3xl border border-teal-300/20 bg-[#0d2b35] p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-4"><div><div className="text-xs font-bold uppercase tracking-[.22em] text-teal-300">VERIFIABLE PROTECTION CHAIN</div><div className="mt-2 text-2xl font-bold">可验证保障链</div></div><span className="rounded-full bg-amber-300/15 px-3 py-1 text-xs font-bold text-amber-200">Simulation only</span></div>
              <div className="mt-7 grid gap-2 sm:grid-cols-4">
                {chain.map(([number, title, detail, Icon]) => <div key={title} className="rounded-2xl border border-white/10 bg-white/[.05] p-4 transition hover:-translate-y-1 hover:border-teal-300/50 hover:bg-white/[.1]"><div className="flex items-center justify-between"><span className="text-xs font-bold text-teal-300">{number}</span><Icon size={17} className="text-teal-200" /></div><div className="mt-8 text-sm font-bold">{title}</div><div className="mt-2 text-xs text-slate-400">{detail}</div></div>)}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-300/20 bg-teal-300/10 px-4 py-3 text-xs"><span className="text-teal-100">每一步都保留状态、来源与规则版本</span><span className="flex items-center gap-1 text-emerald-300"><CircleCheck size={14} />审计轨迹已开启</span></div>
            </div>
          </div>
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {principles.map(([number, label, title, description, Icon, meta]) => <div key={number} className="group rounded-3xl border border-white/10 bg-white/[.04] p-7 transition duration-300 hover:-translate-y-1 hover:border-teal-300/50 hover:bg-white/[.08]"><div className="flex items-center justify-between"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-300/10 text-teal-200"><Icon size={21} /></div><span className="text-sm font-bold text-slate-600">{number}</span></div><div className="mt-7 text-[10px] font-bold tracking-[.2em] text-teal-300">{label}</div><h3 className="mt-2 text-2xl font-bold">{title}</h3><p className="mt-4 min-h-[84px] text-sm leading-7 text-slate-300">{description}</p><div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold text-slate-400"><span>{meta}</span><ChevronRight size={15} className="text-teal-300 transition group-hover:translate-x-1" /></div></div>)}
          </div>
          <div className="mt-10 rounded-3xl border border-white/10 bg-[#0d2731] p-6 md:p-8"><div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]"><div><div className="flex items-center gap-2 text-xs font-bold tracking-[.2em] text-teal-300"><span className="h-2 w-2 rounded-full bg-amber-300" />TRUSTRAIL EVIDENCE PANEL</div><h3 className="mt-4 text-2xl font-bold md:text-3xl">把“发生了什么”变成可复核的记录</h3><p className="mt-3 max-w-2xl leading-7 text-slate-300">事件状态、来源一致性、规则版本和审计记录在同一视图中呈现。数据只用于产品演示，不代表真实承保、真实资金或真实理赔。</p></div><div className="min-w-[260px] rounded-2xl border border-white/10 bg-white/[.06] p-5"><div className="flex justify-between text-xs text-slate-400"><span>SIMULATION STATUS</span><span className="text-amber-200">BETA</span></div><div className="mt-4 text-2xl font-bold">Evidence ready</div><div className="mt-5 space-y-3 text-xs"><div className="flex justify-between"><span className="text-slate-400">来源一致性</span><span className="text-emerald-300">5 / 5</span></div><div className="flex justify-between"><span className="text-slate-400">规则版本</span><span className="text-teal-200">withdrawal-v1</span></div><div className="flex justify-between"><span className="text-slate-400">审计状态</span><span className="text-emerald-300">已记录</span></div></div></div></div></div>
        </div>
      </section>

      <section id="products" className="bg-[#06151c]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="flex flex-wrap items-end justify-between gap-6"><div><div className="text-sm font-bold text-teal-300">PRODUCT SYSTEM</div><h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">从基础设施中断，到资产价格事件</h2></div><a href="/protect/" className="text-sm font-bold text-teal-300">体验 Protect <ChevronRight size={16} className="inline" /></a></div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {products.map(([number, title, description, status]) => <div key={title} className="rounded-3xl border border-white/10 bg-white/[.04] p-7 transition hover:-translate-y-1 hover:border-teal-300/40 hover:bg-white/[.07]"><div className="flex items-center justify-between"><span className="text-sm font-bold text-slate-500">{number}</span><span className="rounded-full bg-teal-300/10 px-3 py-1 text-xs font-bold text-teal-200">{status}</span></div><h3 className="mt-8 text-2xl font-bold">{title}</h3><p className="mt-3 max-w-xl leading-7 text-slate-300">{description}</p><div className="mt-7 text-sm font-bold text-teal-300">查看保障逻辑 <ArrowRight size={15} className="ml-1 inline" /></div></div>)}
          </div>
        </div>
      </section>

      <section id="how" className="border-y border-white/10 bg-[#0b2732]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="max-w-2xl"><div className="text-sm font-bold text-teal-300">HOW IT WORKS</div><h2 className="mt-3 text-4xl font-bold md:text-5xl">从数据到赔付，保持每一步可解释</h2></div>
          <div className="mt-14 grid gap-5 md:grid-cols-4">
            {steps.map(([number, title, detail, Icon]) => <div key={number} className="border-t border-teal-700 pt-5"><div className="flex items-center justify-between text-teal-300"><span className="text-sm font-bold">{number}</span><Icon size={18} /></div><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p></div>)}
          </div>
        </div>
      </section>

      <section id="partners" className="bg-[#06151c]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="rounded-3xl border border-teal-300/20 bg-gradient-to-br from-teal-300/15 via-white/[.05] to-transparent p-8 md:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]"><div><div className="text-sm font-bold text-teal-300">FOR PARTNERS</div><h2 className="mt-3 text-4xl font-bold">为 MGA 与持牌承保伙伴准备</h2><p className="mt-4 max-w-xl leading-7 text-slate-300">首阶段以模拟产品和伙伴试点为主，不向公众销售真实保险，不收取真实保费，不承担承保风险。</p><div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300"><span className="rounded-full border border-white/15 px-3 py-2">不承保</span><span className="rounded-full border border-white/15 px-3 py-2">不托管</span><span className="rounded-full border border-white/15 px-3 py-2">不接主网</span><span className="rounded-full border border-white/15 px-3 py-2">Simulation only</span></div></div><a href="/console/" className="rounded-xl bg-teal-400 px-5 py-3 font-bold text-[#06202a] transition hover:bg-teal-300">打开 Partner Console <ArrowRight size={17} className="ml-2 inline" /></a></div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#06151c]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-sm text-slate-500 md:flex-row"><span>© 2026 TrustRail</span><div className="flex gap-5"><a href="/landing/" className="hover:text-teal-300">Landing</a><a href="/protect/" className="hover:text-teal-300">Protect</a><a href="/console/" className="hover:text-teal-300">Console</a></div><span>演示环境 · 数据为模拟数据 · 不构成保险要约</span></div>
      </footer>
    </main>
  );
}
