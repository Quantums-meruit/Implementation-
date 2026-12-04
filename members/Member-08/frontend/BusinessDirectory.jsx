import { useEffect, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, MapPin, Search } from "lucide-react";
import api from "../../Member-02/frontend/api.js";
import ImagePicker, { uploadImage } from "../../Member-01/frontend/ImagePicker.jsx";

const examples = [
  { _id: "sample-a", name: "Umoja Community Kitchen", category: "Food & hospitality", description: "Affordable meals and catering with a community-first approach.", location: "Nairobi, Kenya" },
  { _id: "sample-b", name: "Green Steps Studio", category: "Environment", description: "Practical sustainability support for homes and neighbourhood groups.", location: "Kiambu, Kenya" },
  { _id: "sample-c", name: "Northstar Creative Lab", category: "Creative services", description: "Brand, design and digital support for growing local initiatives.", location: "Nairobi, Kenya" }
];

export default function BusinessDirectory({ user, onAuth }) {
  const [businesses, setBusinesses] = useState(examples);
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState({ name: "", category: "", description: "", location: "", website: "", contactEmail: "" });
  const [logoFile, setLogoFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [galleryFile, setGalleryFile] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get("/businesses").then(response => {
      if (!active) return;
      setBusinesses(response.data.data.businesses);
      setPreview(false);
    }).catch(() => { if (active) setPreview(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submitListing(event) {
    event.preventDefault();
    if (!user) { onAuth("login"); return; }
    setSubmitting(true);
    setMessage("");
    try {
      const response = await api.post("/businesses", draft);
      const created = response.data.data.business;
      if (logoFile) await uploadImage(`/media/businesses/${created._id}/logo`, logoFile);
      if (coverFile) await uploadImage(`/media/businesses/${created._id}/cover`, coverFile);
      if (galleryFile) await uploadImage(`/media/businesses/${created._id}/gallery`, galleryFile);
      setMessage(response.data.message + (logoFile || coverFile || galleryFile ? " Images uploaded." : ""));
      setDraft({ name: "", category: "", description: "", location: "", website: "", contactEmail: "" });
      setLogoFile(null); setCoverFile(null); setGalleryFile(null);
      setFormOpen(false);
    } catch (error) { setMessage(error.response?.data?.message || "Your listing could not be submitted."); }
    finally { setSubmitting(false); }
  }

  const visible = businesses.filter(item => {
    const text = `${item.name} ${item.category} ${item.description} ${item.location}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  return <section className="section directory-section" id="directory">
    <div className="section-heading"><div><span className="kicker">LOCAL KNOW-HOW, CLOSER TO HOME</span><h2>Discover people doing good work.</h2><p>Find useful services, organizations and local businesses recommended by the communities around you.</p></div><div className="directory-heading-actions"><span className="directory-count"><BriefcaseBusiness size={15}/> {businesses.length} listings</span><button className="section-link create-community-toggle" onClick={()=>user?setFormOpen(value=>!value):onAuth("login")}>Add a listing <ArrowUpRight size={16}/></button></div></div>
    {formOpen&&<form className="directory-submit-form" onSubmit={submitListing}><h3>Put your work on the map.</h3><label>Business or organization name<input required maxLength="140" value={draft.name} onChange={e=>setDraft(v=>({...v,name:e.target.value}))}/></label><label>Category<input required maxLength="80" value={draft.category} onChange={e=>setDraft(v=>({...v,category:e.target.value}))}/></label><label>Location<input required maxLength="180" value={draft.location} onChange={e=>setDraft(v=>({...v,location:e.target.value}))}/></label><label>Website<input type="url" value={draft.website} onChange={e=>setDraft(v=>({...v,website:e.target.value}))} placeholder="https://…"/></label><label>Contact email<input type="email" value={draft.contactEmail} onChange={e=>setDraft(v=>({...v,contactEmail:e.target.value}))}/></label><label className="wide">Description<textarea required minLength="20" maxLength="2000" value={draft.description} onChange={e=>setDraft(v=>({...v,description:e.target.value}))}/></label><ImagePicker label="Business logo" file={logoFile} onChange={setLogoFile}/><ImagePicker label="Business cover photo" file={coverFile} onChange={setCoverFile}/><ImagePicker label="Gallery photo (optional)" file={galleryFile} onChange={setGalleryFile}/><button className="button button-primary" disabled={submitting}>{submitting?"Submitting…":"Submit for review"}</button></form>}
    {message&&<p className="directory-message" role="status">{message}</p>}
    <label className="directory-search"><Search size={17}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by name, category or location" aria-label="Search the directory"/></label>
    {preview&&<p className="preview-note">Sample directory cards are shown until approved listings are available.</p>}
    {loading&&<p className="preview-note">Checking for current listings…</p>}
    <div className="directory-grid">{visible.map(item=>{const canManageImages=user&&(user.role==="admin"||user.role==="moderator"||String(item.submittedBy?._id||item.submittedBy)===String(user.id));return <article className="directory-card" key={item._id}>{item.coverImageUrl&&<img className="business-cover-photo" src={item.coverImageUrl} alt={item.name + " cover"}/>}<span className="directory-icon">{item.logoUrl?<img src={item.logoUrl} alt={item.name + " logo"}/>:<BriefcaseBusiness size={19}/>}</span><small>{item.category}</small><h3>{item.name}</h3><p>{item.description}</p><div><MapPin size={14}/>{item.location}</div>{item.gallery?.length>0&&<div className="business-gallery">{item.gallery.map(photo=><div className="business-gallery-item" key={photo.publicId}><img src={photo.url} alt={photo.altText || item.name + " gallery photo"}/>{canManageImages&&<button type="button" aria-label="Remove gallery image" onClick={async()=>{try{await api.delete(`/media/businesses/${item._id}/gallery`,{data:{publicId:photo.publicId}});setBusinesses(current=>current.map(entry=>entry._id===item._id?{...entry,gallery:entry.gallery.filter(image=>image.publicId!==photo.publicId)}:entry));}catch(error){setMessage(error.response?.data?.message||"Gallery image could not be removed.");}}}>×</button>}</div>)}</div>}{canManageImages&&<div className="business-image-tools"><ImagePicker label="Business logo" endpoint={`/media/businesses/${item._id}/logo`} currentUrl={item.logoUrl} onUploaded={result=>setBusinesses(current=>current.map(entry=>entry._id===item._id?{...entry,logoUrl:result.imageUrl}:entry))} onRemoved={()=>setBusinesses(current=>current.map(entry=>entry._id===item._id?{...entry,logoUrl:""}:entry))}/><ImagePicker label="Business cover" endpoint={`/media/businesses/${item._id}/cover`} currentUrl={item.coverImageUrl} onUploaded={result=>setBusinesses(current=>current.map(entry=>entry._id===item._id?{...entry,coverImageUrl:result.imageUrl}:entry))} onRemoved={()=>setBusinesses(current=>current.map(entry=>entry._id===item._id?{...entry,coverImageUrl:""}:entry))}/><ImagePicker label="Add gallery image" endpoint={`/media/businesses/${item._id}/gallery`} onUploaded={result=>setBusinesses(current=>current.map(entry=>entry._id===item._id?{...entry,gallery:result.gallery}:entry))}/></div>}{item.website&&<a href={item.website} target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={14}/></a>}</article>})}</div>
    {!visible.length&&!loading&&<div className="feed-empty"><Search size={22}/><strong>No matching listings.</strong><span>Try a different name, category or location.</span></div>}
  </section>;
}
