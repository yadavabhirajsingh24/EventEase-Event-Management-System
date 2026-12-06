import React, { useEffect, useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
const API = "/api";
function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [events, setEvents] = useState([]);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  async function request(path, options={}) {
    const r = await fetch(API + path, { ...options, headers: { ...headers, ...(options.headers || {}) } });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.message || "Something went wrong");
    return data;
  }
  async function loadEvents() { try { setEvents(await request("/events?all=true")); } catch(e) { setNotice(e.message); } }
  useEffect(() => { loadEvents(); }, []);
  function logout() { localStorage.clear(); setToken(""); setUser(null); navigate("/"); }
  async function login(e) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    try { const data = await request("/auth/login", { method:"POST", body:JSON.stringify({email:f.get("email"),password:f.get("password")}) });
      localStorage.setItem("token",data.token); localStorage.setItem("user",JSON.stringify(data.user));
      setToken(data.token); setUser(data.user); setNotice("Welcome, " + data.user.name); navigate("/");
    } catch(err) { setNotice(err.message); }
  }
  async function register(e) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    try { await request("/auth/register",{method:"POST",body:JSON.stringify({name:f.get("name"),email:f.get("email"),password:f.get("password")})});
      setNotice("Account created. Please log in."); navigate("/login");
    } catch(err) { setNotice(err.message); }
  }
  async function createEvent(e) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    try { await request("/events",{method:"POST",body:JSON.stringify(Object.fromEntries(f))}); setNotice("Event created"); e.currentTarget.reset(); loadEvents(); }
    catch(err) { setNotice(err.message); }
  }
  async function book(id) {
    try { await request(`/bookings/${id}`,{method:"POST"}); setNotice("Your seat is confirmed!"); }
    catch(err) { setNotice(err.message); }
  }
  return <div className="app">
    <header><Link className="brand" to="/">✦ EventEase</Link><nav><Link to="/">Events</Link>{token && <Link to="/history">My bookings</Link>}{user && ["SUPER_ADMIN","ORGANISER"].includes(user.role) && <Link to="/manage">Manage</Link>}{user ? <button className="outline" onClick={logout}>Log out</button> : <><Link to="/login">Login</Link><Link className="nav-cta" to="/register">Sign up</Link></>}</nav></header>
    <main>{notice && <div className="notice" onClick={()=>setNotice("")}>{notice} ×</div>}
      <Routes>
        <Route path="/" element={<><section className="hero"><p className="eyebrow">DISCOVER · CONNECT · EXPERIENCE</p><h1>Find your next<br/><span>great experience.</span></h1><p>Explore events, reserve your place and keep every booking organised.</p><a href="#events" className="cta">Explore events ↓</a></section><section id="events"><div className="section-head"><div><p className="eyebrow">WHAT'S HAPPENING</p><h2>Upcoming events</h2></div><span>{events.filter(x=>x.status==="PUBLISHED").length} events</span></div><div className="cards">{events.filter(x=>x.status==="PUBLISHED").map(ev=><article className="event-card" key={ev._id}><div className="event-top"><span className="pill">LIVE EVENT</span><span>{new Date(ev.date).toLocaleDateString()}</span></div><h3>{ev.title}</h3><p>{ev.description}</p><div className="meta">⌖ {ev.venue}</div><div className="event-bottom"><span>{Math.max(0,ev.capacity-ev.bookedCount)} seats left</span><button onClick={()=>token?book(ev._id):navigate("/login")}>Book seat →</button></div></article>)}</div>{!events.some(x=>x.status==="PUBLISHED")&&<div className="empty">No published events yet. An organiser can publish the first event.</div>}</section></>}/>
        <Route path="/login" element={<section className="auth"><p className="eyebrow">WELCOME BACK</p><h2>Sign in to EventEase</h2><form onSubmit={login}><label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required/></label><button className="cta">Login</button></form><p>New here? <Link to="/register">Create an account</Link></p></section>}/>
        <Route path="/register" element={<section className="auth"><p className="eyebrow">GET STARTED</p><h2>Create participant account</h2><form onSubmit={register}><label>Full name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" minLength="8" required/></label><button className="cta">Create account</button></form><p>Already registered? <Link to="/login">Login</Link></p></section>}/>
        <Route path="/manage" element={<section><p className="eyebrow">ORGANISER WORKSPACE</p><h2>Create an event</h2>{user&&<p>Signed in as {user.name} · {user.role}</p>}<form className="event-form" onSubmit={createEvent}><label>Event title<input name="title" required/></label><label>Venue<input name="venue" required/></label><label>Date and time<input name="date" type="datetime-local" required/></label><label>Capacity<input name="capacity" type="number" min="1" required/></label><label>Description<textarea name="description" required/></label><label>Status<select name="status"><option value="DRAFT">Draft</option><option value="PUBLISHED">Publish</option></select></label><button className="cta">Save event</button></form></section>}/>
        <Route path="/history" element={<History request={request}/>}/>
      </Routes>
    </main><footer>EventEase · Full-stack Event Management System · Capstone Project</footer>
  </div>;
}
function History({request}) {
  const [items,setItems]=useState([]),[error,setError]=useState("");
  useEffect(()=>{request("/bookings/mine").then(setItems).catch(e=>setError(e.message));},[]);
  async function cancel(id) { try { await request(`/bookings/${id}/cancel`,{method:"PATCH"}); setItems(await request("/bookings/mine")); } catch(e){setError(e.message);} }
  return <section><p className="eyebrow">YOUR ACTIVITY</p><h2>My bookings</h2>{error&&<p>{error}</p>}{items.map(b=><article className="history" key={b._id}><div><h3>{b.event?.title || "Event removed"}</h3><p>{b.event?.venue} · {b.status}</p></div>{b.status==="CONFIRMED"&&<button className="outline" onClick={()=>cancel(b._id)}>Cancel booking</button>}</article>)}</section>;
}
export default App;
