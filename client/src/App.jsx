import { useEffect, useState } from "react";
import api from "../../members/Member-02/frontend/api.js";
import AuthDialog from "../../members/Member-04/frontend/AuthDialog.jsx";
import CommunitySection from "../../members/Member-05/frontend/CommunitySection.jsx";
import FeedSection from "../../members/Member-06/frontend/FeedSection.jsx";
import CommunitySection from "../../members/Member-05/frontend/CommunitySection.jsx";
import { ArrowRight, ArrowUpRight, Bell, Bookmark, CalendarDays, Check, Compass, Globe2, Heart, Menu, MessageCircle, Search, ShieldCheck, Sparkles, Users, X, Zap } from "lucide-react";

const communities = [
  { name: "Creative Minds Collective", category: "Arts & creativity", members: "2.4k", initials: "CM", tone: "violet", description: "A home for makers, designers and curious minds." },
  { name: "Tech for Good Africa", category: "Technology", members: "1.8k", initials: "TG", tone: "mint", description: "Building technology that makes a difference." },
  { name: "Green Neighbourhoods", category: "Environment", members: "960", initials: "GN", tone: "peach", description: "Small local actions. A healthier planet." }
];
const opportunities = [
  { type: "VOLUNTEERING", title: "Community Outreach Coordinator", org: "Umoja Initiative", detail: "Flexible · Nairobi", tone: "mint" },
  { type: "INTERNSHIP", title: "Junior Product Design Intern", org: "Northstar Labs", detail: "Hybrid · 3 months", tone: "violet" }
];
const events = [
  { day: "14", month: "DEC", title: "Community Builders Meetup", place: "Nairobi · The Foundry", type: "Networking" },
  { day: "18", month: "DEC", title: "Designing for Real Impact", place: "Online · Live session", type: "Workshop" }
];

function Brand() {
  return <a className="brand" href="#top" aria-label="MosaicLink home"><span className="brand-mark"><i/><i/><i/><b/></span><span>Mosaic<span>Link</span></span></a>;
}
function Header({ user, onAuth, onLogout }) {
  const [open, setOpen] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    api.get("/health").then(() => setApiReady(true)).catch(() => setApiReady(false));
  }, []);
  return <header className="header" id="top"><div className="header-inner"><Brand/>
    <nav className={open ? "nav nav-open" : "nav"}>{[["Discover","#discover"],["Communities","#communities"],["Feed","#feed"],["Opportunities","#opportunities"],["Events","#events"]].map(([label,href])=><a key={label} href={href} onClick={()=>setOpen(false)}>{label}</a>)}{!user && <><button onClick={()=>{onAuth("login");setOpen(false);}}>Log in</button><button onClick={()=>{onAuth("register");setOpen(false);}}>Get started</button></>}</nav>
    <div className="header-actions"><span className={apiReady ? "api-status online" : "api-status"} title={apiReady ? "API connected" : "API not connected"}><i/>{apiReady ? "API connected" : "Preview mode"}</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/><i/></button>{user ? <><span className="signed-in">Hi, {user.name.split(" ")[0]}</span><button className="button button-dark" onClick={onLogout}>Sign out</button></> : <><button className="button button-quiet" onClick={() => onAuth("login")}>Log in</button><button className="button button-dark" onClick={() => onAuth("register")}>Get started <ArrowUpRight size={15}/></button></>}</div>
    <button className="mobile-menu" aria-label="Toggle menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
function Hero() {
  return <section className="hero" id="discover"><div className="hero-copy">
    <span className="eyebrow"><i/> A little closer, a lot more connected</span>
    <h1>Find your people.<br/><em>Build something</em><br/>together.</h1>
    <p className="hero-description">The place where communities come alive. Discover people who get you, ideas that move you, and opportunities that help you grow.</p>
    <div className="hero-actions"><a className="button button-primary" href="#communities">Explore communities <ArrowRight size={17}/></a><a className="text-link" href="#how">See how it works <ArrowUpRight size={16}/></a></div>
    <div className="social-proof"><div className="avatars"><span>JM</span><span>AK</span><span>LW</span><span>+</span></div><div><strong>Good things start with people.</strong><small>Find a community that feels like yours.</small></div></div>
  </div><div className="hero-art" aria-label="Abstract illustration of connected communities">
    <div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit-core"><span className="art-mark"><i/><i/><i/></span><strong>Better, together.</strong><small>One connection at a time</small></div>
    <div className="float-card float-one"><span className="float-icon violet"><Users size={17}/></span><div><strong>Find your circle</strong><small>Communities that click</small></div></div>
    <div className="float-card float-two"><span className="float-icon mint"><Sparkles size={17}/></span><div><strong>Grow your world</strong><small>Ideas become action</small></div></div>
    <div className="float-card float-three"><span className="float-icon peach"><CalendarDays size={17}/></span><div><strong>Make it happen</strong><small>Meet, share, create</small></div></div>
    <span className="person person-a">A</span><span className="person person-b">M</span><span className="person person-c">J</span>
  </div></section>;
}
function Trust() {
  return <div className="trust" id="how"><span><Globe2/> One space, many communities</span><span><ShieldCheck/> Built around belonging</span><span><Zap/> Connections with purpose</span></div>;
}
function Heading({kicker,title,description,link}) {
  return <div className="section-heading"><div><span className="kicker">{kicker}</span><h2>{title}</h2><p>{description}</p></div>{link&&<a className="section-link" href={link[1]}>{link[0]} <ArrowUpRight size={16}/></a>}</div>;
}
function OpportunitySection() {
  const [saved,setSaved] = useState([]);
  return <section className="opportunities" id="opportunities"><div className="opportunity-layout"><div><span className="kicker">ROOM TO GROW</span><h2>Good things happen when doors open.</h2><p>Find opportunities shared by people and organizations in your corner of the world.</p><a className="button button-outline" href="#join">Browse opportunities <ArrowRight size={16}/></a></div><div className="opportunity-list">{opportunities.map(o=><article className="opportunity-card" key={o.title}><span className={"opportunity-icon "+o.tone}><Sparkles/></span><div><small>{o.type}</small><h3>{o.title}</h3><p>{o.org} · {o.detail}</p></div><button aria-label="Save opportunity" className={saved.includes(o.title)?"save saved":"save"} onClick={()=>setSaved(v=>v.includes(o.title)?v.filter(x=>x!==o.title):[...v,o.title])}><Bookmark fill={saved.includes(o.title)?"currentColor":"none"}/></button></article>)}</div></div></section>;
}
function EventSection() {
  return <section className="section events" id="events"><Heading kicker="GET OUT THERE" title="Make room for moments." description="Meet up, learn something new, or turn a shared idea into something real." link={["See all events","#join"]}/><div className="event-grid">{events.map(e=><article className="event-card" key={e.title}><div className="event-date"><strong>{e.day}</strong><small>{e.month}</small></div><div className="event-copy"><small>{e.type}</small><h3>{e.title}</h3><p><Compass size={14}/>{e.place}</p></div><a className="round-arrow" href="#join" aria-label={"View "+e.title}><ArrowUpRight/></a></article>)}</div></section>;
}
function Join({ onAuth }) {
  return <section className="join-section" id="join"><div className="join-ring ring-a"/><div className="join-ring ring-b"/><div className="join-content"><span className="join-kicker"><Heart size={15}/> YOUR PEOPLE ARE OUT THERE</span><h2>There's a place for you here.</h2><p>Start with a hello. Stay for what you build together.</p><button className="button button-primary" onClick={() => onAuth("register")}>Create your account <ArrowRight size={16}/></button><small>Free to join. Good people included.</small></div></section>;
}
function Footer() {
  return <footer className="footer"><div className="footer-top"><div><Brand/><p>Many voices. Shared spaces.<br/>More possibilities.</p></div><div className="footer-links"><a href="#communities">Communities</a><a href="#opportunities">Opportunities</a><a href="#events">Events</a><a href="#join">About MosaicLink</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MosaicLink</span><span>Made for the power of together.</span></div></footer>;
}
export default function App(){
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get("/auth/me").then(response => setUser(response.data.data.user)).catch(() => setUser(null));
  }, []);

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }

  return <><Header user={user} onAuth={setAuthMode} onLogout={logout}/><main><Hero/><Trust/><CommunitySection user={user} onAuth={setAuthMode}/><OpportunitySection/><EventSection/><Join onAuth={setAuthMode}/></main><Footer/><AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode(null)} onAuthenticated={setUser}/></>;
}function OpportunitySection() {
  const [saved,setSaved] = useState([]);
  return <section className="opportunities" id="opportunities"><div className="opportunity-layout"><div><span className="kicker">ROOM TO GROW</span><h2>Good things happen when doors open.</h2><p>Find opportunities shared by people and organizations in your corner of the world.</p><a className="button button-outline" href="#join">Browse opportunities <ArrowRight size={16}/></a></div><div className="opportunity-list">{opportunities.map(o=><article className="opportunity-card" key={o.title}><span className={"opportunity-icon "+o.tone}><Sparkles/></span><div><small>{o.type}</small><h3>{o.title}</h3><p>{o.org} · {o.detail}</p></div><button aria-label="Save opportunity" className={saved.includes(o.title)?"save saved":"save"} onClick={()=>setSaved(v=>v.includes(o.title)?v.filter(x=>x!==o.title):[...v,o.title])}><Bookmark fill={saved.includes(o.title)?"currentColor":"none"}/></button></article>)}</div></div></section>;
}
function EventSection() {
  return <section className="section events" id="events"><Heading kicker="GET OUT THERE" title="Make room for moments." description="Meet up, learn something new, or turn a shared idea into something real." link={["See all events","#join"]}/><div className="event-grid">{events.map(e=><article className="event-card" key={e.title}><div className="event-date"><strong>{e.day}</strong><small>{e.month}</small></div><div className="event-copy"><small>{e.type}</small><h3>{e.title}</h3><p><Compass size={14}/>{e.place}</p></div><a className="round-arrow" href="#join" aria-label={"View "+e.title}><ArrowUpRight/></a></article>)}</div></section>;
}
function Join({ onAuth }) {
  return <section className="join-section" id="join"><div className="join-ring ring-a"/><div className="join-ring ring-b"/><div className="join-content"><span className="join-kicker"><Heart size={15}/> YOUR PEOPLE ARE OUT THERE</span><h2>There's a place for you here.</h2><p>Start with a hello. Stay for what you build together.</p><button className="button button-primary" onClick={() => onAuth("register")}>Create your account <ArrowRight size={16}/></button><small>Free to join. Good people included.</small></div></section>;
}
function Footer() {
  return <footer className="footer"><div className="footer-top"><div><Brand/><p>Many voices. Shared spaces.<br/>More possibilities.</p></div><div className="footer-links"><a href="#communities">Communities</a><a href="#opportunities">Opportunities</a><a href="#events">Events</a><a href="#join">About MosaicLink</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MosaicLink</span><span>Made for the power of together.</span></div></footer>;
}
export default function App(){
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get("/auth/me").then(response => setUser(response.data.data.user)).catch(() => setUser(null));
  }, []);

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }

  return <><Header user={user} onAuth={setAuthMode} onLogout={logout}/><main><Hero/><Trust/><CommunitySection user={user} onAuth={setAuthMode}/><OpportunitySection/><EventSection/><Join onAuth={setAuthMode}/></main><Footer/><AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode(null)} onAuthenticated={setUser}/></>;
}function Join({ onAuth }) {
  return <section className="join-section" id="join"><div className="join-ring ring-a"/><div className="join-ring ring-b"/><div className="join-content"><span className="join-kicker"><Heart size={15}/> YOUR PEOPLE ARE OUT THERE</span><h2>There's a place for you here.</h2><p>Start with a hello. Stay for what you build together.</p><button className="button button-primary" onClick={() => onAuth("register")}>Create your account <ArrowRight size={16}/></button><small>Free to join. Good people included.</small></div></section>;
}
function Footer() {
  return <footer className="footer"><div className="footer-top"><div><Brand/><p>Many voices. Shared spaces.<br/>More possibilities.</p></div><div className="footer-links"><a href="#communities">Communities</a><a href="#opportunities">Opportunities</a><a href="#events">Events</a><a href="#join">About MosaicLink</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MosaicLink</span><span>Made for the power of together.</span></div></footer>;
}
export default function App(){
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get("/auth/me").then(response => setUser(response.data.data.user)).catch(() => setUser(null));
  }, []);

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }

  return <><Header user={user} onAuth={setAuthMode} onLogout={logout}/><main><Hero/><Trust/><CommunitySection user={user} onAuth={setAuthMode}/><OpportunitySection/><EventSection/><Join onAuth={setAuthMode}/></main><Footer/><AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode(null)} onAuthenticated={setUser}/></>;
}function OpportunitySection() {
  const [saved,setSaved] = useState([]);
  return <section className="opportunities" id="opportunities"><div className="opportunity-layout"><div><span className="kicker">ROOM TO GROW</span><h2>Good things happen when doors open.</h2><p>Find opportunities shared by people and organizations in your corner of the world.</p><a className="button button-outline" href="#join">Browse opportunities <ArrowRight size={16}/></a></div><div className="opportunity-list">{opportunities.map(o=><article className="opportunity-card" key={o.title}><span className={"opportunity-icon "+o.tone}><Sparkles/></span><div><small>{o.type}</small><h3>{o.title}</h3><p>{o.org} · {o.detail}</p></div><button aria-label="Save opportunity" className={saved.includes(o.title)?"save saved":"save"} onClick={()=>setSaved(v=>v.includes(o.title)?v.filter(x=>x!==o.title):[...v,o.title])}><Bookmark fill={saved.includes(o.title)?"currentColor":"none"}/></button></article>)}</div></div></section>;
}
function EventSection() {
  return <section className="section events" id="events"><Heading kicker="GET OUT THERE" title="Make room for moments." description="Meet up, learn something new, or turn a shared idea into something real." link={["See all events","#join"]}/><div className="event-grid">{events.map(e=><article className="event-card" key={e.title}><div className="event-date"><strong>{e.day}</strong><small>{e.month}</small></div><div className="event-copy"><small>{e.type}</small><h3>{e.title}</h3><p><Compass size={14}/>{e.place}</p></div><a className="round-arrow" href="#join" aria-label={"View "+e.title}><ArrowUpRight/></a></article>)}</div></section>;
}
function Join({ onAuth }) {
  return <section className="join-section" id="join"><div className="join-ring ring-a"/><div className="join-ring ring-b"/><div className="join-content"><span className="join-kicker"><Heart size={15}/> YOUR PEOPLE ARE OUT THERE</span><h2>There's a place for you here.</h2><p>Start with a hello. Stay for what you build together.</p><button className="button button-primary" onClick={() => onAuth("register")}>Create your account <ArrowRight size={16}/></button><small>Free to join. Good people included.</small></div></section>;
}
function Footer() {
  return <footer className="footer"><div className="footer-top"><div><Brand/><p>Many voices. Shared spaces.<br/>More possibilities.</p></div><div className="footer-links"><a href="#communities">Communities</a><a href="#opportunities">Opportunities</a><a href="#events">Events</a><a href="#join">About MosaicLink</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MosaicLink</span><span>Made for the power of together.</span></div></footer>;
}
export default function App(){
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get("/auth/me").then(response => setUser(response.data.data.user)).catch(() => setUser(null));
  }, []);

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }

  return <><Header user={user} onAuth={setAuthMode} onLogout={logout}/><main><Hero/><Trust/><CommunitySection user={user} onAuth={setAuthMode}/><OpportunitySection/><EventSection/><Join onAuth={setAuthMode}/></main><Footer/><AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode(null)} onAuthenticated={setUser}/></>;
}
