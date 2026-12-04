import { useEffect, useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import api from "./api.js";

export default function NotificationCenter({ user }) {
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

