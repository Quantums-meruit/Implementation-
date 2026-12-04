import { useEffect, useState } from "react";
import { MapPin, Pencil, Save, X } from "lucide-react";
import api from "../../Member-02/frontend/api.js";
import ImagePicker from "../../Member-01/frontend/ImagePicker.jsx";

export default function ProfilePanel({ user, onUpdated }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", bio: user?.bio || "", location: user?.location || "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setForm({ name: user?.name || "", bio: user?.bio || "", location: user?.location || "" });
  }, [user]);

  if (!user) return null;

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await api.patch("/auth/me", form);
      onUpdated(response.data.data.user);
      setEditing(false);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Your profile could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="profile-panel" aria-label="Your profile">
    <div className="profile-cover" style={user.coverImageUrl ? { backgroundImage: `linear-gradient(90deg, rgba(20,25,49,.35), rgba(20,25,49,.05)), url(${user.coverImageUrl})` } : undefined}><span>{user.coverImageUrl ? "Your profile cover" : "Make your profile yours"}</span></div>\n    <div className="profile-summary"><span className="profile-avatar">{user.avatarUrl ? <img src={user.avatarUrl} alt={user.name + " profile"}/> : user.name.slice(0,1).toUpperCase()}</span><div className="profile-copy"><strong>{user.name}</strong><small>{user.bio || "Add a little introduction so people can get to know you."}</small>{user.location&&<span><MapPin size={12}/>{user.location}</span>}</div><button className="profile-edit" onClick={()=>{setEditing(value=>!value);setMessage("");}}>{editing?<X size={15}/>:<Pencil size={15}/>} {editing?"Close":"Edit profile"}</button></div>
    {editing&&<div className="profile-image-tools"><ImagePicker label="Profile photo" endpoint="/media/profile/avatar" currentUrl={user.avatarUrl} onUploaded={result=>onUpdated({...user,avatarUrl:result.imageUrl})} onRemoved={()=>onUpdated({...user,avatarUrl:""})}/><ImagePicker label="Profile cover" endpoint="/media/profile/cover" currentUrl={user.coverImageUrl} onUploaded={result=>onUpdated({...user,coverImageUrl:result.imageUrl})} onRemoved={()=>onUpdated({...user,coverImageUrl:""})}/></div>}
    {editing&&<form className="profile-form" onSubmit={save}>
      <label>Display name<input name="name" value={form.name} onChange={update} required maxLength="80"/></label>
      <label>Short bio<textarea name="bio" value={form.bio} onChange={update} maxLength="500" placeholder="What brings you to MosaicLink?"/></label>
      <label>Location<input name="location" value={form.location} onChange={update} maxLength="120" placeholder="City or neighbourhood"/></label>
      <button className="button button-primary" disabled={saving}>{saving?"Saving…":"Save profile"} <Save size={14}/></button>
    </form>}
    {message&&<p className="profile-message" role="status">{message}</p>}
  </section>;
}
