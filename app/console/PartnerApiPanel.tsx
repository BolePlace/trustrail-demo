'use client';
import {useMemo,useState} from 'react';
import {AlertTriangle,CheckCircle2,Play,ShieldCheck} from 'lucide-react';
import {AdapterProduct,createSourceAdapter,ingestEnvelopeBatch,IngestionResult} from '../../lib/ingestion';

const options:Array<{id:AdapterProduct;label:string}>=[
  {id:'withdrawal',label:'Withdrawal Continuity'},
  {id:'sequencer',label:'Chain / Sequencer Continuity'},
  {id:'slashing',label:'Validator Slashing Guard'},
];

export default function PartnerApiPanel(){
  const [product,setProduct]=useState<AdapterProduct>('withdrawal');
  const [result,setResult]=useState<IngestionResult|null>(null);
  const [mode,setMode]=useState<'normal'|'conflict'|'invalid'|'stale'>('normal');
  const adapter=useMemo(()=>createSourceAdapter(product),[product]);
  const run=()=>{const batch=adapter.replay();setMode('normal');setResult(ingestEnvelopeBatch(batch,result?.event?[result.event]:[],result?.evidence?[result.evidence]:[]));};
  const runConflict=()=>{const batch=adapter.replay();batch[1].payload={...batch[1].payload,...(product==='slashing'?{attributable:false}:{durationMinutes:8})};setMode('conflict');setResult(ingestEnvelopeBatch(batch));};
  const runInvalid=()=>{const batch=adapter.replay();batch[0].payload=product==='slashing'?{attributable:'invalid' as unknown as boolean}:{durationMinutes:-1};setMode('invalid');setResult(ingestEnvelopeBatch(batch));};
  const runStale=()=>{const batch=adapter.replay('2025-12-31T00:00:00Z');setMode('stale');setResult(ingestEnvelopeBatch(batch,[],[],'2026-01-01T00:00:00Z'));};
  return <section className="card p-6 mt-5 border-teal-200">
    <div className="flex flex-wrap justify-between gap-3 items-start">
      <div><div className="text-xs font-bold tracking-wider text-teal-700 uppercase">Partner Event Adapter</div><h2 className="text-xl font-bold mt-1">RiskEvent ingestion contract</h2><p className="text-sm text-slate-500 mt-2">可回放的来源适配器，将同一事件送入 Evidence Foundation。不会连接真实 API。</p></div>
      <span className="badge bg-amber-100 text-amber-800">Simulation-only</span>
    </div>
    <div className="flex flex-wrap gap-2 mt-5">{options.map(option=><button key={option.id} onClick={()=>{setProduct(option.id);setResult(null)}} className={`px-3 py-2 rounded-lg text-sm font-semibold ${product===option.id?'bg-teal-700 text-white':'bg-slate-100 text-slate-700'}`}>{option.label}</button>)}</div>
    <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-4 mt-5">
      <div className="rounded-xl bg-[#102f3b] text-teal-50 p-4 overflow-auto">
        <div className="flex items-center justify-between"><b>RiskEventEnvelope</b><span className="text-xs text-teal-200">v1 · {adapter.id}</span></div>
        <pre className="text-xs mt-3 whitespace-pre-wrap">{JSON.stringify({schemaVersion:'risk-event-envelope.v1',eventId:'EVT-ADAPTER-'+product+'-001',idempotencyKey:product+':<fingerprint>',correlationId:'corr-'+product+'-001',sourceCount:3,ruleVersion:product+'-v1',simulationOnly:true},null,2)}</pre>
      </div>
      <div className="rounded-xl bg-slate-50 p-4">
        <div className="text-sm font-semibold">验证入口</div>
        <p className="text-xs text-slate-500 mt-2">验证 schema、来源身份、freshness、模拟签名与幂等键，然后关联 RiskEvent 和 EvidencePacket。</p>
        <div className="flex flex-wrap gap-2 mt-4"><button className="btn btn-primary" onClick={run}><Play size={15} className="inline mr-1"/>运行模拟 ingestion</button><button className="btn btn-soft" onClick={runConflict}>冲突证据回放</button><button className="btn btn-soft" onClick={runInvalid}>无效 payload</button><button className="btn btn-soft" onClick={runStale}>过期来源</button></div>
        {result&&<div className="mt-4 space-y-2 text-sm"><div className="flex items-center gap-2">{result.validation.valid?<CheckCircle2 className="text-emerald-600" size={17}/>:<AlertTriangle className="text-orange-600" size={17}/>}<b>{result.validation.valid?'validation passed':mode==='invalid'?'schema invalid':mode==='stale'?'freshness stale':'validation failed'}</b></div><div>idempotency：<b>{result.duplicate?'duplicate blocked':'new event accepted'}</b></div><div>fingerprint：<code className="text-xs">{result.validation.fingerprint}</code></div></div>}
      </div>
    </div>
    {result?.event&&result.evidence&&<div className="grid md:grid-cols-4 gap-3 mt-4 text-sm"><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-500">RiskEvent</div><b>{result.event.id}</b><div className="text-xs text-slate-500 mt-1">{result.relation?.correlationId}</div></div><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-500">EvidencePacket</div><b>{result.evidence.id}</b><div className="text-xs text-slate-500 mt-1">{result.evidence.sources.length} sources</div></div><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-500">Consistency</div><b className={result.evidence.requiresReview?'text-orange-700':'text-emerald-700'}>{result.evidence.consistency}</b><div className="text-xs text-slate-500 mt-1">{result.evidence.requiresReview?'人工复核':'可继续规则评估'}</div></div><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-500">Rule / freshness</div><b>{result.evidence.ruleVersion}</b><div className="text-xs text-slate-500 mt-1">{result.evidence.freshness} · {result.evidence.hash}</div></div></div>}
    {result&&result.validation.errors.length>0&&<div className="mt-4 rounded-xl bg-orange-50 border border-orange-200 p-3 text-sm text-orange-900"><b>Validation errors</b>{result.validation.errors.map((error,index)=><div key={error.code+'-'+index} className="mt-1">{error.code} · {error.field} · {error.message}</div>)}</div>}
    {result&&<div className="mt-4 text-xs text-slate-500 flex items-center gap-2"><ShieldCheck size={14}/>此结果仅用于 Beta 沙箱回放，不代表真实来源、真实承保或真实赔付。</div>}
  </section>;
}
