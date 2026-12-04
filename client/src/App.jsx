import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Globe2, Heart, Menu, ShieldCheck, Sparkles, Users, X, Zap } from "lucide-react";
import api from "../../members/Member-02/frontend/api.js";
import Brand from "../../members/Member-01/frontend/Brand.jsx";
import AuthDialog from "../../members/Member-04/frontend/AuthDialog.jsx";
import ProfilePanel from "../../members/Member-04/frontend/ProfilePanel.jsx";
import CommunitySection from "../../members/Member-05/frontend/CommunitySection.jsx";
import FeedSection from "../../members/Member-06/frontend/FeedSection.jsx";
import DiscoverySection from "../../members/Member-07/frontend/DiscoverySection.jsx";
import BusinessDirectory from "../../members/Member-08/frontend/BusinessDirectory.jsx";
import AdminPanel from "../../members/Member-09/frontend/AdminPanel.jsx";
import NotificationCenter from "../../members/Member-02/frontend/NotificationCenter.jsx";

function Header({ user, onAuth, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    api.get("/health").then(() => setApiReady(true)).catch(() => setApiReady(false));
  }, []);

  const links = [["Discover", "#discover"], ["Communities", "#communities"], ["Feed", "#feed"], ["Directory", "#directory"], ["Opportunities", "#opportunities"], ["Events", "#events"]];

  return <header className="header" id="top"><div className="header-inner"><Brand/>
    <nav className={menuOpen ? "nav nav-open" : "nav"}>
      {links.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
      {!user && <><button onClick={() => { onAuth("login"); setMenuOpen(false); }}>Log in</button><button onClick={() => { onAuth("register"); setMenuOpen(false); }}>Get started</button></>}
    </nav>
    <div className="header-actions">
      <span className={apiReady ? "api-status online" : "api-status"} title={apiReady ? "API connected" : "API not connected"}><i/>{apiReady ? "API connected" : "Preview mode"}</span>
      <NotificationCenter user={user}/>
      {user ? <><span className="signed-in">Hi, {user.name.split(" ")[0]}</span><button className="button button-dark" onClick={onLogout}>Sign out</button></> : <><button className="button button-quiet" onClick={() => onAuth("login")}>Log in</button><button className="button button-dark" onClick={() => onAuth("register")}>Get started <ArrowUpRight size={15}/></button></>}
    </div>
    <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? <X/> : <Menu/>}</button>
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
    <div className="float-card float-three"><span className="float-icon peach"><Heart size={17}/></span><div><strong>Make it happen</strong><small>Meet, share, create</small></div></div>
  </div></section>;
}

function Trust() {
  return <div className="trust" id="how"><span><Globe2/> One space, many communities</span><span><ShieldCheck/> Built around belonging</span><span><Zap/> Connections with purpose</span></div>;
}

function Join({ onAuth }) {
  return <section className="join-section" id="join"><div className="join-ring ring-a"/><div className="join-ring ring-b"/><div className="join-content"><span className="join-kicker"><Heart size={15}/> YOUR PEOPLE ARE OUT THERE</span><h2>There's a place for you here.</h2><p>Start with a hello. Stay for what you build together.</p><button className="button button-primary" onClick={() => onAuth("register")}>Create your account <ArrowRight size={16}/></button><small>Free to join. Good people included.</small></div></section>;
}

function Footer() {
  return <footer className="footer"><div className="footer-top"><div><Brand/><p>Many voices. Shared spaces.<br/>More possibilities.</p></div><div className="footer-links"><a href="#communities">Communities</a><a href="#feed">Feed</a><a href="#directory">Directory</a><a href="#opportunities">Opportunities</a><a href="#events">Events</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MosaicLink</span><span>Made for the power of together.</span></div></footer>;
}

export default function App() {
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

  return <>
    <Header user={user} onAuth={setAuthMode} onLogout={logout}/>
    <main>
      <Hero/>
      <Trust/>
      <ProfilePanel user={user} onUpdated={setUser}/>
      <CommunitySection user={user} onAuth={setAuthMode}/>
      <FeedSection user={user} onAuth={setAuthMode}/>
      <DiscoverySection user={user} onAuth={setAuthMode}/>
      <BusinessDirectory user={user} onAuth={setAuthMode}/>
      <AdminPanel user={user}/>
      <Join onAuth={setAuthMode}/>
    </main>
    <Footer/>
    <AuthDialog key={authMode} mode={authMode} onClose={() => setAuthMode(null)} onAuthenticated={setUser}/>
  </>;
}
