'use client';

import {useEffect} from 'react';

type ErrorPageProps={error:Error & {digest?:string};reset:()=>void};

export default function ErrorPage({reset}:ErrorPageProps){
  useEffect(()=>{ /* Keep the error boundary intentionally silent in the UI. */ },[]);
  return <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <section className="card max-w-lg p-8 text-center">
      <div className="text-xs uppercase tracking-widest font-bold text-teal-700">TrustRail · Simulation only</div>
      <h1 className="text-2xl font-bold mt-3">页面暂时无法显示</h1>
      <p className="text-sm text-slate-600 mt-3">演示环境遇到可恢复的页面错误。底层错误详情不会展示在页面或日志中。</p>
      <button className="btn btn-primary mt-6" onClick={reset}>重新加载</button>
    </section>
  </main>;
}
