import { useEffect, useState } from "react";
import { Bell, CheckCheck, ShieldAlert, X } from "lucide-react";
import api from "../../Member-02/frontend/api.js";

export function NotificationCenter({ user }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) { setItems([]); setUnread(0); return; }
    let active = true;
    api.get("/notifications").then(response => {
      if (active) { setItems(response.data.data.notifications); setUnread(response.data.data.unreadCount); }
    }).catch(() => { if (active) setError("Notifications are temporarily unavailable."); });
    return () => { active = false; };
  }, [user]);

  async function markRead(id) {
    try {
      await api.patch(`/notifications/${id}/read`);
      setItems(current => current.map(item => item._id === id ? { ...item, readAt: new Date().toISOString() } : item));
      setUnread(count => Math.max(0, count - 1));
    } catch { setError("Could not update this notification."); }
  }

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      setItems(current => current.map(item => ({ ...item, readAt: new Date().toISOString() })));
      setUnread(0);
    } catch { setError("Could not update notifications."); }
  }

  if (!user) return null;
  return <div className="notification-wrap">
    <button className="icon-button notification-trigger" aria-label={`Notifications, ${unread} unread`} onClick={() => setOpen(value => !value)}><Bell size={18}/>{unread>0&&<i/>}</button>
    {open&&<div className="notification-popover"><div className="notification-head"><strong>Notifications {unread>0&&<span>{unread}</span>}</strong><button onClick={()=>setOpen(false)} aria-label="Close notifications"><X size={16}/></button></div>
      {unread>0&&<button className="mark-all" onClick={markAllRead}><CheckCheck size={14}/> Mark all as read</button>}
      {error&&<p className="moderation-error">{error}</p>}
      <div className="notification-list">{items.length===0?<p className="notification-empty">You're all caught up. New updates will appear here.</p>:items.map(item=><article className={item.readAt?"notification-item":"notification-item unread"} key={item._id}><span className="notification-dot"/><div><p>{item.message}</p><small>{item.actor?.name?item.actor.name+" · ":""}{new Date(item.createdAt).toLocaleDateString()}</small>{!item.readAt&&<button onClick={()=>markRead(item._id)}>Mark as read</button>}</div></article>)}</div>
    </div>}
  </div>;
}

export function ReportAction({ targetType, targetId, user }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  if (!user) return null;

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    try {
      const response = await api.post("/reports", { targetType, targetId, reason, details });
      setMessage(response.data.message);
      setDetails("");
      setOpen(false);
    } catch (error) {
      setMessage(error.response?.data?.message || "Your report could not be submitted.");
    } finally {
      setSending(false);
    }
  }

  return <div className="report-action-wrap">
    <button className="report-link" onClick={()=>setOpen(value=>!value)}>Report</button>
    {open&&<form className="report-form" onSubmit={submit}>
      <label>Reason<select value={reason} onChange={event=>setReason(event.target.value)}><option value="spam">Spam</option><option value="harassment">Harassment</option><option value="misinformation">Misinformation</option><option value="inappropriate">Inappropriate content</option><option value="fraud">Fraud</option><option value="other">Other</option></select></label>
      <label>Details<textarea value={details} onChange={event=>setDetails(event.target.value)} maxLength={1200} placeholder="Add context to help the moderators review this report."/></label>
      <div><button type="button" onClick={()=>setOpen(false)}>Cancel</button><button type="submit" disabled={sending}>{sending?"Sending…":"Send report"}</button></div>
    </form>}
    {message&&<small className="report-feedback" role="status">{message}</small>}
  </div>;
}

export default function AdminPanel({ user }) {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("open");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!user || !["admin","moderator"].includes(user.role)) return;
    let active = true;
    setLoading(true);
    api.get(`/reports?status=${status}`).then(response => {
      if (active) setReports(response.data.data.reports);
    }).catch(error => {
      if (active) setNotice(error.response?.data?.message || "The moderation queue could not be loaded.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user, status]);

  async function review(report, nextStatus) {
    try {
      const response = await api.patch(`/reports/${report._id}`, { status: nextStatus });
      setReports(current => current.filter(item => item._id !== report._id));
      setNotice(response.data.message);
    } catch (error) {
      setNotice(error.response?.data?.message || "The moderation decision could not be saved.");
    }
  }

  if (!user || !["admin","moderator"].includes(user.role)) return null;
  return <section className="section moderation-section" id="moderation"><div className="section-heading"><div><span className="kicker">KEEPING THIS SPACE HEALTHY</span><h2>Moderation workspace.</h2><p>Review community reports and record a clear outcome.</p></div><span className="moderation-label"><ShieldAlert size={15}/> Team tools</span></div>
    <div className="moderation-toolbar"><div className="moderation-tabs">{["open","reviewing","resolved","dismissed"].map(value=><button className={status===value?"selected":""} key={value} onClick={()=>setStatus(value)}>{value}</button>)}</div><span>{reports.length} reports</span></div>
    {notice&&<p className="moderation-notice" role="status">{notice}</p>}
    {loading?<p className="moderation-empty">Loading moderation queue…</p>:reports.length===0?<p className="moderation-empty">No reports in this queue. You're up to date.</p>:<div className="report-list">{reports.map(report=><article className="report-card" key={report._id}><div className="report-meta"><span>{report.targetType} · {report.reason}</span><small>Submitted by {report.reporter?.name||"A member"} · {new Date(report.createdAt).toLocaleDateString()}</small></div><p>{report.details||"No additional details were provided."}</p><code>{report.targetId}</code><div className="report-actions">{status==="open"&&<button onClick={()=>review(report,"reviewing")}>Start review</button>}<button onClick={()=>review(report,"resolved")}>Resolve</button><button className="subtle" onClick={()=>review(report,"dismissed")}>Dismiss</button></div></article>)}</div>}
  </section>;
}
