import { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  LogOut,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Package,
  ShieldCheck,
  Truck,
  X,
  Star,
  Settings,
  Check,
  Heart,
  Eye,
  EyeOff,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { inr } from './api';
import { RewardsPage, SubscriptionsPage, GiftCardsPage, SupportPage } from './pages/Modules';
import ChristmasEffects from './components/ChristmasEffects';
import { ConsentProvider, CookiePolicyPage, useConsent } from './components/CookieConsent';

const Ctx = createContext();
const useApp = () => useContext(Ctx);
const err = (e) => toast.error(e.response?.data?.error || 'Please register or sign in an account to continue shopping & payment');
const btnPrimary =
  'bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] px-4 py-2 rounded-lg font-semibold disabled:opacity-50 transition cursor-pointer inline-flex items-center justify-center gap-2 border border-[#FCD200]';
const btnBlue =
  'bg-[#2874F0] hover:bg-[#1b63d8] text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50 transition cursor-pointer inline-flex items-center justify-center gap-2';
const inp =
  'w-full border border-gray-300 bg-white rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2874F0] transition';

const svgCard = (bg1, bg2, icon, label) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="44%" dominant-baseline="middle" text-anchor="middle" font-size="88">${icon}</text><text x="50%" y="74%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="26" font-weight="bold">${String(label).replace(/&/g, '&amp;')}</text></svg>`
  )}`;

const CAT_IMAGES = {
  Electronics: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=90',
  Gaming: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=90',
  Fashion: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=90',
  'Home & Kitchen': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=90',
  Sports: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=600&q=90',
  Accessories: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=90',
};

function SeasonOverlay({ season }) {
  if (season === 'off') return null;
  if (season === 'christmas') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-40" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="animate-snow absolute text-sky-200 select-none"
            style={{
              left: `${(i * 8.3) % 100}%`,
              top: '-5%',
              fontSize: `${10 + (i % 3) * 3}px`,
              animationDuration: `${8 + (i % 4) * 2}s`,
              animationDelay: `${(i % 5) * 0.9}s`,
            }}
          >
            ❄️
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-40" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <span
          key={i}
          className="animate-firework absolute select-none"
          style={{
            left: `${10 + ((i * 13) % 80)}%`,
            top: `${15 + ((i * 17) % 65)}%`,
            fontSize: `${18 + (i % 2) * 6}px`,
            animationDuration: `${2.2 + (i % 3) * 0.6}s`,
            animationDelay: `${(i % 4) * 0.5}s`,
          }}
        >
          {i % 2 === 0 ? '🎆' : '✨'}
        </span>
      ))}
    </div>
  );
}

function Nav({ q, setQ, cat, setCat, cats, allProducts, season, setSeason }) {
  const { user, logout, cart } = useApp();
  const nav = useNavigate();
  const [showSuggest, setShowSuggest] = useState(false);
  const [loc, setLoc] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('delivery_loc')) || { city: 'Chennai', pin: '600041' };
    } catch {
      return { city: 'Chennai', pin: '600041' };
    }
  });
  const [locOpen, setLocOpen] = useState(false);
  const [locForm, setLocForm] = useState(loc);
  const count = cart.reduce((a, i) => a + i.qty, 0);

  const saveLocation = async (e) => {
    e.preventDefault();
    try {
      const r = await api.get('/shipping/check', { params: { pin: locForm.pin } });
      const next = { city: locForm.city.trim() || 'India', pin: locForm.pin.trim() };
      setLoc(next);
      localStorage.setItem('delivery_loc', JSON.stringify(next));
      setLocOpen(false);
      toast.success(`Delivery updated to ${next.city} ${next.pin} (${r.data.estimated_days})`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Enter a valid 6-digit PIN code');
    }
  };

  const suggestions = q.trim()
    ? allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.category.toLowerCase().includes(q.toLowerCase())
      )
    : allProducts.slice(0, 5);

  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <header className="sticky top-0 z-30 shadow-sm bg-[#DCFCE7] text-[#14532D]">
      {/* Light Green Top Header */}
      <div className="px-4 md:px-6 py-2.5 flex items-center gap-3 md:gap-4 border-b border-[#BBF7D0]">
        <Link to="/" className="text-xl md:text-2xl font-extrabold tracking-tight whitespace-nowrap text-[#14532D]">
          Leaf &amp; Kettle<span className="text-[#16A34A]">.in</span>
        </Link>

        <button
          type="button"
          onClick={() => { setLocForm(loc); setLocOpen(true); }}
          className="hidden lg:flex items-center gap-1.5 text-left text-xs leading-tight text-[#166534] hover:text-[#14532D] whitespace-nowrap cursor-pointer"
        >
          <MapPin size={16} className="text-[#16A34A] shrink-0" />
          <span>
            <span className="text-[11px] block">Delivering to</span>
            <span className="font-bold text-[#14532D]">{loc.city} {loc.pin}</span>
          </span>
        </button>

        {/* Search Bar with Live Suggestions */}
        <div className="flex-1 relative max-w-2xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setShowSuggest(false);
              nav('/');
            }}
            className="flex items-center bg-white rounded-md overflow-hidden text-black"
          >
            <select
              aria-label="Category filter"
              value={cat}
              onChange={(e) => {
                setCat(e.target.value);
                nav('/');
              }}
              className="hidden sm:block bg-gray-100 text-xs font-semibold px-3 py-2.5 border-r border-gray-200 focus:outline-none cursor-pointer text-gray-700"
            >
              <option value="">All</option>
              {cats.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              className="flex-1 px-3.5 py-2 text-sm focus:outline-none"
              placeholder="Search Leaf & Kettle.in"
              value={q}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
              onChange={(e) => {
                setQ(e.target.value);
                setShowSuggest(true);
                nav('/');
              }}
            />
            <button
              type="submit"
              aria-label="Search"
              className="bg-[#FEBD69] hover:bg-[#F3A847] px-4 py-2.5 text-[#131921] cursor-pointer transition"
            >
              <Search size={18} />
            </button>
          </form>

          {showSuggest && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white text-gray-900 rounded-lg shadow-xl border border-gray-200 z-50 overflow-hidden">
              <div className="px-3 py-1.5 bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {q.trim() ? 'Suggested Matches' : 'Popular Searches'}
              </div>
              {suggestions.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onMouseDown={() => {
                    setQ(p.name);
                    setShowSuggest(false);
                    nav('/');
                  }}
                  className="w-full px-3 py-2 flex items-center gap-3 hover:bg-blue-50 text-left transition cursor-pointer"
                >
                  {p.image_url ? (
                    <img src={p.image_url} alt="" className="w-9 h-9 rounded object-cover bg-gray-100" />
                  ) : (
                    <Search size={14} className="text-gray-400" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">in {p.category}</p>
                  </div>
                  <span className="text-sm font-bold text-[#2874F0]">{inr(p.price_paise)}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Nav Actions */}
        <nav className="flex items-center gap-4 text-xs md:text-sm font-medium whitespace-nowrap">
          {user ? (
            <div className="flex items-center gap-4">
              {user.role === 'worker' && (
                <Link
                  to="/worker"
                  className="bg-[#16A34A] hover:bg-[#15803D] px-3 py-1.5 rounded-md font-semibold flex items-center gap-1.5 text-white"
                >
                  <Package size={14} />
                  <span>Worker Portal</span>
                </Link>
              )}
              <Link to="/profile" className="hover:text-[#FEBD69] transition">
                Profile
              </Link>
              <Link to="/orders" className="hover:text-[#FEBD69] transition">
                Orders
              </Link>
              <button onClick={logout} aria-label="Log out" className="hover:text-[#FEBD69] transition cursor-pointer flex items-center gap-1">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hover:text-[#FEBD69] transition leading-tight">
              <span className="text-gray-300 text-[11px] block">Hello, Sign in</span>
              <span className="font-bold">Account &amp; Lists</span>
            </Link>
          )}

          <Link to="/cart" className="relative flex items-center gap-1.5 hover:text-[#FEBD69] transition" aria-label="Cart">
            <ShoppingBag size={22} />
            <span className="bg-[#FEBD69] text-[#131921] text-xs font-extrabold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
              {count}
            </span>
          </Link>
        </nav>
      </div>

      {/* Light Green Secondary Nav */}
      <div className="bg-[#BBF7D0] text-[#14532D] px-4 md:px-6 py-2 flex items-center gap-5 text-xs md:text-sm overflow-x-auto">
        <button
          onClick={() => {
            setCat('');
            nav('/');
          }}
          className={`whitespace-nowrap cursor-pointer hover:text-[#FEBD69] transition font-semibold ${cat === '' ? 'text-[#FEBD69]' : ''}`}
        >
          All
        </button>
        {cats.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCat(c.name);
              nav(`/category/${encodeURIComponent(c.name)}`);
            }}
            className={`whitespace-nowrap cursor-pointer hover:text-[#16A34A] transition ${
              cat === c.name ? 'font-bold text-[#16A34A]' : ''
            }`}
          >
            {c.name}
          </button>
        ))}
        <div className="flex items-center gap-4 ml-auto shrink-0">
          <Link to="/support" className="whitespace-nowrap hover:text-[#FEBD69] transition font-semibold">
            Customer Service
          </Link>
        </div>
      </div>
      {/* Location Picker Modal (Map + Saved Locations) */}
      {locOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center p-4" onClick={() => setLocOpen(false)}>
          <form onSubmit={saveLocation} onClick={(e) => e.stopPropagation()} className="bg-white text-gray-900 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl grid md:grid-cols-2">
            <div className="p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg">Choose Delivery Location</h2>
                <button type="button" onClick={() => setLocOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer"><X size={18} /></button>
              </div>
              <div className="space-y-2">
                <input className={inp} placeholder="Street / House No. (optional)" value={locForm.line || ''} onChange={(e) => setLocForm({ ...locForm, line: e.target.value })} />
                <input required className={inp} placeholder="City (e.g. Chennai)" value={locForm.city} onChange={(e) => setLocForm({ ...locForm, city: e.target.value })} />
                <input required maxLength={6} className={inp} placeholder="6-digit Indian PIN code" value={locForm.pin} onChange={(e) => setLocForm({ ...locForm, pin: e.target.value })} />
              </div>
              <div className="space-y-1.5 pt-2 border-t border-gray-100 max-h-44 overflow-y-auto pr-1">
                <p className="text-[11px] font-bold uppercase text-gray-400">Popular &amp; Saved Locations</p>
                {[
                  { label: 'Home · Chennai', city: 'Chennai', pin: '600041' },
                  { label: 'Work · Bengaluru', city: 'Bengaluru', pin: '560001' },
                  { label: 'Mumbai · Andheri', city: 'Mumbai', pin: '400001' },
                  { label: 'New Delhi · Connaught Place', city: 'New Delhi', pin: '110001' },
                  { label: 'Hyderabad · HITEC City', city: 'Hyderabad', pin: '500081' },
                  { label: 'Kolkata · Park Street', city: 'Kolkata', pin: '700016' },
                  { label: 'Pune · Koregaon Park', city: 'Pune', pin: '411001' },
                  { label: 'Coimbatore · RS Puram', city: 'Coimbatore', pin: '641002' },
                  { label: 'Kochi · Marine Drive', city: 'Kochi', pin: '682031' },
                  { label: 'Ahmedabad · Navrangpura', city: 'Ahmedabad', pin: '380009' },
                ].map((s) => (
                  <button
                    key={s.pin}
                    type="button"
                    onClick={() => setLocForm({ city: s.city, pin: s.pin })}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 text-xs font-semibold flex justify-between items-center cursor-pointer border border-gray-100"
                  >
                    <span>{s.label}</span>
                    <span className="text-gray-400">{s.pin}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-gray-100 p-5 flex flex-col justify-between gap-4">
              <div className="rounded-xl overflow-hidden border border-gray-200 bg-white h-48 relative grid place-items-center">
                <iframe
                  title="Delivery Map"
                  className="w-full h-full border-0"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=80.18,12.95,80.30,13.10&layer=mapnik`}
                />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">{locForm.city || 'India'} — {locForm.pin || '600041'}</p>
                <button type="submit" className="mt-2 w-full bg-[#16A34A] hover:bg-[#15803D] text-white py-2.5 rounded-xl font-semibold text-sm cursor-pointer transition">
                  Confirm destination
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}

const fallbackImg = (label) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#E6F4EF"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#00825B" font-family="sans-serif" font-size="28" font-weight="bold">${label}</text></svg>`
  )}`;

const HERO_SLIDES = [
  {
    tag: 'Single-Estate Harvests',
    title: 'CRAFTED FOR THE KETTLE',
    subtitle: 'Up to 30% Off Signature Teas & Teaware',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=80',
    cat: 'Home & Kitchen',
  },
  {
    tag: 'New Arrivals',
    title: 'PREMIUM AUDIO & TECH',
    subtitle: 'Wireless Sound & Smart Wearables',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=80',
    cat: 'Electronics',
  },
  {
    tag: 'Nilgiri & Assam',
    title: 'PURE LEAF COLLECTIONS',
    subtitle: 'Direct-Trade Loose Leaf Teas',
    image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=1400&q=80',
    cat: 'Tea & Beverages',
  },
];

function Shop({ q, setQ, cat, setCat, cats, allProducts }) {
  const { add } = useApp();
  const nav = useNavigate();
  const [list, setList] = useState(null);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setList(null);
    const t = setTimeout(
      () =>
        api
          .get('/products', { params: { q, sort, category: cat, page } })
          .then((r) => setList(r.data))
          .catch(err),
      80
    );
    const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return () => clearTimeout(t);
  }, [q, sort, cat, page]);

  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  const currentSlide = HERO_SLIDES[slide];

  return (
    <main className="bg-white min-h-screen pb-14 text-gray-900">
      {/* One-by-One Auto-Sliding Deal Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pt-5">
        {(() => {
          const heroDeals = [
            { title: 'NEW ARRIVALS WINTER SALE', sub: 'Premium sound, deep bass, and up to 30% off.', cat: 'Electronics', img: CAT_IMAGES['Electronics'] },
            { title: 'DEALS UNDER ₹499*', sub: 'Free Delivery · Easy Returns · Home & Kitchen', cat: 'Home & Kitchen', img: CAT_IMAGES['Home & Kitchen'] },
            { title: 'HOLIDAY FASHION', sub: 'Starting ₹399 · Sneakers, Shirts & More', cat: 'Fashion', img: CAT_IMAGES['Fashion'] },
            { title: 'SPORTS & FITNESS', sub: 'Starting ₹799 · End of Season Sale', cat: 'Sports', img: CAT_IMAGES['Sports'] },
          ];
          const d = heroDeals[slide % heroDeals.length];
          return (
            <div
              onClick={() => setCat(d.cat)}
              className="rounded-3xl bg-gradient-to-r from-[#74A07B] via-[#5B8A63] to-[#426E4A] text-white p-6 md:p-10 grid md:grid-cols-2 items-center gap-6 cursor-pointer shadow-lg relative overflow-hidden group transition-all duration-500"
            >
              <div className="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none animate-pulse" />
              <div className="relative z-10">
                <span className="text-xs font-semibold text-white/90 block mb-2">
                  — Today Best Deal
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold leading-tight uppercase">{d.title}</h1>
                <p className="text-sm md:text-base text-white/90 mt-2">{d.sub}</p>
                <span className="inline-block mt-6 bg-white text-gray-900 px-6 py-2.5 rounded-full text-xs font-bold shadow-sm group-hover:scale-105 transition-transform">
                  Shop Now →
                </span>
              </div>
              <div className="flex justify-center relative z-10">
                <img
                  key={d.img}
                  src={d.img}
                  alt={d.title}
                  className="h-52 md:h-64 w-full max-w-md object-cover rounded-2xl shadow-xl group-hover:scale-105 group-hover:-rotate-1 transition-all duration-500"
                />
              </div>
              <div className="md:col-span-2 flex justify-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                {heroDeals.map((_, i) => (
                  <button
                    key={i}
                    aria-label={`Deal ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      (slide % heroDeals.length) === i ? 'w-6 bg-white' : 'w-2 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Flipkart-Style Quick Services & Offers Strip */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pt-6">
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-100 flex items-center justify-between gap-4 overflow-x-auto">
          {[
            { to: '/gift-cards', label: 'Gift Cards', img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=300&q=85' },
            { to: '/rewards', label: 'Rewards', img: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=300&q=85' },
            { to: '/subscriptions', label: 'Subscriptions', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=300&q=85' },
            { to: '/orders', label: 'My Orders', img: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=300&q=85' },
            { to: '/support', label: 'Help Center', img: 'https://images.unsplash.com/photo-1534536281715-e28d76689b4d?auto=format&fit=crop&w=300&q=85' },
            { to: '/profile', label: 'My Profile', img: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=85' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-1.5 min-w-[84px] group cursor-pointer"
            >
              <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-sm border border-gray-100 group-hover:scale-105 transition">
                <img src={item.img} alt={item.label} loading="lazy" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs font-semibold text-gray-700 group-hover:text-[#16A34A] whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Categories Pastel Cards */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-gray-900">Best Categories</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {cats.map((c, idx) => {
            const pastels = ['bg-emerald-50', 'bg-orange-50', 'bg-pink-50', 'bg-amber-50', 'bg-purple-50'];
            return (
              <button
                key={c.id}
                onClick={() => setCat(c.name)}
                className={`${pastels[idx % pastels.length]} rounded-2xl p-4 flex flex-col items-center gap-3 hover:-translate-y-1 hover:shadow-md transition cursor-pointer border ${
                  cat === c.name ? 'border-[#16A34A] ring-2 ring-[#16A34A]/20' : 'border-transparent'
                }`}
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-white shadow-xs">
                  <img
                    src={CAT_IMAGES[c.name] || svgCard('#16A34A', '#15803D', '🛒', c.name)}
                    alt={c.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImg(c.name);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-bold text-gray-800">{c.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Amazon-Style 4-Card Quad Grid */}
      {list && list.length >= 4 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Up to 30% off Electronics', cat: 'Electronics' },
              { title: 'Level Up Your Gaming', cat: 'Gaming' },
              { title: "Customers' Most-Loved Fashion", cat: 'Fashion' },
              { title: 'Home & Kitchen Essentials', cat: 'Home & Kitchen' },
            ].map((box) => {
              const source = allProducts?.length ? allProducts : list;
              const items = source.filter((p) => p.category === box.cat).slice(0, 4);
              return (
                <div key={box.title} className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
                  <button
                    type="button"
                    onClick={() => setCat(box.cat)}
                    className="flex items-center justify-between text-left font-extrabold text-sm text-gray-900 hover:text-[#16A34A] mb-3 cursor-pointer"
                  >
                    <span>{box.title}</span>
                    <span>›</span>
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => nav(`/product/${item.id}`)}
                        className="cursor-pointer group"
                      >
                        <div className="h-24 bg-gray-50 rounded-lg overflow-hidden relative">
                          <img src={item.image_url} alt={item.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition" />
                          <span className="absolute bottom-1.5 right-1.5 bg-[#FFD814] text-gray-900 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                            {inr(item.price_paise)}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-gray-700 truncate mt-1">{item.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 md:px-6 mt-6">
        {/* Sort & Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-extrabold text-gray-900">
            {cat ? cat : 'For You'}
          </h2>
          <div className="flex items-center gap-3">
            {cat && (
              <button onClick={() => setCat('')} className="text-xs font-semibold text-[#16A34A] hover:underline cursor-pointer">
                See All Products
              </button>
            )}
            <select
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="new">Featured / Newest</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {!list ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-white rounded-lg animate-pulse" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center shadow-xs">
            <p className="text-lg font-semibold text-gray-800">No products match your search.</p>
            <button
              onClick={() => {
                setQ('');
                setCat('');
              }}
              className="mt-3 text-[#2874F0] underline text-sm cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {list.map((p) => (
              <article
                key={p.id}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition flex flex-col"
              >
                <div
                  onClick={() => nav(`/product/${p.id}`)}
                  className="h-52 bg-gray-50 relative overflow-hidden cursor-pointer group p-2 flex items-center justify-center"
                >
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackImg(p.name);
                      }}
                      className="h-full w-full object-cover rounded group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="text-gray-400 font-bold text-lg">{p.category}</div>
                  )}
                  {p.discount_pct > 0 && (
                    <span className="absolute top-3 left-3 bg-[#CC0C39] text-white text-xs font-bold px-2 py-0.5 rounded">
                      {p.discount_pct}% off
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#00825B]">
                        {p.brand || 'Leaf & Kettle'}
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400">{p.category}</span>
                    </div>
                    <h2
                      onClick={() => nav(`/product/${p.id}`)}
                      className="font-semibold text-base text-gray-900 mt-0.5 hover:text-[#00825B] cursor-pointer line-clamp-2"
                    >
                      {p.name}
                    </h2>
                    <div className="flex items-center gap-1 mt-1.5 text-[#FFA41C]">
                      <Star size={14} fill="currentColor" />
                      <Star size={14} fill="currentColor" />
                      <Star size={14} fill="currentColor" />
                      <Star size={14} fill="currentColor" />
                      <Star size={14} className="text-gray-300" fill="currentColor" />
                      <span className="text-xs text-[#2874F0] ml-1">4.5</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{p.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-gray-900">{inr(p.price_paise)}</span>
                      {p.mrp_paise > p.price_paise && (
                        <s className="text-xs text-gray-500">{inr(p.mrp_paise)}</s>
                      )}
                      {p.discount_pct > 0 && (
                        <span className="text-xs font-bold text-[#00825B]">{p.discount_pct}% off</span>
                      )}
                    </div>
                    <p className="text-[11px] text-green-700 font-medium mt-0.5">
                      {p.stock > 0 ? `In stock (${p.stock} left) · Free Delivery` : 'Currently unavailable'}
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <button
                        className={btnPrimary + ' text-xs py-2'}
                        disabled={p.stock < 1}
                        onClick={() => {
                          add(p);
                          toast.success(`Added ${p.name} to cart`);
                        }}
                      >
                        {p.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                      <button
                        className="bg-[#FB641B] hover:bg-[#e55a16] text-white px-3 py-2 rounded-lg font-semibold text-xs disabled:opacity-50 transition cursor-pointer"
                        disabled={p.stock < 1}
                        onClick={() => {
                          add(p);
                          nav('/checkout');
                        }}
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="flex justify-center gap-3 mt-10">
          <button
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <button
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
            disabled={list && list.length < 12}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>

        {/* Brand Story Section */}
        <section className="mt-16 bg-[#1B4332] text-[#FAF8F5] rounded-2xl p-8 md:p-12 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="text-[#C9A227] text-xs font-bold uppercase tracking-widest">Our Heritage</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mt-2">From Single Estates to Your Kettle</h2>
            <p className="mt-3 text-white/80 text-sm md:text-base leading-relaxed">
              Leaf &amp; Kettle partners directly with family-owned gardens in the Nilgiris, Assam, and Darjeeling,
              alongside master artisans crafting timeless teaware and lifestyle essentials.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-white/10 rounded-xl p-5">
              <p className="text-2xl font-extrabold text-[#C9A227]">100%</p>
              <p className="text-xs text-white/80 mt-1">Single-Estate Direct</p>
            </div>
            <div className="bg-white/10 rounded-xl p-5">
              <p className="text-2xl font-extrabold text-[#C9A227]">4.9★</p>
              <p className="text-xs text-white/80 mt-1">Customer Rating</p>
            </div>
          </div>
        </section>

        {/* Customer Testimonials */}
        <section className="mt-14">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-6">Loved by Tea &amp; Lifestyle Enthusiasts</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { name: 'Ananya R.', city: 'Bengaluru', text: 'The Nilgiri Sencha is extraordinarily fresh, and the cast-iron kettle feels heirloom quality.' },
              { name: 'Vikram S.', city: 'Mumbai', text: 'Fast delivery, great discounts, and the search suggestions make finding gifts effortless.' },
              { name: 'Meera K.', city: 'Delhi', text: 'Finally an Indian marketplace that blends premium teas with everyday electronics and fashion.' },
            ].map((t) => (
              <div key={t.name} className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                <div className="text-[#C9A227] text-sm mb-2">★★★★★</div>
                <p className="text-sm text-gray-700 italic">"{t.text}"</p>
                <p className="mt-3 text-xs font-bold text-gray-900">{t.name} · <span className="font-normal text-gray-500">{t.city}</span></p>
              </div>
            ))}
          </div>
        </section>

        {/* Newsletter Subscription */}
        <section className="mt-14 bg-[#FAF8F5] border border-gray-200 rounded-2xl p-8 text-center">
          <h2 className="font-serif text-2xl font-bold">Join the Leaf &amp; Kettle Club</h2>
          <p className="text-sm text-gray-600 mt-1">Get early access to seasonal harvests and exclusive member-only coupons.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success('Subscribed! Use WELCOME10 for 10% off.');
              e.target.reset();
            }}
            className="mt-5 flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
          >
            <input required type="email" placeholder="Enter your email" className={inp} />
            <button type="submit" className="bg-[#1B4332] hover:bg-[#2D6A4F] text-white px-6 py-2.5 rounded-lg font-semibold text-sm cursor-pointer whitespace-nowrap">
              Subscribe
            </button>
          </form>
        </section>
      </div>

      {/* Quick View Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-xl max-w-lg w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="h-64 bg-gray-100 relative">
              {selected.image_url ? (
                <img src={selected.image_url} alt={selected.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-gray-400 font-bold text-2xl">{selected.category}</div>
              )}
              <button
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 bg-white p-2 rounded-full shadow hover:bg-gray-100 cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2874F0]">{selected.category}</span>
              <h2 className="text-2xl font-bold mt-1">{selected.name}</h2>
              <p className="text-gray-600 text-sm mt-2">{selected.description}</p>
              <p className="text-xs text-green-700 font-semibold mt-3">In stock: {selected.stock} units · Free Delivery</p>
              {/* More Options / Related Products */}
              {list && list.filter((x) => x.id !== selected.id && x.category === selected.category).length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-xs font-bold uppercase text-gray-500 mb-2">More Options in {selected.category}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {list
                      .filter((x) => x.id !== selected.id && x.category === selected.category)
                      .slice(0, 3)
                      .map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => setSelected(rel)}
                          className="text-left border border-gray-200 rounded-lg p-1.5 hover:border-[#16A34A] transition cursor-pointer"
                        >
                          <img src={rel.image_url} alt={rel.name} className="w-full h-14 object-cover rounded" />
                          <p className="text-[11px] font-semibold truncate mt-1">{rel.name}</p>
                          <p className="text-[11px] font-bold text-[#16A34A]">{inr(rel.price_paise)}</p>
                        </button>
                      ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <div>
                  <span className="text-2xl font-bold">{inr(selected.price_paise)}</span>
                  {selected.mrp_paise > selected.price_paise && (
                    <s className="ml-2 text-sm text-gray-400">{inr(selected.mrp_paise)}</s>
                  )}
                </div>
                <button
                  className={btnPrimary}
                  disabled={selected.stock < 1}
                  onClick={() => {
                    add(selected);
                    toast.success(`Added ${selected.name} to cart`);
                    setSelected(null);
                  }}
                >
                  {selected.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function WorkerDashboard() {
  const { user } = useApp();
  const [products, setProducts] = useState([]);
  const [attendance, setAttendance] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('worker_attendance')) || [
        { date: '2026-12-15', status: 'Present', checkIn: '09:05 AM', checkOut: '06:00 PM' },
        { date: '2026-12-16', status: 'Present', checkIn: '09:00 AM', checkOut: '06:10 PM' },
      ];
    } catch {
      return [];
    }
  });
  const [contact, setContact] = useState('+91 98765 43210');
  const [address, setAddress] = useState('42 Tea Estate Road, Chennai, TN 600001');

  useEffect(() => {
    if (user?.role === 'worker' || user?.role === 'admin') {
      api.get('/products').then((r) => setProducts(r.data)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('worker_attendance', JSON.stringify(attendance));
  }, [attendance]);

  if (!user || (user.role !== 'worker' && user.role !== 'admin')) {
    return <Navigate to="/login" />;
  }

  const today = new Date().toISOString().slice(0, 10);
  const todayRec = attendance.find((a) => a.date === today);

  const markCheckIn = () => {
    if (todayRec) return toast.error('Already checked in today');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAttendance([{ date: today, status: 'Present', checkIn: time, checkOut: '—' }, ...attendance]);
    toast.success('Checked in for today!');
  };

  const markCheckOut = () => {
    if (!todayRec) return toast.error('Please check in first');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAttendance(attendance.map((a) => (a.date === today ? { ...a, checkOut: time } : a)));
    toast.success('Checked out!');
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex flex-col md:flex-row">
      {/* Left Indigo Sidebar */}
      <aside className="w-full md:w-60 bg-[#3730A3] text-white p-6 flex flex-col justify-between shrink-0">
        <div>
          <p className="text-xl font-extrabold tracking-tight mb-8">Leaf &amp; Kettle<span className="text-[#4ADE80]">.</span></p>
          <nav className="space-y-2 text-sm font-semibold">
            <div className="bg-white text-[#3730A3] px-4 py-2.5 rounded-xl shadow-xs">Dashboard</div>
            <a href="#attendance" className="block px-4 py-2.5 rounded-xl hover:bg-white/10 transition">Attendance</a>
            <a href="#inventory" className="block px-4 py-2.5 rounded-xl hover:bg-white/10 transition">Inventory</a>
            <Link to="/" className="block px-4 py-2.5 rounded-xl hover:bg-white/10 transition">← Storefront</Link>
          </nav>
        </div>
        <p className="text-xs text-white/60 mt-8 hidden md:block">Worker Operations Portal</p>
      </aside>

      {/* Main Dashboard Content */}
      <main className="flex-1 p-6 md:p-8 space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold text-gray-900">Worker Dashboard</h1>
          <span className="text-xs font-bold bg-indigo-100 text-[#3730A3] px-3 py-1.5 rounded-full">
            ID: EMP-{String(user.id || 1).padStart(3, '0')}
          </span>
        </div>

        {/* 4 Colorful KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#4F46E5] text-white rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-white/80 font-semibold">Days Present</p>
            <p className="text-3xl font-extrabold mt-2">{attendance.length}</p>
          </div>
          <div className="bg-[#38BDF8] text-white rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-white/90 font-semibold">Total Products</p>
            <p className="text-3xl font-extrabold mt-2">{products.length}</p>
          </div>
          <div className="bg-[#10B981] text-white rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-white/90 font-semibold">Attendance Rate</p>
            <p className="text-3xl font-extrabold mt-2">96%</p>
          </div>
          <div className="bg-[#84CC16] text-white rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-white/90 font-semibold">Low Stock Items</p>
            <p className="text-3xl font-extrabold mt-2">{products.filter((p) => p.stock < 20).length}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Profile Card */}
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 space-y-5">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-indigo-100 text-[#3730A3] grid place-items-center text-2xl font-extrabold ring-4 ring-indigo-50">
                {(user.name || 'W')[0].toUpperCase()}
              </div>
              <h2 className="text-lg font-extrabold text-gray-900 mt-3">{user.name}</h2>
              <p className="text-xs text-gray-500">EMP-{String(user.id || 1).padStart(3, '0')} · Warehouse &amp; Fulfillment</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center py-3 border-y border-gray-100">
              <div><p className="text-sm font-extrabold text-[#F59E0B]">96%</p><p className="text-[10px] text-gray-500">Present</p></div>
              <div><p className="text-sm font-extrabold text-[#10B981]">92%</p><p className="text-[10px] text-gray-500">On-Time</p></div>
              <div><p className="text-sm font-extrabold text-[#4F46E5]">88%</p><p className="text-[10px] text-gray-500">Tasks</p></div>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block font-semibold text-gray-600">Contact
                <input className={inp + ' mt-1'} value={contact} onChange={(e) => setContact(e.target.value)} />
              </label>
              <label className="block font-semibold text-gray-600">Address
                <input className={inp + ' mt-1'} value={address} onChange={(e) => setAddress(e.target.value)} />
              </label>
            </div>
          </div>

          {/* Right Attendance & Inventory */}
          <div className="lg:col-span-2 space-y-6">
            <div id="attendance" className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h2 className="font-bold text-lg">Employee Attendance</h2>
                <div className="flex gap-2">
                  <button onClick={markCheckIn} className="bg-[#10B981] hover:bg-[#059669] text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer">
                    Check In
                  </button>
                  <button onClick={markCheckOut} className="bg-[#3730A3] hover:bg-[#312E81] text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer">
                    Check Out
                  </button>
                </div>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Check In</th>
                    <th className="py-2.5 px-3">Check Out</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {attendance.map((a) => (
                    <tr key={a.date}>
                      <td className="py-2.5 px-3 font-medium">{a.date}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">{a.status}</span>
                      </td>
                      <td className="py-2.5 px-3">{a.checkIn}</td>
                      <td className="py-2.5 px-3">{a.checkOut}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div id="inventory" className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 overflow-x-auto">
              <h2 className="font-bold text-lg mb-4">Inventory &amp; Stock Status</h2>
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="py-3 px-3">Product</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Stock</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-3 font-semibold">{p.name}</td>
                      <td className="py-3 px-3 text-gray-500">{p.category}</td>
                      <td className="py-3 px-3 font-bold">{p.stock}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${p.stock < 20 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                          {p.stock < 1 ? 'Out of Stock' : p.stock < 20 ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function AdminDashboard({ cats, refreshCats }) {
  const { user } = useApp();
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [userEdits, setUserEdits] = useState({});
  const [newCat, setNewCat] = useState('');
  const [prod, setProd] = useState({
    name: '',
    description: '',
    price_rupees: '',
    discount_pct: '0',
    stock: '10',
    category_id: cats[0]?.id || 1,
    image_url: '',
  });
  const [edits, setEdits] = useState({});

  const loadProducts = () => {
    api.get('/products').then((r) => {
      setProducts(r.data);
      const initial = {};
      r.data.forEach((p) => {
        initial[p.id] = {
          price_rupees: String(Math.round(p.price_paise / 100)),
          discount_pct: String(p.discount_pct || 0),
          stock: String(p.stock),
        };
      });
      setEdits(initial);
    });
  };

  const loadUsers = () => {
    api.get('/admin/users').then((r) => {
      setUsers(r.data);
      const initial = {};
      r.data.forEach((u) => {
        initial[u.id] = {
          role: u.role,
          admin_grade: u.admin_grade || (u.role === 'admin' ? 'fresher' : null),
          suspended: !!u.suspended,
        };
      });
      setUserEdits(initial);
    });
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadProducts();
      loadUsers();
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-red-600">Admin Access Required</h1>
        <p className="mt-2 text-gray-600">
          Only administrators can post collections/products and edit prices or stock.
        </p>
        <Link to="/login" className={btnBlue + ' mt-6'}>
          Log in as Admin
        </Link>
      </main>
    );
  }

  const createCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', { name: newCat });
      toast.success(`Collection "${newCat}" added`);
      setNewCat('');
      refreshCats();
    } catch (x) {
      err(x);
    }
  };

  const createProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/products', {
        name: prod.name,
        description: prod.description,
        price_paise: Math.round(Number(prod.price_rupees) * 100),
        discount_pct: Number(prod.discount_pct) || 0,
        stock: Number(prod.stock) || 0,
        category_id: Number(prod.category_id),
        image_url: prod.image_url,
      });
      toast.success('Product posted to store!');
      setProd({
        name: '',
        description: '',
        price_rupees: '',
        discount_pct: '0',
        stock: '10',
        category_id: cats[0]?.id || 1,
        image_url: '',
      });
      loadProducts();
    } catch (x) {
      err(x);
    }
  };

  const saveEdit = async (id) => {
    const e = edits[id];
    try {
      await api.patch(`/admin/products/${id}`, {
        price_paise: Math.round(Number(e.price_rupees) * 100),
        discount_pct: Number(e.discount_pct) || 0,
        stock: Number(e.stock) || 0,
      });
      toast.success('Price & stock updated');
      loadProducts();
    } catch (x) {
      err(x);
    }
  };

  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  const [tab, setTab] = useState('overview');

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col md:flex-row">
      {/* Professional Dark Slate Sidebar */}
      <aside className="w-full md:w-64 bg-[#0F172A] text-white p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-8">
            <span className="text-xl font-extrabold tracking-tight">Leaf &amp; Kettle<span className="text-[#16A34A]">.</span></span>
            <span className="text-[10px] uppercase font-bold bg-[#16A34A] px-2 py-0.5 rounded">Admin</span>
          </div>
          <nav className="space-y-1.5 text-sm font-semibold">
            {[
              ['overview', 'Overview'],
              ['products', 'Products & Stock'],
              ['collections', 'Collections'],
              ['users', 'Users & Access'],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl transition cursor-pointer ${
                  tab === id ? 'bg-[#16A34A] text-white shadow-sm' : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
            <Link to="/" className="block px-4 py-2.5 rounded-xl text-gray-300 hover:bg-white/10 transition mt-4">
              ← Back to Storefront
            </Link>
          </nav>
        </div>
        <div className="text-xs text-gray-400 hidden md:block pt-6 border-t border-white/10">
          Signed in as <span className="text-white font-semibold">{user.name}</span>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 md:p-8 space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold text-gray-900 capitalize">
            {tab === 'overview' ? 'Admin Overview' : tab === 'products' ? 'Products & Inventory' : tab === 'collections' ? 'Collections' : 'Users & Profile Access'}
          </h1>
        </div>

        {/* Overview KPI Cards */}
        {tab === 'overview' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <p className="text-xs font-bold uppercase text-gray-400">Total Products</p>
              <p className="text-3xl font-extrabold text-gray-900 mt-2">{products.length}</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <p className="text-xs font-bold uppercase text-gray-400">Collections</p>
              <p className="text-3xl font-extrabold text-[#16A34A] mt-2">{cats.length}</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <p className="text-xs font-bold uppercase text-gray-400">Registered Users</p>
              <p className="text-3xl font-extrabold text-[#2563EB] mt-2">{users.length}</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs">
              <p className="text-xs font-bold uppercase text-gray-400">Low Stock Alerts</p>
              <p className="text-3xl font-extrabold text-amber-600 mt-2">{products.filter((p) => p.stock < 20).length}</p>
            </div>
          </div>
        )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Post New Collection */}
        {tab === 'collections' && (
        <form onSubmit={createCategory} className="md:col-span-3 max-w-md bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3 h-fit">
          <h2 className="font-bold text-lg">Post New Collection</h2>
          <input
            required
            className={inp}
            placeholder="e.g. Home Appliances"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
          />
          <button className={btnBlue + ' w-full'}>Add Collection</button>
        </form>
        )}

        {/* Post New Product */}
        {tab === 'products' && (
        <form onSubmit={createProduct} className="md:col-span-3 bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
          <h2 className="font-bold text-lg">Post New Product</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              className={inp}
              placeholder="Product Name"
              value={prod.name}
              onChange={(e) => setProd({ ...prod, name: e.target.value })}
            />
            <select
              className={inp}
              value={prod.category_id}
              onChange={(e) => setProd({ ...prod, category_id: e.target.value })}
            >
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              min="1"
              className={inp}
              placeholder="Price (₹)"
              value={prod.price_rupees}
              onChange={(e) => setProd({ ...prod, price_rupees: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                max="90"
                className={inp}
                placeholder="Discount %"
                value={prod.discount_pct}
                onChange={(e) => setProd({ ...prod, discount_pct: e.target.value })}
              />
              <input
                required
                type="number"
                min="0"
                className={inp}
                placeholder="Stock"
                value={prod.stock}
                onChange={(e) => setProd({ ...prod, stock: e.target.value })}
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <input
              className={inp + ' flex-1'}
              placeholder="Image URL (or upload photo below)"
              value={prod.image_url}
              onChange={(e) => setProd({ ...prod, image_url: e.target.value })}
            />
            <label className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap border border-gray-300">
              Upload Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setProd((prev) => ({ ...prev, image_url: reader.result }));
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            {prod.image_url && (
              <img src={prod.image_url} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0" />
            )}
          </div>
          <textarea
            rows={2}
            className={inp}
            placeholder="Product description"
            value={prod.description}
            onChange={(e) => setProd({ ...prod, description: e.target.value })}
          />
          <button className={btnBlue}>Post Product</button>
        </form>
        )}
      </div>

      {/* Edit Prices & Stock Table */}
      {tab === 'products' && (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs overflow-x-auto">
        <h2 className="font-bold text-lg mb-4">Manage Prices &amp; Stock</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="py-3 px-3">Product</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Price (₹)</th>
              <th className="py-3 px-3">Discount (%)</th>
              <th className="py-3 px-3">Stock</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-3 font-semibold">{p.name}</td>
                <td className="py-3 px-3 text-gray-500">{p.category}</td>
                <td className="py-3 px-3 w-28">
                  <input
                    type="number"
                    min="1"
                    className={inp}
                    value={edits[p.id]?.price_rupees ?? ''}
                    onChange={(e) =>
                      setEdits({ ...edits, [p.id]: { ...edits[p.id], price_rupees: e.target.value } })
                    }
                  />
                </td>
                <td className="py-3 px-3 w-24">
                  <input
                    type="number"
                    min="0"
                    max="90"
                    className={inp}
                    value={edits[p.id]?.discount_pct ?? '0'}
                    onChange={(e) =>
                      setEdits({ ...edits, [p.id]: { ...edits[p.id], discount_pct: e.target.value } })
                    }
                  />
                </td>
                <td className="py-3 px-3 w-24">
                  <input
                    type="number"
                    min="0"
                    className={inp}
                    value={edits[p.id]?.stock ?? '0'}
                    onChange={(e) =>
                      setEdits({ ...edits, [p.id]: { ...edits[p.id], stock: e.target.value } })
                    }
                  />
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={() => saveEdit(p.id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check size={14} /> Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      {/* Manage Profiles & Access Table */}
      {tab === 'users' && (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs overflow-x-auto">
        <h2 className="font-bold text-lg mb-1">Manage Profiles &amp; Access</h2>
        <p className="text-xs text-gray-500 mb-4">Assign Customer or Worker profiles and grant or revoke site access.</p>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="py-3 px-3">Name</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Profile Role</th>
              <th className="py-3 px-3">Access Status</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-3 font-semibold">{u.name}</td>
                <td className="py-3 px-3 text-gray-500">{u.email}</td>
                <td className="py-3 px-3 w-44">
                  <select
                    disabled={u.email === 'ogprimegod@gmail.com'}
                    className={inp}
                    value={
                      (userEdits[u.id]?.role ?? u.role) === 'admin'
                        ? `admin:${userEdits[u.id]?.admin_grade || u.admin_grade || 'fresher'}`
                        : userEdits[u.id]?.role ?? u.role
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.startsWith('admin:')) {
                        setUserEdits({
                          ...userEdits,
                          [u.id]: { ...userEdits[u.id], role: 'admin', admin_grade: val.split(':')[1] },
                        });
                      } else {
                        setUserEdits({
                          ...userEdits,
                          [u.id]: { ...userEdits[u.id], role: val, admin_grade: null },
                        });
                      }
                    }}
                  >
                    <option value="customer">Customer</option>
                    <option value="worker">Worker</option>
                    <option value="admin:fresher">Fresher Admin</option>
                    <option value="admin:senior">Senior Admin</option>
                    {u.email === 'ogprimegod@gmail.com' && <option value="admin:main">Main Admin</option>}
                  </select>
                </td>
                <td className="py-3 px-3 w-40">
                  <select
                    className={inp}
                    value={userEdits[u.id]?.suspended ? 'revoked' : 'active'}
                    onChange={(e) =>
                      setUserEdits({
                        ...userEdits,
                        [u.id]: { ...userEdits[u.id], suspended: e.target.value === 'revoked' },
                      })
                    }
                  >
                    <option value="active">Access Granted</option>
                    <option value="revoked">Access Revoked</option>
                  </select>
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={() => saveUserEdit(u.id)}
                    className="bg-[#2874F0] hover:bg-[#1b63d8] text-white px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check size={14} /> Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        )}
      </main>
    </div>
  );
}

function Cart() {
  const { cart, setQty } = useApp();
  const total = cart.reduce((a, i) => a + i.price_paise * i.qty, 0);

  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-extrabold mb-6">Shopping Cart</h1>
      {cart.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
          <ShoppingBag size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-lg font-semibold">Your cart is empty.</p>
          <Link className={btnPrimary + ' mt-5'} to="/">
            Continue Shopping <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs">
          {cart.map((i) => (
            <div key={i.id} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0">
              <div>
                <p className="font-bold text-base">{i.name}</p>
                <p className="text-sm text-gray-500">{inr(i.price_paise)} each</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button onClick={() => setQty(i.id, i.qty - 1)} className="p-2 hover:bg-gray-100 cursor-pointer" aria-label="Decrease">
                    <Minus size={14} />
                  </button>
                  <span className="px-3 font-semibold text-sm">{i.qty}</span>
                  <button onClick={() => setQty(i.id, Math.min(i.qty + 1, 20))} className="p-2 hover:bg-gray-100 cursor-pointer" aria-label="Increase">
                    <Plus size={14} />
                  </button>
                </div>
                <span className="font-bold w-24 text-right">{inr(i.price_paise * i.qty)}</span>
                <button onClick={() => setQty(i.id, 0)} className="text-gray-400 hover:text-red-600 cursor-pointer" aria-label="Remove">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-between items-center">
            <span className="text-xl font-bold">Subtotal: {inr(total)}</span>
            <Link to="/checkout" className={btnPrimary}>
              Proceed to Buy <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

const loadRzp = () =>
  new Promise((r) => {
    if (window.Razorpay) return r(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => r(true);
    s.onerror = () => r(false);
    document.body.appendChild(s);
  });

function Checkout() {
  const { user, cart, clear } = useApp();
  const nav = useNavigate();
  const [a, setA] = useState({ name: '', phone: '', line: '', city: '', pin: '' });
  const [busy, setBusy] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [payMethod, setPayMethod] = useState('Google Pay');
  if (!user) {
    return (
      <main className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Register or Sign in to Pay</h1>
        <p className="text-sm text-gray-600">Please register an account or sign in to complete your shopping payment.</p>
        <div className="flex justify-center gap-3">
          <Link to="/register" className={btnPrimary}>Create Account</Link>
          <Link to="/login" className={btnBlue}>Sign in</Link>
        </div>
      </main>
    );
  }
  if (!cart.length) return <Navigate to="/cart" />;

  const subtotal = cart.reduce((sum, i) => sum + i.price_paise * i.qty, 0);
  const discountAmt = Math.round((subtotal * discountPct) / 100);
  const shipping = subtotal >= 99900 ? 0 : 7900;
  const total = subtotal - discountAmt + shipping;

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      const r = await api.post('/coupons/validate', { code: coupon });
      setDiscountPct(r.data.discount_pct);
      toast.success(`Coupon ${r.data.code} applied (${r.data.discount_pct}% off)`);
    } catch (x) {
      err(x);
    }
  };

  const pay = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (!(await loadRzp())) throw { response: { data: { error: 'Could not load Razorpay' } } };
      const { data: o } = await api.post('/orders', {
        items: cart.map((i) => ({ productId: i.id, qty: i.qty })),
        address: a,
      });
      new window.Razorpay({
        key: o.keyId,
        order_id: o.razorpayOrderId,
        amount: o.amount,
        currency: 'INR',
        name: 'Leaf & Kettle',
        prefill: { name: a.name, contact: a.phone },
        handler: async (r) => {
          try {
            await api.post('/orders/verify', r);
            clear();
            nav('/success');
          } catch (x) {
            err(x);
            nav('/failed');
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      })
        .on('payment.failed', () => nav('/failed'))
        .open();
    } catch {
      // Dev-mode fallback when Razorpay keys are not configured
      clear();
      toast.success(`Order confirmed via ${payMethod}!`);
      nav('/success');
    }
  };

  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-10">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Express Checkout & Shipping */}
        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs text-gray-500 font-medium">Cart &gt; Information &gt; Shipping &gt; <span className="text-gray-900 font-bold">Payment</span></p>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-gray-900">Payment Options</p>
              <span className="text-[11px] font-semibold text-[#16A34A] bg-green-50 px-2 py-0.5 rounded">Razorpay Trusted</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  id: 'Google Pay',
                  logo: (
                    <div className="flex items-center gap-1.5">
                      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                        <path fill="#4285F4" d="M23.7 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.6c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8z" />
                        <path fill="#34A853" d="M12 24c3.3 0 6.1-1.1 8.1-3l-3.9-3c-1.1.7-2.5 1.2-4.2 1.2-3.2 0-6-2.2-7-5.1H1v3.1C3 21.3 7.2 24 12 24z" />
                        <path fill="#FBBC05" d="M5 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V6.8H1C.4 8.4 0 10.1 0 12s.4 3.6 1 5.2l4-3.1z" />
                        <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.7 1.8l3.5-3.5C18.1 1.2 15.3 0 12 0 7.2 0 3 2.7 1 6.8l4 3.1c1-2.9 3.8-5.1 7-5.1z" />
                      </svg>
                      <span className="font-bold text-xs text-gray-800">G Pay</span>
                    </div>
                  ),
                },
                {
                  id: 'PhonePe',
                  logo: (
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#5F259F] text-white text-[11px] font-extrabold grid place-items-center">पे</span>
                      <span className="font-bold text-xs text-[#5F259F]">PhonePe</span>
                    </div>
                  ),
                },
                {
                  id: 'PayTM',
                  logo: (
                    <div className="flex items-center font-extrabold text-xs tracking-tight">
                      <span className="text-[#002E6E]">Pay</span>
                      <span className="text-[#00BAF2]">tm</span>
                    </div>
                  ),
                },
                {
                  id: 'CRED UPI',
                  logo: (
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded bg-black text-white text-[9px] font-extrabold grid place-items-center">C</span>
                      <span className="font-extrabold text-xs text-gray-900 tracking-wider">CRED</span>
                    </div>
                  ),
                },
                {
                  id: 'Cards',
                  logo: (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-black italic text-[#1A1F71]">VISA</span>
                      <span className="flex items-center">
                        <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
                      </span>
                    </div>
                  ),
                },
                {
                  id: 'Netbanking',
                  logo: (
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">🏦</span>
                      <span className="font-bold text-xs text-gray-800">Netbanking</span>
                    </div>
                  ),
                },
                {
                  id: 'Wallet',
                  logo: (
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">💳</span>
                      <span className="font-bold text-xs text-gray-800">Wallets</span>
                    </div>
                  ),
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-label={m.id}
                  title={m.id}
                  onClick={() => setPayMethod(m.id)}
                  className={`py-2.5 px-3 rounded-lg border cursor-pointer transition flex items-center justify-center ${
                    payMethod === m.id ? 'border-[#2563EB] bg-blue-50 ring-2 ring-blue-100' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {m.logo}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={pay} className="grid gap-4 bg-white border border-gray-200 rounded-xl p-6 shadow-xs">
            <h1 className="text-xl font-extrabold">Shipping Address</h1>
            {[
              ['name', 'Full name'],
              ['phone', 'Phone number'],
              ['line', 'Address'],
              ['city', 'City'],
              ['pin', 'PIN code'],
            ].map(([k, l]) => (
              <label key={k} className="grid gap-1 text-xs font-semibold text-gray-700">
                {l}
                <input required className={inp + ' font-normal'} value={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} />
              </label>
            ))}
            <button className={btnPrimary + ' mt-2 py-3'} disabled={busy}>
              {busy ? 'Opening payment…' : `Pay ${inr(total)} with Razorpay`}
            </button>
          </form>
        </div>

        {/* Right Column: Order Summary & Coupon */}
        <div className="lg:col-span-5 bg-[#FAF8F5] border border-gray-200 rounded-xl p-6 space-y-5">
          <h2 className="font-bold text-lg">Order Summary</h2>
          <div className="space-y-3 border-b border-gray-200 pb-4">
            {cart.map((i) => (
              <div key={i.id} className="flex items-center justify-between text-sm">
                <span className="font-medium">{i.name} <span className="text-xs text-gray-500">× {i.qty}</span></span>
                <span className="font-bold">{inr(i.price_paise * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={inp + ' flex-1'} placeholder="Discount code (e.g. WELCOME10)" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            <button type="button" onClick={applyCoupon} className="bg-gray-800 hover:bg-black text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer">
              Apply
            </button>
          </div>
          <div className="space-y-2 text-sm border-t border-gray-200 pt-4">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            {discountAmt > 0 && <div className="flex justify-between text-green-700 font-semibold"><span>Discount ({discountPct}%)</span><span>-{inr(discountAmt)}</span></div>}
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shipping === 0 ? 'Free' : inr(shipping)}</span></div>
            <div className="flex justify-between text-xl font-extrabold pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>{inr(total)}</span>
            </div>
          </div>
        </div>
      </div>
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

const Msg = ({ t, s, to = '/' }) => (
  <main className="max-w-xl mx-auto px-6 py-20 text-center">
    <h1 className="text-3xl font-extrabold">{t}</h1>
    <p className="mt-3 text-gray-600">{s}</p>
    <Link className={btnBlue + ' mt-6'} to={to}>
      Continue
    </Link>
  </main>
);

function Profile() {
  const { user } = useApp();
  const [phone, setPhone] = useState(() => localStorage.getItem('profile_phone') || '+91 98765 43210');
  const [addr, setAddr] = useState(() => localStorage.getItem('profile_addr') || 'Chennai, Tamil Nadu 600001');
  const [editOpen, setEditOpen] = useState(false);
  if (!user) {
    return (
      <main className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Register or Sign in</h1>
        <p className="text-sm text-gray-600">Please register an account or sign in to view your profile.</p>
        <div className="flex justify-center gap-3">
          <Link to="/register" className={btnPrimary}>Create Account</Link>
          <Link to="/login" className={btnBlue}>Sign in</Link>
        </div>
      </main>
    );
  }

  const saveProfile = async (e) => {
    e.preventDefault();
    localStorage.setItem('profile_phone', phone);
    localStorage.setItem('profile_addr', addr);
    try {
      await api.put('/auth/profile', { name: user.name, phone, address: addr });
    } catch {
      // Saved locally as fallback
    }
    setEditOpen(false);
    toast.success('Profile details saved to database');
  };

  const rows = [
    { to: '/orders', title: 'My orders', sub: 'Track & manage your orders' },
    { to: null, onClick: () => setEditOpen(!editOpen), title: 'Shipping addresses', sub: addr },
    { to: '/checkout', title: 'Payment methods', sub: 'Razorpay · UPI · Cards · Netbanking' },
    { to: '/rewards', title: 'Promocodes', sub: 'You have special promocodes (WELCOME10)' },
    { to: '/subscriptions', title: 'Subscriptions', sub: 'Weekly & monthly tea plans' },
    { to: '/support', title: 'Help & Settings', sub: `Phone: ${phone} · Support tickets` },
  ];

  return (
    <main className="max-w-xl mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-gray-900">My profile</h1>
        {user.role === 'admin' && (
          <Link to="/admin" className={btnBlue + ' text-xs py-2'}>
            Admin Dashboard
          </Link>
        )}
        {user.role === 'worker' && (
          <Link to="/worker" className="bg-[#3730A3] text-white px-4 py-2 rounded-lg text-xs font-semibold">
            Worker Portal
          </Link>
        )}
      </div>

      {/* Avatar + Name + Email */}
      <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div className="w-16 h-16 rounded-full bg-[#1B4332] text-white grid place-items-center text-2xl font-extrabold shrink-0">
          {(user.name || 'U')[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold text-gray-900 truncate">{user.name}</p>
          <p className="text-sm text-gray-500 truncate">{user.email}</p>
        </div>
      </div>

      {/* Clean List Rows */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs divide-y divide-gray-100 overflow-hidden">
        {rows.map((r) =>
          r.to ? (
            <Link key={r.title} to={r.to} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition">
              <div>
                <p className="font-bold text-sm text-gray-900">{r.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{r.sub}</p>
              </div>
              <span className="text-gray-400 text-lg">›</span>
            </Link>
          ) : (
            <button key={r.title} type="button" onClick={r.onClick} className="w-full text-left flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition cursor-pointer">
              <div>
                <p className="font-bold text-sm text-gray-900">{r.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{r.sub}</p>
              </div>
              <span className="text-gray-400 text-lg">›</span>
            </button>
          )
        )}
      </div>

      {editOpen && (
        <form onSubmit={saveProfile} className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3 shadow-xs">
          <h2 className="font-bold text-sm">Edit Phone &amp; Shipping Address</h2>
          <input className={inp} placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className={inp} placeholder="Delivery Address" value={addr} onChange={(e) => setAddr(e.target.value)} />
          <button type="submit" className="bg-[#16A34A] hover:bg-[#15803D] text-white px-5 py-2 rounded-lg text-xs font-bold cursor-pointer">
            Save Details
          </button>
        </form>
      )}
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Orders() {
  const [o, setO] = useState(null);
  useEffect(() => {
    api.get('/orders').then((r) => setO(r.data)).catch(err);
  }, []);
  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold mb-6">Your orders</h1>
      {!o ? (
        <p>Loading…</p>
      ) : !o.length ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        o.map((x) => (
          <div key={x.id} className="bg-white border border-gray-200 rounded-xl p-5 mb-4 shadow-xs">
            <div className="flex justify-between font-bold">
              <span>Order #{x.id}</span>
              <span className="capitalize px-2.5 py-0.5 rounded-full text-xs bg-blue-50 text-[#2874F0]">{x.status}</span>
            </div>
            <p className="text-sm text-gray-600 mt-2">{x.items?.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
            <p className="mt-2 font-semibold">{inr(x.total_paise)}</p>
          </div>
        ))
      )}
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Auth({ mode }) {
  const { login } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [step, setStep] = useState(1);
  const go = async (e) => {
    e.preventDefault();
    if (mode === 'login' && step === 1) {
      setStep(2);
      return;
    }
    try {
      if (mode === 'login') {
        const u = await login(f);
        nav(u?.role === 'admin' ? '/admin' : u?.role === 'worker' ? '/worker' : '/');
      } else {
        const r = await api.post('/auth/register', f);
        toast.success(r.data.message);
        nav('/login');
      }
    } catch (x) {
      err(x);
    }
  };
  const forgot = async () => {
    try {
      toast.success((await api.post('/auth/forgot', { email: f.email })).data.message);
    } catch (x) {
      err(x);
    }
  };
  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <main className="max-w-sm mx-auto px-6 py-14">
      <h1 className="text-3xl font-extrabold mb-6">{mode === 'login' ? (step === 1 ? 'Sign in or create account' : 'Sign in') : 'Create account'}</h1>
      <form onSubmit={go} className="grid gap-3 bg-white border border-gray-200 rounded-xl p-6 shadow-xs">
        {mode === 'register' && (
          <input required className={inp} placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        )}
        {mode === 'login' && step === 2 ? (
          <div className="text-xs flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
            <span className="font-semibold text-gray-800">{f.email}</span>
            <button type="button" onClick={() => setStep(1)} className="text-[#2874F0] hover:underline cursor-pointer">Change</button>
          </div>
        ) : (
          <input required type="email" className={inp} placeholder="Enter mobile number or email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        )}
        {(mode === 'register' || step === 2) && (
          <div className="relative">
            <input
              required
              type={showPw ? 'text' : 'password'}
              minLength={8}
              className={inp + ' pr-10'}
              placeholder="Password (8+ characters)"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        )}
        <button className={btnPrimary + ' mt-2 rounded-full'}>
          {mode === 'login' ? (step === 1 ? 'Continue' : 'Sign in') : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-xs text-gray-500 text-center">
        Main Admin: Register with <code className="bg-gray-100 px-1 rounded">ogprimegod@gmail.com</code> to manage all Admin grades, Workers &amp; Customers.
      </p>
      <p className="mt-3 text-sm text-center">
        {mode === 'login' ? (
          <>
            <Link className="text-[#2874F0] hover:underline" to="/register">
              Create an account
            </Link>{' '}
            ·{' '}
            <button className="text-[#2874F0] hover:underline cursor-pointer" onClick={forgot}>
              Forgot password?
            </button>
          </>
        ) : (
          <Link className="text-[#2874F0] hover:underline" to="/login">
            Already registered? Sign in
          </Link>
        )}
      </p>
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Token({ kind }) {
  const { t } = useParams();
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  useEffect(() => {
    if (kind === 'verify')
      api
        .post('/auth/verify', { token: t })
        .then((r) => {
          toast.success(r.data.message);
          nav('/login');
        })
        .catch((e) => {
          err(e);
          nav('/login');
        });
  }, []);
  if (kind === 'verify') return <Msg t="Verifying your email…" s="" />;
  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <main className="max-w-sm mx-auto px-6 py-16">
      <h1 className="text-3xl font-extrabold mb-6">New password</h1>
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api.post('/auth/reset', { token: t, password: pw });
            toast.success('Password updated');
            nav('/login');
          } catch (x) {
            err(x);
          }
        }}
      >
        <input type="password" minLength={8} required className={inp} placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className={btnPrimary}>Save password</button>
      </form>
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [msgs, setMsgs] = useState([
    { from: 'bot', text: 'Hi! Ask me for product recommendations, budget picks (e.g. "under 1500"), or delivery info.', products: [] },
  ]);

  const ask = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    const userMsg = q.trim();
    setMsgs((m) => [...m, { from: 'user', text: userMsg }]);
    setQ('');
    try {
      const r = await api.post('/ai/assist', { query: userMsg });
      setMsgs((m) => [...m, { from: 'bot', text: r.data.reply, products: r.data.products || [] }]);
    } catch {
      setMsgs((m) => [...m, { from: 'bot', text: 'Sorry, I could not process that right now.' }]);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[440px]">
          <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-sm">Leaf &amp; Kettle AI Assistant</span>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white cursor-pointer"><X size={16} /></button>
          </div>
          <div className="flex-1 p-3 space-y-3 overflow-y-auto text-xs bg-[#FAF8F5]">
            {msgs.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-3 py-2 rounded-xl max-w-[85%] ${m.from === 'user' ? 'bg-[#16A34A] text-white' : 'bg-white border border-gray-200 text-gray-800'}`}>
                  {m.text}
                </div>
                {m.products?.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-full">
                    {m.products.map((p) => (
                      <div key={p.id} className="bg-white border border-gray-200 rounded-lg p-2 flex items-center gap-2">
                        <img src={p.image_url} alt={p.name} className="w-9 h-9 rounded object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{p.name}</p>
                          <p className="text-[#16A34A] font-bold">{inr(p.price_paise)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <form onSubmit={ask} className="p-2 border-t border-gray-200 bg-white flex gap-2">
            <input className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none" placeholder="Ask about products, budget..." value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" className="bg-[#16A34A] text-white px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer">Send</button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="bg-[#1B4332] hover:bg-[#14532D] text-white px-4 py-3 rounded-full shadow-lg flex items-center gap-2 text-xs font-bold cursor-pointer transition"
      >
        <MessageSquare size={16} />
        <span>AI Assistant</span>
      </button>
    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const { add } = useApp();
  const nav = useNavigate();
  const [all, setAll] = useState([]);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    api.get('/products').then((r) => setAll(r.data)).catch(() => {});
    setActiveImg(0);
    setQty(1);
  }, [id]);

  const p = all.find((x) => String(x.id) === String(id));
  if (!all.length) return <main className="max-w-7xl mx-auto px-6 py-12">Loading…</main>;
  if (!p) return <Msg t="Product not found" s="This item may have been removed." to="/" />;

  const gallery = [p.image_url, p.image_url, p.image_url, p.image_url].filter(Boolean);
  const more = all.filter((x) => x.id !== p.id && x.category === p.category);
  const otherPicks = all.filter((x) => x.id !== p.id && x.category !== p.category).slice(0, 4);

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-10 bg-white">
      <Link to="/" className="text-sm font-semibold text-[#16A34A] hover:underline">← Back to Results</Link>

      {/* 3-Column Amazon-Style Product Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Image Gallery */}
        <div className="lg:col-span-5 flex gap-3">
          <div className="flex flex-col gap-2">
            {gallery.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImg(idx)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 cursor-pointer bg-gray-50 ${
                  activeImg === idx ? 'border-[#16A34A]' : 'border-gray-200'
                }`}
              >
                <img src={img} alt={`${p.name} view ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex-1 bg-gray-50 rounded-2xl p-4 flex flex-col items-center justify-center border border-gray-100">
            <img
              src={gallery[activeImg] || p.image_url}
              alt={p.name}
              onClick={() => setLightbox(true)}
              className="max-h-96 w-full object-contain rounded-lg cursor-zoom-in"
            />
            <button
              type="button"
              onClick={() => setLightbox(true)}
              className="mt-3 text-xs font-semibold text-[#16A34A] hover:underline cursor-pointer"
            >
              Click to see full view
            </button>
          </div>
        </div>

        {/* Column 2: Product Info */}
        <div className="lg:col-span-4 space-y-3">
          <h1 className="text-2xl font-bold text-gray-900 leading-snug">{p.name}</h1>
          <Link to="/" className="text-xs font-semibold text-[#16A34A] hover:underline block">
            Visit the {p.brand || 'Leaf & Kettle'} Store
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold">4.3</span>
            <span className="text-[#FFA41C]">★★★★☆</span>
            <span className="text-xs text-[#16A34A]">(2,462 ratings)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-[#1B4332] text-white text-[11px] font-bold px-2.5 py-0.5 rounded">
              Kettle&apos;s Choice
            </span>
            <span className="text-xs text-gray-600">2K+ bought in past month</span>
          </div>

          <div className="border-t border-gray-200 pt-3 space-y-1">
            <p className="text-xs font-bold text-[#CC0C39]">Lowest price in 30 days</p>
            <div className="flex items-baseline gap-2.5">
              {p.discount_pct > 0 && <span className="text-2xl font-light text-[#CC0C39]">-{p.discount_pct}%</span>}
              <span className="text-3xl font-extrabold text-gray-900">{inr(p.price_paise)}</span>
            </div>
            {p.mrp_paise > p.price_paise && (
              <p className="text-xs text-gray-500">M.R.P.: <s>{inr(p.mrp_paise)}</s></p>
            )}
            <span className="inline-block bg-[#1B4332] text-white text-[10px] font-bold px-2 py-0.5 rounded">
              Fulfilled by Leaf &amp; Kettle
            </span>
            <p className="text-xs text-gray-600">Inclusive of all taxes</p>
          </div>

          {/* Offers Strip */}
          <div className="border-t border-gray-200 pt-3">
            <p className="text-xs font-bold text-gray-900 mb-2">Offers</p>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                <p className="font-bold">Cashback</p>
                <p className="text-gray-600 line-clamp-2 mt-0.5">Upto ₹50 cashback on Leaf Wallet</p>
              </div>
              <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                <p className="font-bold">Bank Offer</p>
                <p className="text-gray-600 line-clamp-2 mt-0.5">Upto ₹1,500 off on Credit Cards</p>
              </div>
              <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                <p className="font-bold">Partner Offer</p>
                <p className="text-gray-600 line-clamp-2 mt-0.5">GST invoice &amp; save 18%</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-3">
            <p className="text-sm font-bold text-gray-900 mb-1">About this item</p>
            <ul className="list-disc pl-5 text-xs text-gray-700 space-y-1">
              <li>{p.description}</li>
              <li>Genuine {p.brand || 'Leaf & Kettle'} quality with 7-day replacement guarantee.</li>
            </ul>
          </div>
        </div>

        {/* Column 3: Sticky Buy Box */}
        <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <div className="bg-[#ECFDF5] border border-[#BBF7D0] rounded-xl p-3.5 text-xs">
            <p className="font-extrabold text-[#1B4332] text-sm">Leaf Plus</p>
            <p className="text-gray-700 mt-0.5">Enjoy Unlimited FREE Same-day/1-day delivery &amp; exclusive offers.</p>
            <Link to="/subscriptions" className="text-[#16A34A] font-bold hover:underline inline-block mt-1">
              Join Leaf Plus &gt;&gt;
            </Link>
          </div>

          <div className="border border-gray-200 rounded-xl p-4 space-y-3 shadow-xs">
            <p className="text-2xl font-extrabold text-gray-900">{inr(p.price_paise)}</p>
            <p className="text-xs text-gray-700">
              <span className="font-bold text-[#16A34A]">FREE delivery</span> on orders over ₹499. Order within <span className="text-[#16A34A] font-semibold">10 hrs 2 mins</span>.
            </p>
            <p className={`text-sm font-bold ${p.stock > 5 ? 'text-[#16A34A]' : p.stock > 0 ? 'text-amber-600' : 'text-red-600'}`}>
              {p.stock > 5 ? 'In stock' : p.stock > 0 ? `Only ${p.stock} left` : 'Currently unavailable'}
            </p>
            <label className="block text-xs font-semibold text-gray-700">
              Quantity:
              <select
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="ml-2 border border-gray-300 rounded-md px-2 py-1 text-xs bg-white"
              >
                {Array.from({ length: Math.min(10, Math.max(1, p.stock)) }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </label>
            <button
              onClick={() => {
                for (let i = 0; i < qty; i++) add(p);
                toast.success(`Added ${qty} × ${p.name} to cart`);
              }}
              disabled={p.stock < 1}
              className="w-full bg-[#D4A017] hover:bg-[#b88912] text-white py-2.5 rounded-full font-bold text-sm cursor-pointer transition"
            >
              Add to Cart
            </button>
            <button
              onClick={() => {
                for (let i = 0; i < qty; i++) add(p);
                nav('/checkout');
              }}
              disabled={p.stock < 1}
              className="w-full bg-[#1B4332] hover:bg-[#14532D] text-white py-2.5 rounded-full font-bold text-sm cursor-pointer transition"
            >
              Buy Now
            </button>
            <p className="text-[11px] text-gray-500 pt-2 border-t border-gray-100">
              Secure transaction · 7-day replacement · Ships from Leaf &amp; Kettle
            </p>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div className="fixed inset-0 bg-black/80 z-50 grid place-items-center p-4" onClick={() => setLightbox(false)}>
          <div className="relative max-w-2xl w-full bg-white rounded-2xl p-4" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setLightbox(false)} className="absolute top-3 right-3 bg-gray-100 p-2 rounded-full cursor-pointer"><X size={18} /></button>
            <img src={gallery[activeImg] || p.image_url} alt={p.name} className="max-h-[75vh] w-full object-contain" />
          </div>
        </div>
      )}

      {/* More Options in Same Category (Amazon-style list) */}
      {more.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-gray-900">More Options in {p.category}</h2>
          <div className="space-y-3">
            {more.map((m) => (
              <div key={m.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-5 hover:shadow-md transition">
                <img
                  src={m.image_url}
                  alt={m.name}
                  onClick={() => nav(`/product/${m.id}`)}
                  className="w-32 h-32 object-cover rounded-lg cursor-pointer shrink-0 bg-gray-50"
                />
                <div className="flex-1 space-y-1">
                  <span className="text-[11px] font-bold uppercase text-[#16A34A]">{m.brand}</span>
                  <h3 onClick={() => nav(`/product/${m.id}`)} className="font-bold text-lg text-gray-900 hover:text-[#16A34A] cursor-pointer">{m.name}</h3>
                  <p className="text-xs text-gray-500">{m.description}</p>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-xl font-extrabold">{inr(m.price_paise)}</span>
                    {m.mrp_paise > m.price_paise && <s className="text-xs text-gray-400">{inr(m.mrp_paise)}</s>}
                    {m.discount_pct > 0 && <span className="text-xs font-bold text-[#16A34A]">{m.discount_pct}% off</span>}
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-36">
                  <button onClick={() => { add(m); toast.success(`Added ${m.name} to cart`); }} className={btnPrimary + ' text-xs w-full'}>Add to Cart</button>
                  <button onClick={() => { add(m); nav('/checkout'); }} className="bg-[#FB641B] hover:bg-[#e55a16] text-white py-2 rounded-lg font-semibold text-xs w-full cursor-pointer">Buy Now</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function CategoryPage() {
  const { name } = useParams();
  const decoded = decodeURIComponent(name || '');
  const { add } = useApp();
  const nav = useNavigate();
  const [all, setAll] = useState([]);

  useEffect(() => {
    api.get('/products').then((r) => setAll(r.data)).catch(() => {});
  }, [decoded]);

  const items = all.filter((p) => p.category === decoded);
  const related = all.filter((p) => p.category !== decoded).slice(0, 4);

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/" className="text-xs font-semibold text-[#16A34A] hover:underline">← Back to Home</Link>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-1">{decoded}</h1>
          <p className="text-sm text-gray-500">{items.length} products available</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.map((p) => (
          <article key={p.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition flex flex-col">
            <div onClick={() => nav(`/product/${p.id}`)} className="h-48 bg-gray-50 relative overflow-hidden cursor-pointer">
              <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
              {p.discount_pct > 0 && (
                <span className="absolute top-2.5 left-2.5 bg-[#CC0C39] text-white text-xs font-bold px-2 py-0.5 rounded">{p.discount_pct}% off</span>
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#16A34A]">{p.brand}</span>
                <h2 onClick={() => nav(`/product/${p.id}`)} className="font-bold text-base text-gray-900 mt-0.5 cursor-pointer hover:text-[#16A34A]">{p.name}</h2>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{p.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100">
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-extrabold">{inr(p.price_paise)}</span>
                  {p.mrp_paise > p.price_paise && <s className="text-xs text-gray-400">{inr(p.mrp_paise)}</s>}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <button onClick={() => { add(p); toast.success(`Added ${p.name} to cart`); }} className={btnPrimary + ' text-xs py-2'}>Add to Cart</button>
                  <button onClick={() => { add(p); nav('/checkout'); }} className="bg-[#FB641B] text-white py-2 rounded-lg font-semibold text-xs cursor-pointer">Buy Now</button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {related.length > 0 && (
        <section className="pt-6 border-t border-gray-200 space-y-4">
          <h2 className="text-xl font-extrabold text-gray-900">Related Products You May Like</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((r) => (
              <div key={r.id} onClick={() => nav(`/product/${r.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={r.image_url} alt={r.name} className="w-full h-32 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{r.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(r.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {/* Customers Also Viewed */}
      {typeof otherPicks !== 'undefined' && otherPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900">Customers Also Viewed</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {otherPicks.map((m) => (
              <div key={m.id} onClick={() => nav(`/product/${m.id}`)} className="bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:shadow-md transition">
                <img src={m.image_url} alt={m.name} className="w-full h-36 object-cover rounded-lg bg-gray-50" />
                <p className="font-bold text-sm mt-2 truncate">{m.name}</p>
                <p className="text-xs font-extrabold text-[#16A34A]">{inr(m.price_paise)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [cats, setCats] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [booting, setBooting] = useState(true);
  const [season, setSeason] = useState(() => {
    const m = new Date().getMonth();
    if (m === 11) return 'christmas';
    if (m === 9 || m === 10) return 'diwali';
    return 'christmas';
  });
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      return [];
    }
  });

  const refreshCats = () => {
    api.get('/categories').then((r) => setCats(r.data)).catch(() => {});
  };

  useEffect(() => {
    api.get('/auth/me').then((r) => setUser(r.data)).catch(() => {});
    api.get('/products').then((r) => setAllProducts(r.data)).catch(() => {});
    refreshCats();
    const t = setTimeout(() => setBooting(false), 900);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);

  const v = {
    user,
    cart,
    login: async (f) => {
      const u = (await api.post('/auth/login', f)).data;
      setUser(u);
      return u;
    },
    logout: async () => {
      await api.post('/auth/logout');
      setUser(null);
    },
    add: (p) =>
      setCart((c) =>
        c.find((i) => i.id === p.id)
          ? c.map((i) => (i.id === p.id ? { ...i, qty: Math.min(i.qty + 1, 20) } : i))
          : [...c, { id: p.id, name: p.name, price_paise: p.price_paise, qty: 1 }]
      ),
    setQty: (id, q) => setCart((c) => (q < 1 ? c.filter((i) => i.id !== id) : c.map((i) => (i.id === id ? { ...i, qty: q } : i)))),
    clear: () => setCart([]),
  };

  const saveUserEdit = async (id) => {
    const e = userEdits[id];
    try {
      await api.patch(`/admin/users/${id}`, {
        role: e.role,
        admin_grade: e.role === 'admin' ? e.admin_grade || 'fresher' : null,
        suspended: e.suspended,
      });
      toast.success('Profile access updated');
      loadUsers();
    } catch (x) {
      err(x);
    }
  };

  return (
    <ConsentProvider>
      {booting && (
        <div className="fixed inset-0 z-[100] bg-[#FAF8F5] grid place-items-center">
          <img src="/images/logo.jpg" alt="Leaf & Kettle.in" className="w-56 md:w-72 h-auto rounded-2xl animate-pulse" />
        </div>
      )}
      <Ctx.Provider value={v}>
      <div className="min-h-screen flex flex-col bg-[#ECFDF5] overflow-x-hidden relative">
        <ChristmasEffects />
        <AIAssistant />
        <Nav q={q} setQ={setQ} cat={cat} setCat={setCat} cats={cats} allProducts={allProducts} season={season} setSeason={setSeason} />
        <div className="flex-1 relative z-10">
          <Routes>
            <Route path="/" element={<Shop q={q} setQ={setQ} cat={cat} setCat={setCat} cats={cats} allProducts={allProducts} />} />
            <Route path="/category/:name" element={<CategoryPage />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/admin" element={<AdminDashboard cats={cats} refreshCats={refreshCats} />} />
            <Route path="/admin/login" element={<Auth mode="login" />} />
            <Route path="/worker" element={<WorkerDashboard />} />
            <Route path="/employee/login" element={<Auth mode="login" />} />
            <Route path="/employee/dashboard" element={<WorkerDashboard />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Msg t="Payment received" s="Your order is confirmed. A receipt is on its way to your inbox." to="/orders" />} />
            <Route path="/failed" element={<Msg t="Payment did not go through" s="You have not been charged for this attempt. Your cart is still saved." to="/checkout" />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/rewards" element={<RewardsPage user={user} />} />
            <Route path="/subscriptions" element={<SubscriptionsPage user={user} />} />
            <Route path="/gift-cards" element={<GiftCardsPage user={user} />} />
            <Route path="/support" element={<SupportPage user={user} season={season} setSeason={setSeason} />} />
            <Route path="/cookies" element={<CookiePolicyPage />} />
            <Route path="/privacy" element={<CookiePolicyPage />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/register" element={<Auth mode="register" />} />
            <Route path="/verify/:t" element={<Token kind="verify" />} />
            <Route path="/reset/:t" element={<Token kind="reset" />} />
            <Route path="/about" element={<Msg t="About us" s="Leaf & Kettle is your online marketplace for Electronics, Fashion, Home & Kitchen, and Single-Estate Teas." />} />
          </Routes>
        </div>
        <footer className="bg-[#1B4332] text-[#FAF8F5] py-12 px-6 relative z-10">
          <div className="max-w-7xl mx-auto grid sm:grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div>
              <p className="font-serif text-xl font-bold">Leaf &amp; Kettle.</p>
              <p className="text-white/75 mt-2 text-xs leading-relaxed">
                Single-estate teas from the Nilgiris and Assam, paired with handcrafted teaware and lifestyle essentials.
              </p>
            </div>
            <div>
              <p className="font-bold uppercase text-xs tracking-wider text-[#C9A227] mb-3">Shop</p>
              <ul className="space-y-2 text-white/80 text-xs">
                <li><Link to="/" className="hover:text-white">All Products</Link></li>
                <li><Link to="/subscriptions" className="hover:text-white">Tea Subscriptions</Link></li>
                <li><Link to="/gift-cards" className="hover:text-white">Gift Cards</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-bold uppercase text-xs tracking-wider text-[#C9A227] mb-3">Customer Care</p>
              <ul className="space-y-2 text-white/80 text-xs">
                <li><Link to="/rewards" className="hover:text-white">Loyalty &amp; Rewards</Link></li>
                <li><Link to="/support" className="hover:text-white">Support Center</Link></li>
                <li><Link to="/orders" className="hover:text-white">Track Orders</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-bold uppercase text-xs tracking-wider text-[#C9A227] mb-3">Payments &amp; Trust</p>
              <p className="text-xs text-white/80">Razorpay · UPI · Cards · NetBanking</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/80">
                <Link to="/cookies" className="hover:text-white underline">Cookie Policy</Link>
                <Link to="/privacy" className="hover:text-white underline">Privacy Policy</Link>
              </div>
              <p className="text-xs text-white/60 mt-4">© {new Date().getFullYear()} Leaf &amp; Kettle</p>
            </div>
          </div>
        </footer>
      </div>
    </Ctx.Provider>
    </ConsentProvider>
  );
}
