import { useEffect, useState } from "react";
import { Heart, MessageCircle, Send, Users } from "lucide-react";
import api from "../../Member-02/frontend/api.js";
import { ReportAction } from "../../Member-09/frontend/AdminPanel.jsx";

const previewPosts = [
  { _id: "preview-1", author: { name: "Amina K." }, body: "A reminder that community is built in the small moments: showing up, sharing what you know, and making room for someone new.", community: { name: "Creative Minds Collective" }, reactions: [{kind:"support"}], createdAt: new Date().toISOString() },
  { _id: "preview-2", author: { name: "Brian M." }, body: "We are putting together a neighbourhood clean-up and skills-sharing morning. If you have an idea that could help, bring it along.", community: { name: "Green Neighbourhoods" }, reactions: [{kind:"like"},{kind:"celebrate"}], createdAt: new Date().toISOString() }
];

export default function FeedSection({ user, onAuth }) {
  const [posts, setPosts] = useState(previewPosts);
  const [previewMode, setPreviewMode] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState([]);

  useEffect(() => {
    let active = true;
    api.get("/posts")
      .then(response => {
        if (!active) return;
        setPosts(response.data.data.posts);
        setPreviewMode(false);
      })
      .catch(() => { if (active) setPreviewMode(true); });
    return () => { active = false; };
  }, []);

  async function publish(event) {
    event.preventDefault();
    if (!user) { onAuth("login"); return; }
    if (!draft.trim()) return;
    setSending(true);
    setError("");
    try {
      const response = await api.post("/posts", { body: draft.trim() });
      setPosts(current => [response.data.data.post, ...current]);
      setDraft("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Your post could not be published.");
    } finally {
      setSending(false);
    }
  }

  async function reactToPost(post) {
    if (!user) { onAuth("login"); return; }
    if (String(post._id).startsWith("preview-")) return;
    try {
      const response = await api.post(`/posts/${post._id}/reactions`, { kind: "like" });
      setPosts(current => current.map(item => item._id === post._id ? { ...item, reactions: response.data.data.reactions } : item));
      setLiked(current => response.data.data.reacted ? [...current, post._id] : current.filter(id => id !== post._id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Your reaction could not be saved.");
    }
  }

  return <section className="section feed-section" id="feed">
    <div className="section-heading"><div><span className="kicker">AROUND THE COMMUNITY</span><h2>Good conversations start here.</h2><p>Share an idea, celebrate a win, or learn from what others are building.</p></div></div>
    <div className="feed-layout">
      <div className="feed-main">
        <form className="composer" onSubmit={publish}>
          <div className="composer-avatar">{user?.name?.slice(0,1).toUpperCase() || "M"}</div>
          <div className="composer-body"><textarea aria-label="Write a community post" placeholder={user ? "What's on your mind?" : "Sign in to share something with the community."} value={draft} onChange={event=>setDraft(event.target.value)} disabled={!user || previewMode} maxLength="5000"/><div className="composer-footer"><span>{previewMode ? "Connect the API to publish posts" : "Keep it kind. Keep it constructive."}</span><button className="button button-primary" disabled={!draft.trim() || sending || previewMode}>{sending ? "Publishing…" : "Share post"} <Send size={14}/></button></div></div>
        </form>
        {error && <p className="feed-error" role="alert">{error}</p>}
        {posts.map(post=><article className="post-card" key={post._id}><div className="post-author"><span className="post-avatar">{post.author?.name?.slice(0,1).toUpperCase() || "M"}</span><div><strong>{post.author?.name || "MosaicLink member"}</strong><small>{post.community?.name || "Community feed"} · {new Date(post.createdAt).toLocaleDateString()}</small></div></div><p className="post-body">{post.body}</p><div className="post-actions"><button className={liked.includes(post._id)?"post-action active":"post-action"} onClick={()=>reactToPost(post)}><Heart size={16}/> {post.reactions?.length || 0} appreciations</button><span className="post-action"><MessageCircle size={16}/> Join the conversation</span><ReportAction targetType="post" targetId={post._id} user={user}/></div></article>)}
        {previewMode && <p className="preview-note">These are sample conversations. Live posts will appear when the database is connected.</p>}
        {!previewMode && posts.length===0 && <div className="feed-empty"><Users size={22}/><strong>You're early to the conversation.</strong><span>Be the first to share something with the community.</span></div>}
      </div>
      <aside className="feed-aside"><div className="aside-card"><span className="kicker">A GOOD PLACE TO START</span><h3>Make your first connection.</h3><p>Join a community that matches what you care about, then take part in the conversation.</p><a href="#communities">Find a community <Users size={15}/></a></div><div className="aside-note"><strong>Community guidelines</strong><p>Be respectful, stay curious, and help make this a space where everyone can participate.</p></div></aside>
    </div>
  </section>;
}
