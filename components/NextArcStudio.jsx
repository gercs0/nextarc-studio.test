
import React, { useEffect, useMemo, useState } from "react";
import {
  Send, DollarSign, Users, Briefcase, CheckCircle, Clock, MessageSquare,
  Award, TrendingUp
} from "lucide-react";
import DiscordIcon from "./DiscordIcon";

const CLOUD_NAME   = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET= process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const DISCORD_INVITE = process.env.NEXT_PUBLIC_DISCORD_INVITE || "https://discord.com/";
const LOGO_URL = process.env.NEXT_PUBLIC_LOGO_URL || "https://i.imgur.com/5LqY8xH.png";

const LS_KEY = "nextarc_jobs_v2";

function loadJobs() {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function saveJobs(j) { if (typeof window !== "undefined") localStorage.setItem(LS_KEY, JSON.stringify(j)); }

async function uploadToCloudinary(file) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) throw new Error("Cloudinary env missing");
  const form = new FormData();
  const cleanName = file.name.replace(/[\\/]+/g, "_").replace(/[^\w.\-]+/g, "_");
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);
  form.append("folder", "nextarc");
  form.append("public_id", `${Date.now()}_${cleanName}`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || "Upload failed");
  return json.secure_url;
}

async function submitToAPI(job) {
  const res = await fetch("/api/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job)
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Submit failed: ${res.status} ${t}`);
  }
}

export default function NextArcStudio(){
  const [jobs, setJobs] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [showSuccess, setShowSuccess] = useState(false);
  const [form, setForm] = useState({
    athleteName:"", instagramHandle:"", sport:"", serviceType:"",
    email:"", budget:"", deadline:"", description:"", files: []
  });
  useEffect(()=>{ setJobs(loadJobs()); }, []);

  const stats = useMemo(()=>{
    const total = jobs.length;
    const completed = jobs.filter(j=>j.status==="completed").length;
    const athletes = new Set(jobs.map(j=>j.athleteName?.trim().toLowerCase()).filter(Boolean)).size;
    return { totalJobs: total, completedDeals: completed, athletesHelped: athletes, followers: 3 };
  }, [jobs]);

  async function handleSubmit(e){
    e.preventDefault();
    try{
      // upload images (optional)
      let images = [];
      for(const f of form.files){
        const url = await uploadToCloudinary(f);
        images.push(url);
      }
      const job = {
        id: Date.now(),
        ...form,
        images,
        status: "open",
        createdAt: new Date().toISOString(),
        offers: []
      };
      await submitToAPI(job);
      const updated = [...jobs, job];
      setJobs(updated); saveJobs(updated);
      setShowSuccess(true);
      setTimeout(()=>setShowSuccess(false), 2500);
      setForm({athleteName:"", instagramHandle:"", sport:"", serviceType:"", email:"", budget:"", deadline:"", description:"", files: []});
      setActiveTab("browse");
    }catch(err){
      alert(err.message);
      console.error(err);
    }
  }

  function makeOffer(jobId){
    const name = prompt("Your name");
    const amount = prompt("Your price ($)");
    const msg = prompt("Quick pitch");
    if (!name || !amount || !msg) return;
    const updated = jobs.map(j => j.id===jobId
      ? {...j, offers:[...(j.offers||[]), {id: Date.now(), creatorName:name, amount, message:msg, timestamp:new Date().toISOString()}]}
      : j
    );
    setJobs(updated); saveJobs(updated);
  }

  function acceptOffer(jobId, offerId){
    if (!confirm("Accept this offer?")) return;
    const updated = jobs.map(j => j.id===jobId ? {...j, status:"in-progress", acceptedOffer: offerId} : j);
    setJobs(updated); saveJobs(updated);
  }

  function completeJob(jobId){
    if (!confirm("Mark as completed?")) return;
    const updated = jobs.map(j => j.id===jobId ? {...j, status:"completed"} : j);
    setJobs(updated); saveJobs(updated);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <header className="bg-slate-950/80 backdrop-blur-lg border-b border-slate-800/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="NextArc" className="w-10 h-10 sm:w-12 sm:h-12 object-contain" />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">NextArc Studio</h1>
                <p className="text-xs sm:text-sm text-slate-400 hidden sm:block">demand-first • buyers free</p>
              </div>
            </div>
            <a href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer"
              className="btn btn-ghost">
              <DiscordIcon className="w-5 h-5" />
              <span>Join Room</span>
            </a>
          </div>
        </div>
      </header>

      {activeTab==="home" && (
        <div className="relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 py-12 sm:py-20 text-center">
            <div className="mb-6 sm:mb-8">
              <span className="bg-slate-800/50 text-slate-300 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold border border-slate-700/50">
                For athletes who want to level up 🚀
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-4 sm:mb-6 leading-tight">
              Get Your Content<br />
              <span className="bg-gradient-to-r from-slate-300 to-slate-500 bg-clip-text text-transparent">Made By Pros</span>
            </h1>
            <p className="text-base sm:text-xl text-slate-400 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
              Post what you need, add references, get offers, pick the best one. Simple.
            </p>
            <div className="flex gap-3 sm:gap-4 justify-center flex-wrap px-4">
              <button onClick={()=>setActiveTab("post")} className="btn btn-primary text-base sm:text-lg">Post a Project</button>
              <button onClick={()=>setActiveTab("browse")} className="btn btn-ghost text-base sm:text-lg">Browse Jobs</button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 pb-8 sm:pb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {[
                { icon: Instagram, value: stats.followers, label: "Followers" },
                { icon: Award, value: stats.athletesHelped, label: "Athletes" },
                { icon: Briefcase, value: stats.totalJobs, label: "Projects" },
                { icon: TrendingUp, value: stats.completedDeals, label: "Completed" }
              ].map((stat, i) => (
                <div key={i} className="card p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
                    <stat.icon className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400" />
                    <div className="text-center sm:text-left">
                      <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
                      <p className="text-xs sm:text-sm text-slate-500">{stat.label}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6">
        {showSuccess && (
          <div className="mb-4 sm:mb-6 bg-emerald-950/50 border border-emerald-800/50 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="font-semibold text-emerald-300 text-sm sm:text-base">Posted!</p>
              <p className="text-xs sm:text-sm text-emerald-400">Creators notified in Discord 🔥</p>
            </div>
          </div>
        )}

        {activeTab !== "home" && (
          <div className="bg-slate-950/80 backdrop-blur-lg rounded-xl border border-slate-800/50 shadow-2xl mb-6">
            <div className="flex border-b border-slate-800/50 overflow-x-auto">
              {[{key:"home",label:"🏠"},{key:"post",label:"Post"},{key:"browse",label:"Browse"},{key:"my",label:"My Stuff"}].map(tab => (
                <button key={tab.key} onClick={()=>setActiveTab(tab.key)}
                  className={"flex-1 px-4 py-3 sm:px-6 sm:py-4 font-semibold whitespace-nowrap text-sm sm:text-base " + 
                    (activeTab===tab.key ? "text-slate-200 border-b-2 border-slate-400" : "text-slate-500 hover:text-slate-300")}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-6">
              {activeTab==="post" && (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Your name</label>
                      <input value={form.athleteName} onChange={e=>setForm({...form, athleteName:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white placeholder-slate-500 text-sm sm:text-base" placeholder="Your name" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Instagram (optional)</label>
                      <input value={form.instagramHandle} onChange={e=>setForm({...form, instagramHandle:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white placeholder-slate-500 text-sm sm:text-base" placeholder="@yourhandle" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Your sport</label>
                      <select value={form.sport} onChange={e=>setForm({...form, sport:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white text-sm sm:text-base">
                        <option value="">Pick one</option>
                        {["Football","Basketball","Soccer","Volleyball","Tennis","Swimming","MMA","Other"].map(s=>(
                          <option key={s} value={s} className="bg-slate-900">{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">What you need</label>
                      <select value={form.serviceType} onChange={e=>setForm({...form, serviceType:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white text-sm sm:text-base">
                        <option value="">Select</option>
                        {["Highlight Edit","Video Editing","Graphic Design","Social Media Posts","Photography","Logo/Branding","Website","Other"].map(s=>(
                          <option key={s} value={s} className="bg-slate-900">{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Email</label>
                      <input type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white placeholder-slate-500 text-sm sm:text-base" placeholder="your@email.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Budget</label>
                      <input value={form.budget} onChange={e=>setForm({...form, budget:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white placeholder-slate-500 text-sm sm:text-base" placeholder="$50-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">When you need it</label>
                      <input type="date" value={form.deadline} onChange={e=>setForm({...form, deadline:e.target.value})}
                        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white text-sm sm:text-base" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Tell us more</label>
                    <textarea rows={4} value={form.description} onChange={e=>setForm({...form, description:e.target.value})}
                      className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900/50 border border-slate-800 rounded-lg text-white placeholder-slate-500 text-sm sm:text-base" placeholder="Style / references / examples" />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Add reference images (optional)</label>
                    <input type="file" multiple accept="image/*" onChange={e=>setForm({...form, files:[...e.target.files]})}
                      className="text-slate-300" />
                  </div>

                  <button className="w-full btn btn-primary text-sm sm:text-base" type="submit">
                    <Send className="w-4 h-4" /> Post it
                  </button>
                </form>
              )}

              {activeTab==="browse" && (
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Open projects</h2>
                  <div className="space-y-4">
                    {jobs.filter(j=>j.status==="open").length===0 ? (
                      <div className="text-center py-12 card">
                        <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400">Nothing posted yet</p>
                      </div>
                    ) : (
                      jobs.filter(j=>j.status==="open").map(job=>(
                        <div key={job.id} className="card p-4 sm:p-6 hover:bg-slate-900/50 transition-all">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="text-lg sm:text-xl font-bold text-white">{job.serviceType}</h3>
                              <p className="text-xs sm:text-sm text-slate-400">{job.athleteName} • {job.sport}</p>
                            </div>
                            <span className="bg-emerald-950/50 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-800">OPEN</span>
                          </div>
                          <p className="text-slate-300 mb-3">{job.description}</p>
                          {job.images?.length>0 && (
                            <div className="flex gap-2 overflow-x-auto pb-2">
                              {job.images.map((u,idx)=>(<img key={idx} src={u} className="h-24 rounded border border-slate-800" />))}
                            </div>
                          )}
                          <div className="grid grid-cols-2 gap-3 mb-3">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                              <DollarSign className="w-4 h-4 text-slate-500" /><span className="text-slate-400">{job.budget}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                              <Clock className="w-4 h-4 text-slate-500" /><span className="text-slate-400">{new Date(job.deadline).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                            <span className="text-xs sm:text-sm text-slate-500">{job.offers?.length || 0} offers</span>
                            <button onClick={()=>makeOffer(job.id)} className="btn btn-primary text-xs sm:text-sm">Make offer</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab==="my" && (
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Your projects</h2>
                  <div className="space-y-4">
                    {jobs.length===0 ? (
                      <div className="text-center py-12 card">
                        <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400">Nothing yet</p>
                      </div>
                    ) : (
                      jobs.map(job=>(
                        <div key={job.id} className="card p-4 sm:p-6">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="text-lg sm:text-xl font-bold text-white">{job.serviceType}</h3>
                              <p className="text-xs sm:text-sm text-slate-400">{job.athleteName}</p>
                            </div>
                            <span className={"text-xs font-semibold px-3 py-1 rounded-full border " + 
                              (job.status==="open" ? "bg-emerald-950/50 text-emerald-400 border-emerald-800" :
                              job.status==="in-progress" ? "bg-blue-950/50 text-blue-400 border-blue-800" :
                              "bg-slate-800 text-slate-400 border-slate-700")}>{job.status.toUpperCase()}</span>
                          </div>
                          <p className="text-slate-300 mb-3">{job.description}</p>
                          {job.offers?.length>0 && (
                            <div className="mt-3 pt-3 border-t border-slate-800">
                              <h4 className="font-semibold text-white mb-3">Offers ({job.offers.length})</h4>
                              {job.offers.map(offer => (
                                <div key={offer.id} className={"p-4 rounded-lg mb-3 " + (job.acceptedOffer===offer.id ? "bg-emerald-950/30 border-2 border-emerald-800" : "bg-slate-900/50")}>
                                  <div className="flex justify-between mb-2">
                                    <p className="font-semibold text-white">{offer.creatorName}</p>
                                    <p className="text-lg font-bold text-slate-300">${offer.amount}</p>
                                  </div>
                                  <p className="text-slate-400 text-sm mb-3">{offer.message}</p>
                                  {job.status==="open" && !job.acceptedOffer && (
                                    <button className="btn btn-primary text-xs" onClick={()=>acceptOffer(job.id, offer.id)}>Accept this</button>
                                  )}
                                  {job.acceptedOffer===offer.id && job.status==="in-progress" && (
                                    <div className="flex gap-2 items-center">
                                      <span className="text-emerald-400 text-xs font-semibold">✓ Accepted</span>
                                      <button className="btn btn-ghost text-xs" onClick={()=>completeJob(job.id)}>Mark done</button>
                                    </div>
                                  )}
                                  {job.acceptedOffer===offer.id && job.status==="completed" && (
                                    <span className="text-emerald-400 text-xs font-semibold">✓ Completed</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <footer className="bg-slate-950/80 backdrop-blur border-t border-slate-800/50 mt-8 sm:mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 text-center">
          <p className="text-white font-semibold mb-1">NextArc Studio</p>
          <p className="text-slate-500 text-sm">where athletes and creators connect</p>
        </div>
      </footer>
    </div>
  );
}
