"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
type Bot={id:string;name:string;is_active:boolean};
type Org={id:string;name:string;slug:string;chatbots:Bot[]};
type Member={role:string;organizations:Org};
type Data={email:string;memberships:Member[]};
const Icon=({name}:{name:"grid"|"bot"|"book"|"settings"|"arrow"|"logout"|"menu"|"check"})=>{
 const paths={grid:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,bot:<><rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 3v4M9 13h.01M15 13h.01M9 17h6"/></>,book:<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20"/></>,settings:<><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,arrow:<path d="M5 12h14m-6-6 6 6-6 6"/>,logout:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></>,menu:<path d="M4 7h16M4 12h16M4 17h16"/>,check:<path d="m5 12 4 4L19 6"/>};
 return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
};
export default function Dashboard(){
 const router=useRouter();const[data,setData]=useState<Data|null>(null);const[error,setError]=useState("");const[loading,setLoading]=useState(true);const[menuOpen,setMenuOpen]=useState(false);
 useEffect(()=>{let live=true;fetch("/api/auth/me",{cache:"no-store"}).then(async r=>{if(r.status===401){router.replace("/login");return}const v=await r.json();if(!r.ok)throw new Error(v.error||"Unable to load workspace");if(live)setData(v)}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[router]);
 async function logout(){await fetch("/api/auth/logout",{method:"POST"});router.replace("/login");router.refresh()}
 const org=data?.memberships?.[0]?.organizations;const role=data?.memberships?.[0]?.role;const bots=org?.chatbots||[];const active=bots.filter(b=>b.is_active).length;
 return <div className="sp-dashboard">
  <aside className={`sp-sidebar ${menuOpen?"sp-sidebar-open":""}`}>
   <Link className="sp-logo" href="/"><span className="sp-logo-symbol"><img src="/supportpilot-logo.svg" alt="" /></span><span>SupportPilot <b>AI</b><small>BUSINESS CONSOLE</small></span></Link>
   <div className="sp-nav-caption">WORKSPACE</div>
   <Link href="/dashboard" className="sp-nav-item selected" onClick={()=>setMenuOpen(false)}><Icon name="grid"/> Overview</Link>
   <Link href="/dashboard/assistants" className="sp-nav-item" onClick={()=>setMenuOpen(false)}><Icon name="bot"/> AI Assistants</Link>
   <Link href="/dashboard/knowledge" className="sp-nav-item" onClick={()=>setMenuOpen(false)}><Icon name="book"/> Knowledge Base</Link><Link href="/dashboard/inbox" className="sp-nav-item" onClick={()=>setMenuOpen(false)}><Icon name="inbox"/> Customer Inbox</Link>
   <div className="sp-sidebar-bottom"><div className="sp-account-avatar">{(org?.name||"B").charAt(0).toUpperCase()}</div><div className="sp-account-text"><strong>{org?.name||"Workspace"}</strong><small>{role||"Business account"}</small></div><button className="sp-icon-btn" title="Sign out" aria-label="Sign out" onClick={logout}><Icon name="logout"/></button></div>
  </aside>
  <div className="sp-main">
   <header className="sp-top"><button className="sp-mobile-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Icon name="menu"/></button><span className="sp-breadcrumb">Workspace <span>/</span> <strong>Overview</strong></span><div className="sp-top-right"><span className="sp-top-dot"/> {data?.email||"Business console"}</div></header>
   <main className="sp-content">
    <div className="sp-heading"><div><p className="sp-overline">YOUR WORKSPACE</p><h1>Dashboard overview</h1><p>Manage your AI support experience from one place.</p></div><Link href="/" className="sp-outline-btn">View live demo <Icon name="arrow"/></Link></div>
    {loading?<div className="sp-panel sp-loading">Loading your workspace…</div>:error?<div role="alert" className="sp-panel">{error}</div>:!org?<div className="sp-panel">No organization membership found for this account. Contact support.</div>:<>
     <div className="sp-welcome"><div><span className="sp-welcome-tag"><span/> WORKSPACE READY</span><h2>Welcome to {org.name} <span>✦</span></h2><p>Your business workspace is set up. Configure your knowledge base to get your assistant ready for customers.</p></div><div className="sp-welcome-art" aria-hidden="true"><span className="sp-orbit sp-orbit-1"/><span className="sp-orbit sp-orbit-2"/><span className="sp-orbit-center">✦</span></div></div>
     <div className="sp-metrics">
      <div className="sp-metric"><div className="sp-metric-top"><span>AI Assistants</span><i className="sp-metric-icon violet"><Icon name="bot"/></i></div><strong>{bots.length}</strong><small>Created for your business</small></div>
      <div className="sp-metric"><div className="sp-metric-top"><span>Active Assistants</span><i className="sp-metric-icon green"><Icon name="check"/></i></div><strong>{active}</strong><small>{active===0?"No assistants active yet":"Currently enabled"}</small></div>
      <div className="sp-metric"><div className="sp-metric-top"><span>Workspace Role</span><i className="sp-metric-icon blue"><Icon name="grid"/></i></div><strong className="sp-metric-word">{role||"Member"}</strong><small>Organization membership</small></div>
     </div>
     <div className="sp-columns">
      <section className="sp-panel"><div className="sp-panel-head"><div><h3>Your AI assistants</h3><p>Assistants belonging to {org.name}</p></div><span className="sp-count">{bots.length} total</span></div>
      {bots.length===0?<p className="sp-empty">No assistants have been created.</p>:bots.map(b=><div className="sp-assistant" key={b.id}><span className="sp-assistant-icon"><Icon name="bot"/></span><div className="sp-assistant-name"><strong>{b.name}</strong><small>Customer support assistant</small></div><span className={`sp-state ${b.is_active?"enabled":""}`}><span/>{b.is_active?"Active":"Inactive"}</span></div>)}
      <div className="sp-panel-foot">Assistant configuration and activation are coming next.</div></section>
      <section className="sp-panel"><div className="sp-panel-head"><div><h3>Getting started</h3><p>Prepare your business assistant</p></div></div>
      <div className="sp-step"><span className="sp-step-number done"><Icon name="check"/></span><div><strong>Create your business account</strong><small>Organization and owner account verified</small></div></div>
      <div className="sp-step"><span className="sp-step-number done"><Icon name="check"/></span><div><strong>Set up your AI assistant</strong><small>Default assistant created</small></div></div>
      <div className="sp-step"><span className="sp-step-number">3</span><div><strong>Add business knowledge</strong><small>Upload a .txt file, enter FAQs, or add business details</small></div></div>
      <div className="sp-step"><span className="sp-step-number">4</span><div><strong>Activate your chatbot</strong><small>Available after setup is implemented</small></div></div>
      </section>
     </div>
     <p className="sp-footnote">SupportPilot AI · Business workspace · The public demo chatbot uses separate sample knowledge.</p>
    </>}
   </main>
  </div>
 </div>;
}
