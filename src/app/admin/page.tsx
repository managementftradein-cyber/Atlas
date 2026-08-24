 'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { createClient } from '@/lib/supabase/client';
import StatusPulse from '@/components/StatusPulse';

const statuses = ['all','pending','confirmed','processing','in_transit','arrived_at_facility','out_for_delivery','delivered','delayed','cancelled'];

export default function Admin(){
  const [rows,setRows] = useState<any[]>([]);
  const [ok,setOk] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [query,setQuery] = useState('');
  const [status,setStatus] = useState('all');
  const r = useRouter();

  useEffect(() => {
    let alive = true;
    (async () => {
      const db=createClient();
      const {data:{session}, error:userError}=await db.auth.getSession();
      const user = session?.user ?? null;

      if (userError) {
        if (alive) { setError(userError.message); setLoading(false); }
        return;
      }
      if(!user){
        r.replace('/login');
        return;
      }

      const {data:isAdmin, error:adminError}=await db.rpc('is_admin');

      if (adminError) {
        if (alive) {
          setError(`Admin authorization could not be checked because the browser session is unavailable. Please sign out, sign back in, and try again. (${adminError.message})`);
          setLoading(false);
        }
        return;
      }

      if(!isAdmin){
        if (alive) { setOk(false); setLoading(false); }
        return;
      }

      if (alive) setOk(true);

      const {data,error:shipmentError}=await db
        .from('shipments')
        .select('*')
        .order('created_at',{ascending:false});

      if(shipmentError){
        if (alive) {
          setError(`Admin authorization succeeded, but shipments could not be loaded. Check the admin shipment policies in supabase/admin_setup.sql. (${shipmentError.message})`);
          setRows([]);
        }
      } else if (alive) {
        setRows(data||[]);
      }

      if (alive) setLoading(false);
    })();

    return () => { alive = false; };
  },[r]);

  const filtered = useMemo(() => rows.filter(x => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || [x.tracking_number,x.origin,x.destination,x.current_location]
      .some(v => String(v||'').toLowerCase().includes(q));
    const matchesStatus = status === 'all' || x.status === status;
    return matchesQuery && matchesStatus;
  }),[rows,query,status]);

  const count = (s:string) => rows.filter(x=>x.status===s).length;
  const revenue = rows.reduce((n,x)=>n+Number(x.total_cost||0),0);

  if(loading) return <main className="grid min-h-[70vh] place-items-center text-slate-500">Loading Atlas Tracking Control Center...</main>;

  if(error) return (
    <main className="grid min-h-[calc(100vh-70px)] place-items-center px-5">
      <div className="glass w-full max-w-2xl rounded-3xl p-8">
        <StatusPulse label="Atlas Tracking"/>
        <h1 className="mt-5 text-2xl font-black">Admin setup needs one step</h1>
        <p className="mt-3 text-sm leading-7 text-slate-400">{error}</p>
        <p className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          Open the project ZIP and run <b>supabase/admin_setup.sql</b> in your Supabase SQL Editor.
        </p>
      </div>
    </main>
  );

  if(!ok) return <main className="grid min-h-[calc(100vh-70px)] place-items-center px-5"><div className="glass rounded-3xl p-10 text-center"><h1 className="text-2xl font-black">Admin access required</h1><p className="mt-2 text-slate-400">This account is not an Atlas Tracking administrator.</p></div></main>;

  return <main className="mx-auto max-w-7xl px-5 py-10">
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div><StatusPulse label="Atlas Tracking control center"/><p className="mt-5 text-cyanx font-bold tracking-[.2em] text-xs">OPERATIONS</p><h1 className="mt-2 text-4xl font-black sm:text-5xl">Admin Dashboard</h1><p className="mt-3 text-slate-400">Manage shipments, locations, delivery status and tracking visibility.</p></div>
      <Link href="/dashboard/shipments/new" className="rounded-xl bg-cyanx px-5 py-3 text-center font-bold text-[#03101b]">+ Create Shipment</Link>
    </div>

    <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ['Total shipments',rows.length],
        ['In transit',count('in_transit')],
        ['Delivered',count('delivered')],
        ['Shipment value',`$${revenue.toFixed(2)}`]
      ].map(([a,b],i)=><motion.div key={a as string} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*.06}} className="glass rounded-2xl p-5 interactive-surface"><p className="text-sm text-slate-500">{a}</p><p className="mt-2 text-3xl font-black">{b}</p></motion.div>)}
    </div>

    <div className="glass mt-8 rounded-3xl p-5">
      <div className="flex flex-col gap-3 lg:flex-row">
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tracking number, origin, destination or location" className="flex-1 rounded-xl border border-white/10 bg-white/5 p-3 outline-none focus:border-cyanx/50"/>
        <select value={status} onChange={e=>setStatus(e.target.value)} className="rounded-xl border border-white/10 bg-[#0b1828] p-3">
          {statuses.map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}
        </select>
      </div>
    </div>

    <section className="mt-7 space-y-3">
      {filtered.map((x,i)=><motion.div key={x.id} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:Math.min(i*.035,.35)}}><Link href={`/admin/shipments/${x.id}`} className="glass block rounded-2xl p-5 interactive-surface hover:border-cyanx/30">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div><b className="text-lg">{x.tracking_number}</b><p className="mt-1 text-sm text-slate-500">{x.origin} → {x.destination}</p><p className="mt-2 text-xs text-slate-500">Current location: <span className="text-slate-300">{x.current_location||'Not updated'}</span></p></div>
          <div className="flex items-center gap-4"><span className="text-sm text-cyanx capitalize">{String(x.status||'pending').replaceAll('_',' ')}</span><span className="text-sm font-semibold">${Number(x.total_cost||0).toFixed(2)}</span><span className="text-slate-500">→</span></div>
        </div>
      </Link></motion.div>)}
      {!filtered.length && <div className="py-16 text-center text-slate-500">No shipments match your filters.</div>}
    </section>
  </main>
}
