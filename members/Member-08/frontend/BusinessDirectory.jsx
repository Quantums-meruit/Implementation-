import { useEffect, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, MapPin, Search } from "lucide-react";
import api from "../../Member-02/frontend/api.js";

const examples = [
  { _id: "sample-a", name: "Umoja Community Kitchen", category: "Food & hospitality", description: "Affordable meals and catering with a community-first approach.", location: "Nairobi, Kenya" },
  { _id: "sample-b", name: "Green Steps Studio", category: "Environment", description: "Practical sustainability support for homes and neighbourhood groups.", location: "Kiambu, Kenya" },
  { _id: "sample-c", name: "Northstar Creative Lab", category: "Creative services", description: "Brand, design and digital support for growing local initiatives.", location: "Nairobi, Kenya" }
];

export default function BusinessDirectory() {
  const [businesses, setBusinesses] = useState(examples);
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState(true);
  const [loading, setLoading] = useState(false);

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

  const visible = businesses.filter(item => {
    const text = `${item.name} ${item.category} ${item.description} ${item.location}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  return <section className="section directory-section" id="directory">
    <div className="section-heading"><div><span className="kicker">LOCAL KNOW-HOW, CLOSER TO HOME</span><h2>Discover people doing good work.</h2><p>Find useful services, organizations and local businesses recommended by the communities around you.</p></div><span className="directory-count"><BriefcaseBusiness size={15}/> {businesses.length} listings</span></div>
    <label className="directory-search"><Search size={17}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by name, category or location" aria-label="Search the directory"/></label>
    {preview&&<p className="preview-note">Sample directory cards are shown until approved listings are available.</p>}
    {loading&&<p className="preview-note">Checking for current listings…</p>}
    <div className="directory-grid">{visible.map(item=><article className="directory-card" key={item._id}><span className="directory-icon"><BriefcaseBusiness size={19}/></span><small>{item.category}</small><h3>{item.name}</h3><p>{item.description}</p><div><MapPin size={14}/>{item.location}</div>{item.website&&<a href={item.website} target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={14}/></a>}</article>)}</div>
    {!visible.length&&!loading&&<div className="feed-empty"><Search size={22}/><strong>No matching listings.</strong><span>Try a different name, category or location.</span></div>}
  </section>;
}
