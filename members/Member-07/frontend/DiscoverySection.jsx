import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Bookmark, CalendarDays, Compass, Sparkles } from "lucide-react";
import api from "../../Member-02/frontend/api.js";
import ImagePicker, { uploadImage } from "../../Member-01/frontend/ImagePicker.jsx";

const sampleEvents = [
  { _id: "event-preview-1", title: "Community Builders Meetup", description: "Meet local organizers and people growing neighbourhood projects.", startsAt: "2026-12-14T09:00:00.000Z", venue: "Nairobi · The Foundry", registeredCount: 24 },
  { _id: "event-preview-2", title: "Designing for Real Impact", description: "An online workshop about designing useful community services.", startsAt: "2026-12-18T13:00:00.000Z", venue: "Online · Live session", registeredCount: 80 }
];
const sampleOpportunities = [
  { _id: "opp-preview-1", category: "volunteering", title: "Community Outreach Coordinator", organization: "Umoja Initiative", location: "Nairobi · Flexible" },
  { _id: "opp-preview-2", category: "internship", title: "Junior Product Design Intern", organization: "Northstar Labs", location: "Hybrid · 3 months" }
];

function dateParts(value) {
  const date = new Date(value);
  return {
    day: date.getDate(),
    month: date.toLocaleDateString(undefined, { month: "short" }).toUpperCase()
  };
}

export default function DiscoverySection({ user, onAuth }) {
  const [events, setEvents] = useState(sampleEvents);
  const [opportunities, setOpportunities] = useState(sampleOpportunities);
  const [eventsPreview, setEventsPreview] = useState(true);
  const [opportunitiesPreview, setOpportunitiesPreview] = useState(true);
  const [saved, setSaved] = useState([]);
  const [notice, setNotice] = useState("");
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [opportunityFormOpen, setOpportunityFormOpen] = useState(false);
  const [eventDraft, setEventDraft] = useState({ title: "", description: "", startsAt: "", endsAt: "", venue: "Online", capacity: "" });
  const [opportunityDraft, setOpportunityDraft] = useState({ title: "", description: "", organization: "", category: "internship", location: "Remote", deadline: "", applicationUrl: "" });
  const [saving, setSaving] = useState(false);
  const [eventCoverFile, setEventCoverFile] = useState(null);

  useEffect(() => {
    let active = true;
    api.get("/events").then(response => {
      if (active) { setEvents(response.data.data.events); setEventsPreview(false); }
    }).catch(() => { if (active) setEventsPreview(true); });
    api.get("/opportunities").then(response => {
      if (active) { setOpportunities(response.data.data.opportunities); setOpportunitiesPreview(false); }
    }).catch(() => { if (active) setOpportunitiesPreview(true); });
    return () => { active = false; };
  }, []);

  async function createEvent(event) {
    event.preventDefault();
    if (!user) { onAuth("login"); return; }
    setSaving(true);
    try {
      const payload = { ...eventDraft, startsAt: new Date(eventDraft.startsAt).toISOString(), endsAt: new Date(eventDraft.endsAt).toISOString(), capacity: eventDraft.capacity ? Number(eventDraft.capacity) : null };
      const response = await api.post("/events", payload);
      let createdEvent = response.data.data.event;
      if (eventCoverFile) { const image = await uploadImage(`/media/events/${createdEvent._id}/cover`, eventCoverFile); createdEvent = { ...createdEvent, coverImageUrl: image.imageUrl }; }
      setEvents(current => [...current, createdEvent].sort((a,b)=>new Date(a.startsAt)-new Date(b.startsAt)));
      setEventFormOpen(false);
      setEventDraft({ title: "", description: "", startsAt: "", endsAt: "", venue: "Online", capacity: "" });
      setEventCoverFile(null);
      setNotice("Your event has been published.");
    } catch (error) { setNotice(error.response?.data?.message || "The event could not be published."); }
    finally { setSaving(false); }
  }

  async function createOpportunity(event) {
    event.preventDefault();
    if (!user) { onAuth("login"); return; }
    setSaving(true);
    try {
      const payload = { ...opportunityDraft, deadline: opportunityDraft.deadline || null };
      const response = await api.post("/opportunities", payload);
      setOpportunities(current => [response.data.data.opportunity, ...current]);
      setOpportunityFormOpen(false);
      setOpportunityDraft({ title: "", description: "", organization: "", category: "internship", location: "Remote", deadline: "", applicationUrl: "" });
      setNotice("Your opportunity has been published.");
    } catch (error) { setNotice(error.response?.data?.message || "The opportunity could not be published."); }
    finally { setSaving(false); }
  }

  async function register(event) {
    if (!user) { onAuth("login"); return; }
    if (eventsPreview) return;
    try {
      await api.post(`/events/${event._id}/register`);
      setNotice(`You're registered for ${event.title}.`);
    } catch (error) {
      setNotice(error.response?.data?.message || "Event registration could not be completed.");
    }
  }

  async function apply(opportunity) {
    if (!user) { onAuth("login"); return; }
    if (opportunitiesPreview) return;
    try {
      await api.post(`/opportunities/${opportunity._id}/apply`, {});
      setNotice(`Your interest in ${opportunity.title} has been submitted.`);
    } catch (error) {
      setNotice(error.response?.data?.message || "Your application could not be submitted.");
    }
  }

  return <>
    <section className="opportunities" id="opportunities"><div className="opportunity-layout">
      <div><span className="kicker">ROOM TO GROW</span><h2>Good things happen when doors open.</h2><p>Find opportunities shared by people and organizations in your corner of the world.</p><div className="discovery-create-actions"><button className="button button-outline" onClick={()=>user?setOpportunityFormOpen(value=>!value):onAuth("login")}>Share an opportunity</button><a className="text-link" href="#events">Explore upcoming events <ArrowRight size={16}/></a></div></div>
      <div className="opportunity-list">{opportunities.map(item=><article className="opportunity-card" key={item._id}><span className="opportunity-icon violet"><Sparkles/></span><div><small>{item.category}</small><h3>{item.title}</h3><p>{item.organization} · {item.location}</p></div><button className={saved.includes(item._id)?"save saved":"save"} aria-label="Save opportunity" onClick={()=>setSaved(current=>current.includes(item._id)?current.filter(id=>id!==item._id):[...current,item._id])}><Bookmark fill={saved.includes(item._id)?"currentColor":"none"}/></button><button className="mini-action" disabled={opportunitiesPreview} onClick={()=>apply(item)}>I'm interested</button></article>)}</div>
    </div>{opportunityFormOpen&&<form className="discovery-form" onSubmit={createOpportunity}><h3>Share an opportunity</h3><label>Title<input required maxLength="140" value={opportunityDraft.title} onChange={e=>setOpportunityDraft(v=>({...v,title:e.target.value}))}/></label><label>Organization<input required maxLength="140" value={opportunityDraft.organization} onChange={e=>setOpportunityDraft(v=>({...v,organization:e.target.value}))}/></label><label>Category<select value={opportunityDraft.category} onChange={e=>setOpportunityDraft(v=>({...v,category:e.target.value}))}><option value="job">Job</option><option value="internship">Internship</option><option value="scholarship">Scholarship</option><option value="volunteering">Volunteering</option><option value="grant">Grant</option><option value="other">Other</option></select></label><label>Location<input maxLength="140" value={opportunityDraft.location} onChange={e=>setOpportunityDraft(v=>({...v,location:e.target.value}))}/></label><label className="wide">Description<textarea required minLength="20" maxLength="4000" value={opportunityDraft.description} onChange={e=>setOpportunityDraft(v=>({...v,description:e.target.value}))}/></label><label>Application deadline<input type="date" value={opportunityDraft.deadline} onChange={e=>setOpportunityDraft(v=>({...v,deadline:e.target.value}))}/></label><label>Application URL<input type="url" value={opportunityDraft.applicationUrl} onChange={e=>setOpportunityDraft(v=>({...v,applicationUrl:e.target.value}))} placeholder="https://…"/></label><button className="button button-primary" disabled={saving}>{saving?"Publishing…":"Publish opportunity"}</button></form>}{opportunitiesPreview&&<p className="preview-note">Sample opportunities are shown until live opportunity data is available.</p>}</section>
    <section className="section events" id="events"><div className="section-heading"><div><span className="kicker">GET OUT THERE</span><h2>Make room for moments.</h2><p>Meet up, learn something new, or turn a shared idea into something real.</p></div><button className="section-link create-community-toggle" onClick={()=>user?setEventFormOpen(value=>!value):onAuth("login")}>Host an event <ArrowUpRight size={16}/></button></div>
      {eventFormOpen&&<form className="discovery-form" onSubmit={createEvent}><h3>Bring people together</h3><label>Event title<input required maxLength="140" value={eventDraft.title} onChange={e=>setEventDraft(v=>({...v,title:e.target.value}))}/></label><label>Venue or meeting link<input maxLength="180" value={eventDraft.venue} onChange={e=>setEventDraft(v=>({...v,venue:e.target.value}))}/></label><label>Starts<input type="datetime-local" required value={eventDraft.startsAt} onChange={e=>setEventDraft(v=>({...v,startsAt:e.target.value}))}/></label><label>Ends<input type="datetime-local" required value={eventDraft.endsAt} onChange={e=>setEventDraft(v=>({...v,endsAt:e.target.value}))}/></label><label>Capacity (optional)<input type="number" min="1" value={eventDraft.capacity} onChange={e=>setEventDraft(v=>({...v,capacity:e.target.value}))}/></label><label className="wide">Description<textarea required minLength="20" maxLength="4000" value={eventDraft.description} onChange={e=>setEventDraft(v=>({...v,description:e.target.value}))}/></label><ImagePicker label="Event poster / cover" file={eventCoverFile} onChange={setEventCoverFile}/><button className="button button-primary" disabled={saving}>{saving?"Publishing…":"Publish event"}</button></form>}
      <div className="event-grid">{events.map(event=>{const date=dateParts(event.startsAt);const canManageImage=user&&(user.role==="admin"||user.role==="moderator"||String(event.organizer?._id||event.organizer)===String(user.id));return <article className={event.coverImageUrl ? "event-card has-event-cover" : "event-card"} key={event._id}>{event.coverImageUrl&&<img className="event-cover-photo" src={event.coverImageUrl} alt={event.title + " event cover"}/>}<div className="event-date"><strong>{date.day}</strong><small>{date.month}</small></div><div className="event-copy"><small>COMMUNITY EVENT</small><h3>{event.title}</h3><p><Compass size={14}/>{event.venue}</p><span className="event-count">{event.registeredCount || 0} interested</span>{canManageImage&&<ImagePicker label="Event cover" endpoint={`/media/events/${event._id}/cover`} currentUrl={event.coverImageUrl} onUploaded={result=>setEvents(current=>current.map(item=>item._id===event._id?{...item,coverImageUrl:result.imageUrl}:item))} onRemoved={()=>setEvents(current=>current.map(item=>item._id===event._id?{...item,coverImageUrl:""}:item))}/>}</div><button className="round-arrow" onClick={()=>register(event)} disabled={eventsPreview} aria-label={"Register for "+event.title}><CalendarDays/></button></article>;})}</div>
      {eventsPreview&&<p className="preview-note">Sample events are shown until live event data is available.</p>}
    </section>
    {notice&&<div className="action-notice" role="status">{notice}<button onClick={()=>setNotice("")}>Dismiss</button></div>}
  </>;
}
