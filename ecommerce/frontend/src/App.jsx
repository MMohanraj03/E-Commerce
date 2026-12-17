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
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { inr } from './api';
import { RewardsPage, SubscriptionsPage, GiftCardsPage, SupportPage } from './pages/Modules';
import ChristmasEffects from './components/ChristmasEffects';

const Ctx = createContext();
const useApp = () => useContext(Ctx);
const err = (e) => toast.error(e.response?.data?.error || 'Something went wrong');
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
  Electronics: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80',
  Fashion: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80',
  'Home & Kitchen': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=300&q=80',
  'Tea & Beverages': 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=300&q=80',
  Teaware: 'https://images.unsplash.com/photo-1563822249366-3efb23b8e0c9?auto=format&fit=crop&w=300&q=80',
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
  const count = cart.reduce((a, i) => a + i.qty, 0);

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
    <header className="sticky top-0 z-30 shadow-sm bg-white">
      {/* Announcement Bar */}
      <div className="bg-[#1B4332] text-[#FAF8F5] text-xs text-center py-1.5 px-4 font-medium tracking-wide">
        Free shipping on orders over ₹999 · Use code <span className="text-[#C9A227] font-bold">WELCOME10</span> for 10% off
      </div>
      {/* Clean White Top Header */}
      <div className="bg-white text-gray-900 px-4 md:px-8 py-3 flex items-center gap-4 border-b border-gray-100">
        <Link to="/" className="text-2xl font-extrabold tracking-tight whitespace-nowrap text-gray-900">
          Leaf &amp; Kettle<span className="text-[#00825B]">.</span>
        </Link>

        {/* Search Bar with Live Suggestions */}
        <div className="flex-1 relative max-w-2xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setShowSuggest(false);
              nav('/');
            }}
            className="flex items-center bg-white border border-gray-300 rounded-md overflow-hidden text-black"
          >
            <input
              className="flex-1 px-3.5 py-2 text-sm focus:outline-none"
              placeholder="Search for products, categories, etc..."
              value={q}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
              onChange={(e) => {
                setQ(e.target.value);
                setShowSuggest(true);
                nav('/');
              }}
            />
            <select
              aria-label="Category filter"
              value={cat}
              onChange={(e) => {
                setCat(e.target.value);
                nav('/');
              }}
              className="hidden sm:block bg-gray-50 text-xs font-semibold px-3 py-2.5 border-l border-gray-200 focus:outline-none cursor-pointer text-gray-600"
            >
              <option value="">All Categories</option>
              {cats.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              aria-label="Search"
              className="bg-[#00825B] hover:bg-[#006b4b] px-4 py-2.5 text-white cursor-pointer transition"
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
              <div className="hidden md:block leading-tight">
                <span className="text-gray-300 text-[11px] block">Hello, {user.name}</span>
                <span className="font-bold">{user.role === 'admin' ? 'Admin Account' : 'Account'}</span>
              </div>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="bg-[#2874F0] hover:bg-[#1b63d8] px-3 py-1.5 rounded-md font-semibold flex items-center gap-1.5 text-white"
                >
                  <Settings size={14} />
                  <span>Admin</span>
                </Link>
              )}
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

      {/* Emerald Green Category Bar */}
      <div className="bg-[#00825B] text-white px-4 md:px-8 py-2.5 flex items-center gap-6 text-xs md:text-sm overflow-x-auto">
        <button
          onClick={() => {
            setCat('');
            nav('/');
          }}
          className={`whitespace-nowrap cursor-pointer hover:text-white/80 transition font-semibold ${cat === '' ? 'underline underline-offset-4' : ''}`}
        >
          Shop By Categories
        </button>
        {cats.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCat(c.name);
              nav('/');
            }}
            className={`whitespace-nowrap cursor-pointer hover:text-white/80 transition ${
              cat === c.name ? 'font-bold underline underline-offset-4' : ''
            }`}
          >
            {c.name}
          </button>
        ))}
        <div className="flex items-center gap-4 ml-auto shrink-0">
          <Link to="/support" className="whitespace-nowrap hover:text-white/80 transition font-semibold">
            Help Center
          </Link>
        </div>
      </div>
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

function Shop({ q, setQ, cat, setCat, cats }) {
  const { add } = useApp();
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
      200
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
    <main className="bg-white min-h-screen pb-14">
      {/* Rounded 24px Light-Green Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pt-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#DCFCE7] via-[#BBF7D0] to-[#86EFAC] text-gray-900 relative overflow-hidden shadow-sm">
          <div className="px-6 md:px-12 py-10 md:py-14 grid md:grid-cols-2 items-center gap-8">
            <div className="text-center md:text-left">
              <span className="inline-block bg-white/80 text-[#16A34A] font-bold text-xs uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                {currentSlide.tag}
              </span>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
                {currentSlide.title}
              </h1>
              <p className="mt-2 text-base md:text-lg font-medium text-gray-700">{currentSlide.subtitle}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
                <button
                  onClick={() => setCat(currentSlide.cat)}
                  className="bg-[#16A34A] hover:bg-[#15803D] text-white px-7 py-2.5 rounded-full font-semibold text-sm cursor-pointer transition shadow-sm"
                >
                  Shop Now
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <img
                key={currentSlide.image}
                src={currentSlide.image}
                alt={currentSlide.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackImg(currentSlide.title);
                }}
                className="rounded-2xl shadow-lg h-60 md:h-72 object-cover w-full max-w-md transition duration-500"
              />
            </div>
          </div>
          <div className="flex justify-center gap-2 pb-4">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setSlide(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  slide === i ? 'w-6 bg-[#16A34A]' : 'w-2 bg-gray-400/50'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Best Categories Pastel Cards */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-gray-900">Best Categories</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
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
                  onClick={() => setSelected(p)}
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
                      onClick={() => setSelected(p)}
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
                    <button
                      className={btnPrimary + ' w-full mt-3 text-sm'}
                      disabled={p.stock < 1}
                      onClick={() => {
                        add(p);
                        toast.success(`Added ${p.name} to cart`);
                      }}
                    >
                      {p.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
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
              <p className="text-xs text-green-700 font-semibold mt-3">In stock: {selected.stock} units</p>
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
    </main>
  );
}

function WorkerDashboard() {
  const { user } = useApp();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (user?.role === 'worker' || user?.role === 'admin') {
      api.get('/products').then((r) => setProducts(r.data)).catch(() => {});
    }
  }, [user]);

  if (!user || (user.role !== 'worker' && user.role !== 'admin')) {
    return <Navigate to="/login" />;
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Worker Operations Portal</h1>
          <p className="text-sm text-gray-500">Inventory stock levels &amp; fulfillment overview (read-only pricing).</p>
        </div>
        <Link to="/" className="text-sm font-semibold text-[#16A34A] hover:underline">
          ← Storefront
        </Link>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs overflow-x-auto">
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
    </main>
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

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Admin Marketplace Control</h1>
          <p className="text-sm text-gray-500">Post new collections, add products, and manage prices &amp; stock.</p>
        </div>
        <Link to="/" className="text-sm font-semibold text-[#2874F0] hover:underline">
          ← Back to Storefront
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Post New Collection */}
        <form onSubmit={createCategory} className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3 h-fit">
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

        {/* Post New Product */}
        <form onSubmit={createProduct} className="md:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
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
          <input
            className={inp}
            placeholder="Image URL (e.g. https://images.unsplash.com/...)"
            value={prod.image_url}
            onChange={(e) => setProd({ ...prod, image_url: e.target.value })}
          />
          <textarea
            rows={2}
            className={inp}
            placeholder="Product description"
            value={prod.description}
            onChange={(e) => setProd({ ...prod, description: e.target.value })}
          />
          <button className={btnBlue}>Post Product</button>
        </form>
      </div>

      {/* Edit Prices & Stock Table */}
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

      {/* Manage Profiles & Access Table */}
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
    </main>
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
  if (!user) return <Navigate to="/login" />;
  if (!cart.length) return <Navigate to="/cart" />;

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
    } catch (x) {
      err(x);
      setBusy(false);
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
    <main className="max-w-xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold mb-6">Delivery details</h1>
      <form onSubmit={pay} className="grid gap-4 bg-white border border-gray-200 rounded-xl p-6 shadow-xs">
        {[
          ['name', 'Full name'],
          ['phone', 'Phone number'],
          ['line', 'Address'],
          ['city', 'City'],
          ['pin', 'PIN code'],
        ].map(([k, l]) => (
          <label key={k} className="grid gap-1 text-sm font-semibold">
            {l}
            <input required className={inp + ' font-normal'} value={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} />
          </label>
        ))}
        <button className={btnPrimary + ' mt-3'} disabled={busy}>
          {busy ? 'Opening payment…' : 'Pay with Razorpay'}
        </button>
      </form>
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
  if (!user) return <Navigate to="/login" />;
  return (
    <main className="max-w-xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold mb-6">Your Profile</h1>
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <p className="text-xl font-bold">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <span className="capitalize px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2874F0]">
            {user.role} Profile
          </span>
        </div>
        <div className="text-sm space-y-2 text-gray-700">
          <p>
            <span className="font-semibold">Account Access:</span>{' '}
            <span className="text-green-700 font-semibold">Granted by Admin</span>
          </p>
          <p className="text-xs text-gray-500">
            {user.role === 'admin'
              ? 'You have full Admin access to post collections/products, edit prices & stock, and manage Customer & Worker profiles.'
              : user.role === 'worker'
              ? 'You have a Worker profile. Contact your Admin for role or access updates.'
              : 'You have a Customer profile. Browse deals, place orders, and track deliveries.'}
          </p>
        </div>
        {user.role === 'admin' && (
          <Link to="/admin" className={btnBlue + ' mt-2'}>
            Open Admin Dashboard
          </Link>
        )}
      </div>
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
    </main>
  );
}

function Auth({ mode }) {
  const { login } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const go = async (e) => {
    e.preventDefault();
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
      <h1 className="text-3xl font-extrabold mb-6">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      <form onSubmit={go} className="grid gap-3 bg-white border border-gray-200 rounded-xl p-6 shadow-xs">
        {mode === 'register' && (
          <input required className={inp} placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        )}
        <input required type="email" className={inp} placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input
          required
          type="password"
          minLength={8}
          className={inp}
          placeholder="Password (8+ characters)"
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
        />
        <button className={btnPrimary + ' mt-2'}>{mode === 'login' ? 'Sign in' : 'Create account'}</button>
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
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [cats, setCats] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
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
    <Ctx.Provider value={v}>
      <div className="min-h-screen flex flex-col bg-[#FAF8F5] overflow-x-hidden relative">
        <ChristmasEffects />
        <Nav q={q} setQ={setQ} cat={cat} setCat={setCat} cats={cats} allProducts={allProducts} season={season} setSeason={setSeason} />
        <div className="flex-1 relative z-10">
          <Routes>
            <Route path="/" element={<Shop q={q} setQ={setQ} cat={cat} setCat={setCat} cats={cats} />} />
            <Route path="/admin" element={<AdminDashboard cats={cats} refreshCats={refreshCats} />} />
            <Route path="/worker" element={<WorkerDashboard />} />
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
              <p className="text-xs text-white/60 mt-4">© {new Date().getFullYear()} Leaf &amp; Kettle</p>
            </div>
          </div>
        </footer>
      </div>
    </Ctx.Provider>
  );
}
