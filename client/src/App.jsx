import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plane, Ship, Hotel, CarFront, Compass, UserRound, LogOut, Menu, ArrowRight, CalendarDays, MapPin, Star, ShieldCheck, LayoutDashboard, Search, X } from 'lucide-react';
import api from './api';
import { useAuth } from './AuthContext';
import HotelDetail from './HotelDetail';
const types = [{type:'flight',label:'Flights',Icon:Plane},{type:'boat',label:'Boats',Icon:Ship},{type:'car',label:'Cars',Icon:CarFront},{type:'stay',label:'Hotels & stays',Icon:Hotel}];
function Navbar() {
  const { user, logout } = useAuth(); const [open,setOpen]=useState(false);
  return <header className="nav-wrap"><nav className="nav container">
    <Link to="/" className="brand"><span className="brand-mark">Z</span><span>ZAD<small>TRAVEL & EXPERIENCES</small></span></Link>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
    <div className={`nav-links ${open?'show':''}`}><Link to="/explore">Explore</Link>{types.map(({type,label,Icon})=><Link key={type} to={`/explore?type=${type}`}><Icon size={17}/>{label}</Link>)}
      {user ? <><Link to="/my-trips"><Compass size={17}/>My trips</Link>{user.role==='admin'&&<Link to="/admin"><LayoutDashboard size={17}/>Admin</Link>}<button className="nav-logout" onClick={logout}><LogOut size={16}/>Logout</button></> : <Link className="nav-sign" to="/login"><UserRound size={17}/>Sign in</Link>}
    </div>
  </nav></header>;
}
function ServiceCard({item}) {
  const Icon=types.find(t=>t.type===item.type)?.Icon||Compass;
  return <article className="service-card"><div className="card-photo" style={{backgroundImage:`url("${item.image}")`}}><span className="type-tag"><Icon size={14}/>{item.type}</span>{item.featured&&<span className="featured">ZAD SELECT</span>}</div><div className="card-body"><div className="muted"><MapPin size={14}/>{item.location}</div><h3>{item.title}</h3><p>{item.description}</p><div className="card-bottom"><strong>{item.currency} {item.price.toLocaleString()}<small> / person or day*</small></strong><Link to={`/service/${item._id}`} className="round-link" aria-label="View service"><ArrowRight/></Link></div></div></article>;
}
function Home() {
 const [items,setItems]=useState([]); useEffect(()=>{api.get('/services?featured=true').then(r=>setItems(r.data)).catch(()=>{});},[]);
 return <><section className="hero"><div className="hero-bg"></div><div className="hero-content container"><div className="eyebrow"><span></span> THE WORLD, CURATED FOR YOU</div><h1>Go beyond<br/><em>the ordinary.</em></h1><p>Journeys shaped around you. From the first flight to your last unforgettable view, discover travel with a finer touch.</p><div className="hero-actions"><Link to="/explore" className="btn btn-gold">Plan your journey <ArrowRight size={18}/></Link><a href="#signature" className="text-link">Discover ZAD <span>↓</span></a></div><div className="hero-note"><ShieldCheck size={16}/> Thoughtfully planned. Seamlessly managed.</div></div><div className="hero-side">ZAD / JOURNEYS 001 — ∞</div></section>
 <section className="booking-strip container">{types.map(({type,label,Icon})=><Link to={`/explore?type=${type}`} key={type} className="booking-option"><Icon/><span>{label}</span><ArrowRight size={16}/></Link>)}</section>
 <section className="section container" id="signature"><div className="section-head"><div><div className="eyebrow dark">A WORLD OF POSSIBILITIES</div><h2>Your next story<br/><em>starts here.</em></h2></div><Link to="/explore" className="text-link dark-link">Explore all experiences <ArrowRight size={17}/></Link></div><div className="cards-grid">{items.map(item=><ServiceCard key={item._id} item={item}/>)}</div></section>
 <section className="manifesto"><div className="container manifesto-inner"><div className="eyebrow">THE ZAD DIFFERENCE</div><h2>More than a destination.<br/><em>A feeling you take home.</em></h2><p>One place to shape your journey, bring every detail together, and keep your travel plans close at hand.</p><Link to="/explore" className="btn btn-outline">Build your trip <ArrowRight size={18}/></Link></div></section>
 <section className="section container"><div className="section-head"><div><div className="eyebrow dark">TRAVEL, WITH CONFIDENCE</div><h2>Every detail.<br/><em>In your hands.</em></h2></div></div><div className="benefits"><div><Compass/><h3>Make it yours</h3><p>Mix stays, transport and experiences into a journey that feels personal.</p></div><div><ShieldCheck/><h3>One clear itinerary</h3><p>See your booking status and trip details together in your account.</p></div><div><Star/><h3>Real experiences</h3><p>Share your feedback and help fellow travelers discover their next favorite place.</p></div></div></section>
 <Footer/></>;
}

function Explore() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState(params.get('search') || '');
  const type = params.get('type') || '';

  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [maxPrice, setMaxPrice] = useState(1000);

  useEffect(() => {
    api.get('/services', { params: { type, search } })
      .then(r => setItems(r.data))
      .catch(() => setItems([]));
  }, [type, search]);

  const hotelMode = type === 'stay';

  const hotelResults = items.filter(item => {
    const matchesDestination =
      !destination ||
      item.location?.toLowerCase().includes(destination.toLowerCase()) ||
      item.title?.toLowerCase().includes(destination.toLowerCase());

    const matchesPrice = Number(item.price) <= Number(maxPrice);

    return matchesDestination && matchesPrice;
  });

  function searchHotels(e) {
    e.preventDefault();
    setSearch(destination);
  }

  return (
    <main className="page container">
      <div className="eyebrow dark">
        FIND YOUR NEXT EXPERIENCE
      </div>

      <h1 className="page-title">
        {hotelMode ? <>Find your <em>stay.</em></> : <>Explore <em>the world.</em></>}
      </h1>

      <p className="page-lead">
        {hotelMode
          ? 'Discover stays, compare options and find the right place for your journey.'
          : 'Flights, sea journeys, stays and the freedom to make it your own.'}
      </p>

      {hotelMode ? (
        <>
          <form className="hotel-search" onSubmit={searchHotels}>
            <label>
              Destination
              <input
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="Where are you going?"
              />
            </label>

            <label>
              Check-in
              <input
                type="date"
                value={checkIn}
                min={new Date().toISOString().slice(0, 10)}
                onChange={e => setCheckIn(e.target.value)}
                required
              />
            </label>

            <label>
              Check-out
              <input
                type="date"
                value={checkOut}
                min={checkIn || new Date().toISOString().slice(0, 10)}
                onChange={e => setCheckOut(e.target.value)}
                required
              />
            </label>

            <label>
              Guests
              <select value={guests} onChange={e => setGuests(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(n =>
                  <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>
                )}
              </select>
            </label>

            <label>
              Rooms
              <select value={rooms} onChange={e => setRooms(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map(n =>
                  <option key={n} value={n}>{n} room{n > 1 ? 's' : ''}</option>
                )}
              </select>
            </label>

            <button className="btn btn-blue" type="submit">
              Search stays <Search size={17} />
            </button>
          </form>

          <div className="hotel-layout">
            <aside className="hotel-filters">
              <h3>Filter by</h3>

              <label>
                Maximum price
                <strong>{maxPrice} EUR</strong>
                <input
                  type="range"
                  min="50"
                  max="2000"
                  step="50"
                  value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                />
              </label>

              <button
                className="btn btn-outline full"
                onClick={() => {
                  setDestination('');
                  setSearch('');
                  setMaxPrice(1000);
                }}
              >
                Reset filters
              </button>
            </aside>

            <section className="hotel-results">
              <div className="results-heading">
                <h2>Stays in {destination || 'our destinations'}</h2>
                <span>{hotelResults.length} properties</span>
              </div>

              {hotelResults.map(item => (
                <article className="hotel-result-card" key={item._id}>
                  <img src={item.image} alt={item.title} />

                  <div className="hotel-result-info">
                    <div className="muted">
                      <MapPin size={14} /> {item.location}
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.description}</p>

                    <div className="hotel-result-bottom">
                      <strong>
                        {item.currency} {Number(item.price).toLocaleString()}
                        <small> / night (sample listing)</small>
                      </strong>

                      <Link to={`/service/${item._id}`} className="btn btn-blue">
                        View property <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}

              {!hotelResults.length && (
                <div className="empty">
                  No stays found. Try another destination or increase your price limit.
                </div>
              )}
            </section>
          </div>
        </>
      ) : (
        <>
          <div className="filter-row">
            <div className="searchbox">
              <Search />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search destinations or experiences"
              />
            </div>

            <div className="type-filters">
              <button className={!type ? 'active' : ''} onClick={() => setParams({})}>
                All
              </button>

              {types.map(t => (
                <button
                  className={type === t.type ? 'active' : ''}
                  key={t.type}
                  onClick={() => setParams({ type: t.type })}
                >
                  <t.Icon size={15} /> {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cards-grid">
            {items.map(item => <ServiceCard key={item._id} item={item} />)}
          </div>

          {!items.length && (
            <div className="empty">No experiences found yet. Try another search.</div>
          )}
        </>
      )}

      <Footer />
    </main>
  );
}

function ServiceDetail({id}) {
 const [item,setItem]=useState(null); const [date,setDate]=useState(''); const [people,setPeople]=useState(1); const [notes,setNotes]=useState(''); const [message,setMessage]=useState(''); const {user}=useAuth(); const nav=useNavigate();
 useEffect(()=>{api.get('/services').then(r=>setItem(r.data.find(x=>x._id===id)||null)).catch(()=>{});},[id]);
 async function book(){if(!user){nav('/login');return;}try{const r=await api.post('/bookings',{serviceIds:[id],travelDate:date,passengers:Number(people),notes});setMessage(`Booking request ${r.data.bookingCode} created. Status: ${r.data.status}.`);}catch(e){setMessage(e.response?.data?.message||'Could not create booking.');}}
 if(!item)return <main className="page container"><p>Loading experience…</p></main>;
 return <main className="page container detail"><Link to="/explore" className="text-link dark-link">← Back to explore</Link><div className="detail-grid"><div><img className="detail-image" src={item.image} alt={item.title}/><div className="eyebrow dark">{item.type.toUpperCase()} / ZAD SELECT</div><h1 className="page-title">{item.title}</h1><p className="muted"><MapPin size={15}/>{item.location}</p><p className="detail-description">{item.description}</p></div><aside className="booking-box"><div className="eyebrow dark">MAKE IT YOURS</div><h2>Plan this <em>experience.</em></h2><label>Travel date<input type="date" value={date} onChange={e=>setDate(e.target.value)} min={new Date().toISOString().slice(0,10)}/></label><label>Travelers / quantity<input type="number" min="1" max="20" value={people} onChange={e=>setPeople(e.target.value)}/></label><label>Trip notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Any special requests?"/></label><div className="price-line"><span>Estimated total</span><strong>{item.currency} {(item.price*Number(people||1)).toLocaleString()}</strong></div><button className="btn btn-blue full" disabled={!date||Number(people)<1} onClick={book}>Request booking <ArrowRight/></button><small>Booking request only. Supplier confirmation and payment are handled separately.</small>{message&&<p className="notice">{message}</p>}</aside></div><Footer/></main>;
}
function AuthPage({register=false}) {
 const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const {login,register:signup}=useAuth();const nav=useNavigate();
 async function submit(e){e.preventDefault();setError('');try{const u=register?await signup(name,email,password):await login(email,password);nav(u.role==='admin'?'/admin':'/my-trips');}catch(err){setError(err.response?.data?.message||'Please try again.');}}
 return <main className="auth-page"><div className="auth-card"><Link to="/" className="brand"><span className="brand-mark">Z</span><span>ZAD<small>TRAVEL & EXPERIENCES</small></span></Link><div className="eyebrow dark">{register?'YOUR JOURNEY BEGINS':'WELCOME BACK'}</div><h1>{register?'Create your account':'Sign in to ZAD'}<em>.</em></h1><p>{register?'Keep your travel plans and reservations together.':'Your next adventure is just a step away.'}</p><form onSubmit={submit}>{register&&<label>Full name<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label>}<label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label>Password<input type="password" minLength="8" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete={register?'new-password':'current-password'}/></label>{error&&<div className="error">{error}</div>}<button className="btn btn-blue full">{register?'Create account':'Sign in'} <ArrowRight/></button></form><div className="auth-switch">{register?'Already have an account?':'New to ZAD?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create account'}</Link></div></div></main>;
}
function MyTrips(){const [items,setItems]=useState([]);const [err,setErr]=useState('');useEffect(()=>{api.get('/bookings/mine').then(r=>setItems(r.data)).catch(e=>setErr(e.response?.data?.message||'Please sign in.'));},[]);return <main className="page container"><div className="eyebrow dark">YOUR TRAVEL SPACE</div><h1 className="page-title">My <em>journeys.</em></h1><p className="page-lead">Your upcoming plans, booking status and past travel—all in one place.</p>{err&&<p className="error">{err}</p>}<div className="trip-list">{items.map(b=><article className="trip" key={b._id}><div><div className="muted">{b.bookingCode} · {new Date(b.createdAt).toLocaleDateString()}</div><h3>{b.items.map(i=>i.service?.title).filter(Boolean).join(' + ')}</h3><p><CalendarDays size={15}/> Travel date: {b.travelDate} · {b.passengers} traveler(s)</p></div><div className="trip-meta"><span className={`status ${b.status}`}>{b.status}</span><strong>{b.currency} {b.total}</strong></div></article>)}</div>{!items.length&&!err&&<div className="empty">No reservations yet. Your next journey is waiting.</div>}<Footer/></main>}
function Admin(){const [items,setItems]=useState([]);const [bookings,setBookings]=useState([]) ;
const [form,setForm]=useState({
  type:'stay',
  title:'',
  location:'',
  description:'',
  image:'',
  price:0,
  currency:'EUR',
  capacity:1,
  featured:false,
  details:{
    rating:4,
    address:'',
    amenities:[],
    gallery:[],
    roomOptions:[]
  }
})
const [detailsJson,setDetailsJson]=useState('{}');
const [editing,setEditing]=useState(null);
const [msg,setMsg]=useState('');
const [uploading,setUploading]=useState(false);
async function load(){try{const [s,b]=await Promise.all([api.get('/services'),api.get('/bookings')]);setItems(s.data);setBookings(b.data);}catch(e){setMsg(e.response?.data?.message||'Admin access required.');}}useEffect(()=>{load();},[]);
async function save(e) {
  e.preventDefault();

  let details = {};

  try {
    details = form.type === 'stay'
      ? JSON.parse(detailsJson)
      : form.details || {};
  } catch {
    setMsg('Hotel details must be valid JSON.');
    return;
  }

  const payload = { ...form, details };

  try {
    if (editing) {
      await api.put(`/services/${editing}`, payload);
    } else {
      await api.post('/services', payload);
    }

    setMsg('Experience saved.');
    setEditing(null);

    setForm({
      type: 'stay',
      title: '',
      location: '',
      description: '',
      image: '',
      price: 0,
      currency: 'EUR',
      capacity: 1,
      featured: false,
      details: {
        rating: 4,
        address: '',
        amenities: [],
        gallery: [],
        roomOptions: []
      }
    });

    setDetailsJson('{}');
    await load();

  } catch (e) {
    setMsg(e.response?.data?.message || 'Save failed.');
  }
}
async function remove(id){if(!confirm('Delete this experience?'))return;try{await api.delete(`/services/${id}`);load();}catch(e){setMsg(e.response?.data?.message||'Delete failed.');}}
 async function imageUpload(e){const file=e.target.files[0];if(!file)return;const data=new FormData();data.append('image',file);setUploading(true);try{const r=await api.post('/upload',data,{headers:{'Content-Type':'multipart/form-data'}});setForm(f=>({...f,image:r.data.url}));setMsg('Image uploaded. Save the experience to publish it.');}catch(err){setMsg(err.response?.data?.message||'Upload failed.');}finally{setUploading(false);}}
 async function status(id,status){try{await api.patch(`/bookings/${id}/status`,{status});load();}catch(e){setMsg(e.response?.data?.message||'Status update failed.');}}
 return <main className="page container admin-page"><div className="eyebrow dark">ZAD MANAGEMENT</div><h1 className="page-title">Admin <em>studio.</em></h1><p className="page-lead">Manage your experiences, imagery and customer reservations.</p>{msg&&<p className="notice">{msg}</p>}<div className="admin-grid"><section className="admin-panel"><h2>{editing?'Edit experience':'Add experience'}</h2><form onSubmit={save}><label>Service type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{types.map(t=><option value={t.type} key={t.type}>{t.label}</option>)}</select></label><label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label><label>Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label>Price<input type="number" min="0" required value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})}/></label><label>Currency<input value={form.currency} onChange={e=>setForm({...form,currency:e.target.value.toUpperCase()})}/></label><label>Capacity<input type="number" min="1" value={form.capacity} onChange={e=>setForm({...form,capacity:Number(e.target.value)})}/></label><label>Image URL<input value={form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="Paste image URL or upload below"/></label><label className="upload-label">Upload image from your computer<input type="file" accept="image/*" onChange={imageUpload}/></label>{uploading&&<small>Uploading image…</small>}{form.image&&<img className="upload-preview" src={form.image} alt="Preview"/>}<label className="check-label"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/> Featured on homepage</label><button className="btn btn-blue full">{editing?'Update experience':'Create experience'}</button>{editing&&<button type="button" className="btn btn-outline full" onClick={()=>{setEditing(null);setForm({type:'stay',title:'',location:'',description:'',image:'',price:0,currency:'EUR',capacity:1,featured:false});}}>Cancel edit</button>}</form></section><section className="admin-panel"><h2>Experiences <span className="count">{items.length}</span></h2>{items.map(i=><div className="admin-item" key={i._id}><img src={i.image} alt=""/><div><strong>{i.title}</strong><small>{i.type} · {i.currency} {i.price}</small></div><button onClick={()=>{setEditing(i._id);setForm({...i});window.scrollTo({top:0,behavior:'smooth'});}}>Edit</button><button className="danger" onClick={()=>remove(i._id)}>Delete</button></div>)}<h2 className="booking-title">Reservations <span className="count">{bookings.length}</span></h2>{bookings.map(b=><div className="admin-booking" key={b._id}><strong>{b.bookingCode}</strong><small>{b.user?.name} · {b.items.map(i=>i.service?.title).filter(Boolean).join(', ')}</small><small>{b.travelDate} · {b.currency} {b.total}</small><select value={b.status} onChange={e=>status(b._id,e.target.value)}><option>pending</option><option>confirmed</option><option>cancelled</option><option>completed</option></select></div>)}</section></div><Footer/></main>}
function Footer(){return <footer className="footer"><div className="container footer-inner"><Link to="/" className="brand"><span className="brand-mark">Z</span><span>ZAD<small>TRAVEL & EXPERIENCES</small></span></Link><p>Explore beyond the ordinary.</p><span>© {new Date().getFullYear()} ZAD Travel. Travel thoughtfully.</span></div></footer>}
export default function App(){return <><Navbar/><Routes><Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/><Route path="/service/:id" element={<ServiceRoute/>}/><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage register/>}/><Route path="/my-trips" element={<MyTrips/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<main className="page container"><h1>Page not found</h1><Link to="/">Back home</Link></main>}/></Routes></>}

import { useParams } from 'react-router-dom';

function ServiceRoute() {
  const { id } = useParams();
  const [item, setItem] = useState(null);

  useEffect(() => {
    api.get('/services')
      .then(r => setItem(r.data.find(x => x._id === id) || null))
      .catch(() => setItem(null));
  }, [id])

  if (!item) {
    return <main className="page container"><p>Loading experience…</p></main>;
  }

  if (item.type === 'stay') {
    return <HotelDetail id={id} />;
  }
  return <ServiceDetail id={id} />;
}

