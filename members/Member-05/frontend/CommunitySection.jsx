import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Users } from "lucide-react";
import api from "../../Member-02/frontend/api.js";
import ImagePicker, { uploadImage } from "../../Member-01/frontend/ImagePicker.jsx";

const previewCommunities = [
  { name: "Creative Minds Collective", category: "Arts & creativity", initials: "CM", tone: "violet", description: "A home for makers, designers and curious minds." },
  { name: "Tech for Good Africa", category: "Technology", initials: "TG", tone: "mint", description: "Building technology that makes a difference." },
  { name: "Green Neighbourhoods", category: "Environment", initials: "GN", tone: "peach", description: "Small local actions. A healthier planet." }
];

export default function CommunitySection({ user, onAuth }) {
  const [communities, setCommunities] = useState(previewCommunities);
  const [previewMode, setPreviewMode] = useState(true);
  const [joined, setJoined] = useState([]);
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ name: "", description: "", category: "", visibility: "public" });
  const [coverFile, setCoverFile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    let active = true;
    api.get("/communities")
      .then(response => {
        if (!active) return;
        setCommunities(response.data.data.communities);
        setPreviewMode(false);
      })
      .catch(() => {
        if (active) setPreviewMode(true);
      });
    return () => { active = false; };
  }, []);

  async function createCommunity(event) {
    event.preventDefault();
    if (!user) { onAuth("login"); return; }
    setSaving(true);
    setMessage("");
    try {
      const response = await api.post("/communities", draft);
      let created = response.data.data.community;
      if (coverFile) { const image = await uploadImage(`/media/communities/${created._id}/cover`, coverFile); created = { ...created, coverImageUrl: image.imageUrl }; }
      if (avatarFile) { const image = await uploadImage(`/media/communities/${created._id}/avatar`, avatarFile); created = { ...created, avatarImageUrl: image.imageUrl }; }
      setCommunities(current => [created, ...current]);
      setDraft({ name: "", description: "", category: "", visibility: "public" });
      setCoverFile(null);
      setAvatarFile(null);
      setCreating(false);
      setMessage("Your community has been created.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Your community could not be created.");
    } finally { setSaving(false); }
  }

  async function joinCommunity(community) {
    if (!user) {
      onAuth("login");
      return;
    }
    if (!community._id) return;

    try {
      await api.post(`/communities/${community._id}/join`);
      setJoined(current => current.includes(community._id) ? current : [...current, community._id]);
      setMessage(`You're now part of ${community.name}.`);
    } catch (error) {
      setMessage(error.response?.data?.message || "We couldn't join this community. Please try again.");
    }
  }

  return <section className="section" id="communities">
    <div className="section-heading">
      <div><span className="kicker">YOUR NEXT CHAPTER</span><h2>A community for every side of you.</h2><p>Meet people who share your interests, your ambitions, and your kind of energy.</p></div>
      <button className="section-link create-community-toggle" onClick={()=>user?setCreating(value=>!value):onAuth("login")}>{creating?"Close form":"Start a community"} <ArrowUpRight size={16}/></button>
    </div>
    {creating&&<form className="community-create-form" onSubmit={createCommunity}><div><strong>Give your community a starting point.</strong><p>Choose a clear name and tell people what brings you together.</p></div><label>Community name<input value={draft.name} onChange={event=>setDraft(current=>({...current,name:event.target.value}))} maxLength="100" required placeholder="e.g. Nairobi Creators Circle"/></label><label>Category<input value={draft.category} onChange={event=>setDraft(current=>({...current,category:event.target.value}))} maxLength="60" required placeholder="e.g. Arts & creativity"/></label><label className="community-description">Description<textarea value={draft.description} onChange={event=>setDraft(current=>({...current,description:event.target.value}))} minLength="20" maxLength="1200" required placeholder="What is this community about?"/></label><ImagePicker label="Community cover photo" file={coverFile} onChange={setCoverFile}/><ImagePicker label="Community logo (optional)" file={avatarFile} onChange={setAvatarFile}/><label>Visibility<select value={draft.visibility} onChange={event=>setDraft(current=>({...current,visibility:event.target.value}))}><option value="public">Public — anyone can join</option><option value="private">Private — members request access</option></select></label><button className="button button-primary" disabled={saving}>{saving?"Creating…":"Create community"}</button></form>}
    <div className="community-grid">{communities.map((community, index) => {
      const id = community._id || community.name;
      const isJoined = joined.includes(community._id);
      const initials = community.initials || community.name.split(/\s+/).slice(0,2).map(word => word[0]).join("").toUpperCase();
      return <article className="community-card" key={id}>
        <div className={"community-art " + (community.tone || ["violet","mint","peach"][index % 3])}>{community.coverImageUrl ? <img className="community-cover-photo" src={community.coverImageUrl} alt={community.name + " cover"}/> : <span>{initials}</span>}{community.avatarImageUrl&&<img className="community-logo-photo" src={community.avatarImageUrl} alt={community.name + " logo"}/>}<i/><b/></div>
        <div className="community-info"><small>{community.category}</small><h3>{community.name}</h3><p>{community.description}</p>
          <div className="community-bottom"><span><Users size={14}/> {community.memberCount ?? "—"} members</span>
            <button className={isJoined ? "join joined" : "join"} disabled={previewMode} onClick={() => joinCommunity(community)}>{isJoined ? <><Check size={13}/> Joined</> : previewMode ? "Preview" : "Join community"}</button>
          </div>
          {user && community._id && (user.role === "admin" || user.role === "moderator" || String(community.createdBy?._id || community.createdBy) === String(user.id)) && <div className="community-image-tools"><ImagePicker label="Community cover" endpoint={`/media/communities/${community._id}/cover`} currentUrl={community.coverImageUrl} onUploaded={result=>setCommunities(current=>current.map(item=>item._id===community._id?{...item,coverImageUrl:result.imageUrl}:item))} onRemoved={()=>setCommunities(current=>current.map(item=>item._id===community._id?{...item,coverImageUrl:""}:item))}/><ImagePicker label="Community logo" endpoint={`/media/communities/${community._id}/avatar`} currentUrl={community.avatarImageUrl} onUploaded={result=>setCommunities(current=>current.map(item=>item._id===community._id?{...item,avatarImageUrl:result.imageUrl}:item))} onRemoved={()=>setCommunities(current=>current.map(item=>item._id===community._id?{...item,avatarImageUrl:""}:item))}/></div>}
        </div>
      </article>;
    })}</div>
    {message && <p className="community-feedback" role="status">{message}</p>}
    {previewMode && <p className="preview-note">Community examples are shown in preview mode while the database is not connected.</p>}
  </section>;
}
