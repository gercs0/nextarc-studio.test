
import { useEffect, useState } from 'react';
import Header from '../components/Header';

const LOGO_URL = process.env.NEXT_PUBLIC_LOGO_URL || '';
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'NextArc Studio';
const ROOM_URL = process.env.NEXT_PUBLIC_DISCORD_ROOM_URL || '';
const FEE_PERCENT = Number(process.env.NEXT_PUBLIC_FEE_PERCENT || 8);

export default function Home() {
  const [active, setActive] = useState('home');
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ followers: 3, athletes: 0, projects: 0, completed: 0 });
  const [form, setForm] = useState({ name:'', sport:'', service:'', email:'', budget:'', deadline:'', instagram:'', details:'', imageData:'' });
  const [posting, setPosting] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    try {
      const j = JSON.parse(localStorage.getItem('na_jobs')||'[]');
      setJobs(j);
      const athletes = new Set(j.map(x=> (x.name||'').trim().toLowerCase())).size;
      const completed = j.filter(x=>x.status==='completed').length;
      setStats(prev => ({...prev, projects: j.length, athletes, completed }));
    } catch {}
  }, []);

  useEffect(() => { localStorage.setItem('na_jobs', JSON.stringify(jobs)); }, [jobs]);

  const onFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm(prev=>({...prev, imageData: reader.result}));
    reader.readAsDataURL(file);
  };

  const submit = async () => {
    if (posting) return;
    setPosting(true);
    try {
      const res = await fetch('/api/submit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ form }) });
      const data = await res.json();
      if(!res.ok){ alert('Submit failed: '+(data?.error||'unknown')); }
      else {
        const newJob = { ...data.job, status:'open', offers:[] };
        const next = [...jobs, newJob];
        setJobs(next);
        const athletes = new Set(next.map(x=> (x.name||'').trim().toLowerCase())).size;
        const completed = next.filter(x=>x.status==='completed').length;
        setStats(prev=>({ ...prev, projects: next.length, athletes, completed }));
        setOk(true); setTimeout(()=>setOk(false),3000);
        setForm({ name:'', sport:'', service:'', email:'', budget:'', deadline:'', instagram:'', details:'', imageData:'' });
        setActive('browse');
      }
    } catch(e){ alert('Submit error: '+e.message); } finally { setPosting(false); }
  };

  const makeOffer = (id) => {
    const who = prompt('Your name (creator):');
    const amount = prompt('Your price (USD):');
    const message = prompt('Short pitch:');
    if(!who || !amount) return;
    setJobs(prev => prev.map(j => j.id===id ? {...j, offers:[...(j.offers||[]), {id:Date.now(), who, amount: Number(amount), message}], status:'open'} : j));
  };

  const acceptOffer = (jobId, offerId) => {
    if(!confirm('Accept this offer and proceed to payment?')) return;
    setJobs(prev => prev.map(j => j.id===jobId ? {...j, acceptedOffer: offerId, status:'in-progress'} : j));
  };

  const payOffer = async (jobId) => {
    const job = jobs.find(j=>j.id===jobId);
    const offer = job?.offers?.find(o=>o.id===job.acceptedOffer);
    if(!offer){ alert('No accepted offer'); return; }
    try {
      const res = await fetch('/api/create-checkout-session', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          amount: Number(offer.amount),
          feePercent: FEE_PERCENT,
          description: `${job.service} for ${job.name} by ${offer.who}`
        })
      });
      const data = await res.json();
      if(!res.ok){ alert('Stripe error: '+(data?.error||'unknown')); return; }
      window.location.href = data.url;
    } catch(e){ alert('Stripe error: '+e.message); }
  };

  const completeJob = (jobId) => {
    if (!confirm('Mark as completed?')) return;
    const next = jobs.map(j => j.id===jobId ? {...j, status:'completed'} : j);
    setJobs(next);
    const completed = next.filter(x=>x.status==='completed').length;
    const athletes = new Set(next.map(x=> (x.name||'').trim().toLowerCase())).size;
    setStats(prev=>({ ...prev, completed, projects: next.length, athletes }));
  };

  return (
    <div>
      <Header siteName={SITE_NAME} logoUrl={LOGO_URL} roomUrl={ROOM_URL} />
      <main className="max-w-6xl mx-auto px-4 py-10">
        {active==='home' && (
          <section>
            <div className="text-center mb-10">
              <h2 className="text-4xl sm:text-6xl font-extrabold mb-4">Get Your Content <span className="text-slate-400">Made By Pros</span></h2>
              <p className="text-slate-400">Post what you need, get offers, pick the best one. Simple.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <div className="stat"><span className="text-3xl font-bold">{stats.followers}</span><span className="text-slate-400">Followers</span></div>
              <div className="stat"><span className="text-3xl font-bold">{stats.athletes}</span><span className="text-slate-400">Athletes</span></div>
              <div className="stat"><span className="text-3xl font-bold">{stats.projects}</span><span className="text-slate-400">Projects</span></div>
              <div className="stat"><span className="text-3xl font-bold">{stats.completed}</span><span className="text-slate-400">Completed</span></div>
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={()=>setActive('post')} className="btn btn-primary">Post a Project</button>
              <button onClick={()=>setActive('browse')} className="btn btn-ghost">Browse Jobs</button>
            </div>
          </section>
        )}

        {active==='post' && (
          <section className="card p-6">
            <h3 className="text-2xl font-bold mb-2">Tell us what you need</h3>
            <p className="text-slate-400 mb-4">Add references for faster, better offers.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input className="card p-3" placeholder="Your name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
              <input className="card p-3" placeholder="Instagram (optional)" value={form.instagram} onChange={e=>setForm({...form, instagram:e.target.value})}/>
              <input className="card p-3" placeholder="Your sport" value={form.sport} onChange={e=>setForm({...form, sport:e.target.value})}/>
              <select className="card p-3" value={form.service} onChange={e=>setForm({...form, service:e.target.value})}>
                <option value="">Service needed</option>
                {['Video Editing', 'Highlight Reel', 'Graphic Design', 'Social Posts', 'Photography', 'Branding', 'Website', 'Other'].map(s=>(<option key={s} value={s}>{s}</option>))}
              </select>
              <input className="card p-3" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
              <input className="card p-3" placeholder="Budget (e.g. $50-200)" value={form.budget} onChange={e=>setForm({...form, budget:e.target.value})}/>
              <input type="date" className="card p-3" value={form.deadline} onChange={e=>setForm({...form, deadline:e.target.value})}/>
              <input type="file" className="card p-3" accept="image/*" onChange={e=>onFile(e.target.files?.[0])}/>
            </div>
            <textarea className="card p-3 mt-4" rows={4} placeholder="Project details, style, references" value={form.details} onChange={e=>setForm({...form, details:e.target.value})}/>
            <button onClick={submit} className="btn btn-primary w-full mt-4" disabled={posting}>{posting?'Posting...':'Post it'}</button>
            {ok && <p className="text-emerald-400 mt-3">Posted! Creators notified on Discord.</p>}
          </section>
        )}

        {active==='browse' && (
          <section>
            <h3 className="text-2xl font-bold mb-4">Open projects</h3>
            {jobs.filter(j=>j.status==='open' || j.status==='in-progress').length===0 && <div className="card p-8 text-center text-slate-400">Nothing yet. Be the first to post.</div>}
            <div className="space-y-4">
              {jobs.filter(j=>j.status==='open' || j.status==='in-progress').map(j=>(
                <div key={j.id} className="card p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-xl">{j.service}</p>
                      <p className="text-slate-400 text-sm">{j.name} • {j.sport}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs border border-slate-700 bg-slate-800/50 text-slate-300">
                      {j.status==='in-progress' ? 'IN PROGRESS' : 'OPEN'}
                    </span>
                  </div>
                  <p className="mt-3">{j.details}</p>
                  <div className="mt-3 text-slate-400 text-sm">Budget: {j.budget} • Deadline: {j.deadline}</div>
                  {j.imageUrl && <img src={j.imageUrl} alt="ref" className="mt-3 rounded-lg max-h-64 object-contain" />}

                  <div className="mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-slate-400 text-sm">{(j.offers||[]).length} offers</span>
                      {j.status!=='in-progress' && <button className="btn btn-primary" onClick={()=>makeOffer(j.id)}>Make offer</button>}
                    </div>
                    {(j.offers||[]).map(o=>(
                      <div key={o.id} className={"p-3 rounded-lg mb-2 " + (j.acceptedOffer===o.id ? "border-2 border-emerald-700 bg-emerald-900/20" : "bg-slate-900/50 border border-slate-800")}>
                        <div className="flex justify-between">
                          <div>
                            <p className="font-semibold">{o.who}</p>
                            <p className="text-slate-400 text-sm">{o.message}</p>
                          </div>
                          <p className="font-bold">${o.amount}</p>
                        </div>
                        <div className="mt-2 flex gap-2">
                          {j.status==='open' && j.acceptedOffer!==o.id && (
                            <button className="btn btn-ghost text-xs" onClick={()=>acceptOffer(j.id, o.id)}>Accept</button>
                          )}
                          {j.acceptedOffer===o.id && j.status==='in-progress' && (
                            <>
                              <button className="btn btn-primary text-xs" onClick={()=>payOffer(j.id)}>Pay now ({FEE_PERCENT}% fee)</button>
                              <button className="btn btn-ghost text-xs" onClick={()=>completeJob(j.id)}>Mark completed</button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-400">© {new Date().getFullYear()} {SITE_NAME}</div>
      </footer>
    </div>
  );
}
