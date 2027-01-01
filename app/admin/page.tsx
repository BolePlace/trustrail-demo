'use client';
import {useEffect} from 'react';

export default function LegacyAdminRedirect(){
  useEffect(()=>{window.location.replace('/console/');},[]);
  return <main className="min-h-screen grid place-items-center bg-[#f4f8f8] text-[#102f3b]"><div className="card p-8 text-center"><h1 className="text-2xl font-bold">Partner Console</h1><p className="mt-2 text-slate-600">The legacy admin entry now points to the Partner Console.</p><a className="btn btn-primary mt-5 inline-block" href="/console/">Open Partner Console</a></div></main>;
}
