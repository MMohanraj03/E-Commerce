import { useState, useEffect } from 'react';
import { Gift, Award, Calendar, HelpCircle, Check, Pause, Play, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { inr } from '../api';

const card = 'bg-white border border-gray-200 rounded-xl p-6 shadow-xs';
const btn = 'bg-[#1B4332] hover:bg-[#2D6A4F] text-white px-5 py-2.5 rounded-lg font-semibold text-sm cursor-pointer transition';
const inp = 'w-full border border-gray-300 bg-white rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]';

export function RewardsPage({ user }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (user) api.get('/loyalty').then((r) => setData(r.data)).catch(() => {});
  }, [user]);

  if (!user) return <main className="max-w-xl mx-auto px-6 py-16 text-center"><h1 className="text-2xl font-bold">Sign in to view your Rewards &amp; Loyalty Points</h1></main>;
  if (!data) return <main className="max-w-3xl mx-auto px-6 py-12">Loading rewards…</main>;

  const redeem = async () => {
    try {
      const r = await api.post('/loyalty/redeem', { points: 50 });
      setData(r.data.account);
      toast.success('Redeemed 50 points for ₹50 discount!');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Could not redeem');
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <div className="flex items-center gap-3">
        <Award className="text-[#C9A227]" size={32} />
        <div>
          <h1 className="text-3xl font-extrabold">Loyalty &amp; Rewards</h1>
          <p className="text-sm text-gray-500">Earn points on every order and redeem for instant discounts.</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={card}><p className="text-xs text-gray-500 uppercase font-bold">Available Points</p><p className="text-3xl font-extrabold text-[#1B4332] mt-1">{data.points}</p></div>
        <div className={card}><p className="text-xs text-gray-500 uppercase font-bold">Membership Tier</p><p className="text-3xl font-extrabold text-[#C9A227] mt-1">{data.tier}</p></div>
        <div className={card}><p className="text-xs text-gray-500 uppercase font-bold">Referral Code</p><p className="text-xl font-bold mt-2">{data.referral_code}</p></div>
      </div>
      <div className={card + ' flex items-center justify-between'}>
        <div>
          <p className="font-bold">Redeem 50 Points for ₹50 Off</p>
          <p className="text-xs text-gray-500">Instant loyalty credit applied to your account.</p>
        </div>
        <button onClick={redeem} className={btn}>Redeem 50 pts</button>
      </div>
      <div className={card}>
        <h2 className="font-bold text-lg mb-3">Points History</h2>
        {data.transactions.map((t) => (
          <div key={t.id} className="flex justify-between py-2 border-b border-gray-100 last:border-0 text-sm">
            <span>{t.reason}</span>
            <span className={`font-bold ${t.points > 0 ? 'text-green-700' : 'text-red-600'}`}>
              {t.points > 0 ? `+${t.points}` : t.points} pts
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}

export function SubscriptionsPage({ user }) {
  const [subs, setSubs] = useState([]);
  const load = () => {
    if (user) api.get('/subscriptions').then((r) => setSubs(r.data)).catch(() => {});
  };
  useEffect(load, [user]);

  const subscribe = async (plan_name, cadence, price_paise) => {
    if (!user) return toast.error('Please sign in first');
    try {
      await api.post('/subscriptions', { plan_name, cadence, price_paise });
      toast.success(`Subscribed to ${plan_name}!`);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    }
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/subscriptions/${id}`, { status });
    toast.success(`Subscription ${status}`);
    load();
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <Calendar className="text-[#1B4332]" size={32} />
        <div>
          <h1 className="text-3xl font-extrabold">Tea Subscriptions</h1>
          <p className="text-sm text-gray-500">Fresh single-estate harvests delivered weekly or monthly. Pause or cancel anytime.</p>
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {[
          { name: 'Weekly Nilgiri Fresh', cadence: 'weekly', price: 39900, desc: '250g fresh-packed Nilgiri Sencha every week.' },
          { name: 'Monthly Connoisseur Box', cadence: 'monthly', price: 129900, desc: '3 curated single-estate tins delivered monthly.' },
          { name: 'Monthly Gift & Teaware Box', cadence: 'monthly', price: 199900, desc: 'Premium loose-leaf tea + artisan teaware.' },
        ].map((p) => (
          <div key={p.name} className={card + ' flex flex-col justify-between'}>
            <div>
              <span className="text-xs font-bold uppercase text-[#C9A227]">{p.cadence}</span>
              <h2 className="text-xl font-bold mt-1">{p.name}</h2>
              <p className="text-sm text-gray-600 mt-2">{p.desc}</p>
              <p className="text-2xl font-extrabold mt-4">{inr(p.price)} <span className="text-xs font-normal text-gray-500">/ {p.cadence}</span></p>
            </div>
            <button onClick={() => subscribe(p.name, p.cadence, p.price)} className={btn + ' mt-5 w-full'}>
              Subscribe Now
            </button>
          </div>
        ))}
      </div>
      {user && subs.length > 0 && (
        <div className={card}>
          <h2 className="font-bold text-lg mb-4">Your Active Subscriptions</h2>
          {subs.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-gray-100 last:border-0">
              <div>
                <p className="font-bold">{s.plan_name} <span className="text-xs uppercase px-2 py-0.5 rounded bg-gray-100 ml-2">{s.status}</span></p>
                <p className="text-xs text-gray-500">Next renewal: {new Date(s.next_renewal_at).toLocaleDateString()} · {inr(s.price_paise)}</p>
              </div>
              <div className="flex gap-2">
                {s.status === 'active' && <button onClick={() => updateStatus(s.id, 'paused')} className="px-3 py-1.5 text-xs border rounded cursor-pointer flex items-center gap-1"><Pause size={12}/> Pause</button>}
                {s.status === 'paused' && <button onClick={() => updateStatus(s.id, 'active')} className="px-3 py-1.5 text-xs border rounded cursor-pointer flex items-center gap-1"><Play size={12}/> Resume</button>}
                {s.status !== 'cancelled' && <button onClick={() => updateStatus(s.id, 'cancelled')} className="px-3 py-1.5 text-xs border text-red-600 rounded cursor-pointer flex items-center gap-1"><XCircle size={12}/> Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export function GiftCardsPage({ user }) {
  const [amount, setAmount] = useState('1000');
  const [message, setMessage] = useState('');
  const [created, setCreated] = useState(null);

  const create = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please sign in first');
    try {
      const r = await api.post('/gift-cards', { amount_paise: Number(amount) * 100, message });
      setCreated(r.data);
      toast.success('Digital Gift Card created!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  return (
    <main className="max-w-xl mx-auto px-6 py-10 space-y-6">
      <div className="flex items-center gap-3">
        <Gift className="text-[#C9A227]" size={32} />
        <div>
          <h1 className="text-3xl font-extrabold">Digital Gift Cards</h1>
          <p className="text-sm text-gray-500">Share the warmth of Leaf &amp; Kettle with friends and family.</p>
        </div>
      </div>
      <form onSubmit={create} className={card + ' space-y-4'}>
        <label className="block text-sm font-semibold">Amount (₹)
          <input type="number" min="100" required className={inp + ' mt-1'} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="block text-sm font-semibold">Gift Message
          <textarea rows={2} className={inp + ' mt-1'} placeholder="Happy Birthday! Enjoy some fine tea." value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <button className={btn + ' w-full'}>Generate Gift Card</button>
      </form>
      {created && (
        <div className="bg-[#1B4332] text-white rounded-xl p-6 text-center">
          <p className="text-xs uppercase tracking-widest text-[#C9A227]">Your Gift Card Code</p>
          <p className="text-2xl font-extrabold mt-1 tracking-wider">{created.code}</p>
          <p className="text-sm mt-2">Balance: {inr(created.balance_paise)}</p>
        </div>
      )}
    </main>
  );
}

export function SupportPage({ user, season, setSeason }) {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ subject: '', category: 'Order Issue', message: '' });

  const load = () => {
    if (user) api.get('/support/tickets').then((r) => setTickets(r.data)).catch(() => {});
  };
  useEffect(load, [user]);

  const submit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please sign in to submit a ticket');
    try {
      await api.post('/support/tickets', form);
      toast.success('Support ticket created');
      setForm({ subject: '', category: 'Order Issue', message: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <HelpCircle className="text-[#1B4332]" size={32} />
          <div>
            <h1 className="text-3xl font-extrabold">Help Center &amp; Preferences</h1>
            <p className="text-sm text-gray-500">FAQs, order help, seasonal theme settings, and support tickets.</p>
          </div>
        </div>
        {setSeason && (
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <span className="text-xs font-semibold text-gray-600">Season Theme:</span>
            <select
              aria-label="Season animation"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="text-xs font-semibold bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="christmas">❄️ Christmas Snow</option>
              <option value="diwali">🎆 Diwali Crackers</option>
              <option value="off">Off</option>
            </select>
          </div>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={submit} className={card + ' space-y-3'}>
          <h2 className="font-bold text-lg">Create Support Ticket</h2>
          <input required className={inp} placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <select className={inp} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option>Order Issue</option>
            <option>Return &amp; Refund</option>
            <option>Subscription Help</option>
            <option>Become a Worker / Seller</option>
            <option>Request Admin Access</option>
            <option>General Inquiry</option>
          </select>
          <textarea required rows={3} className={inp} placeholder="Describe your issue or worker/seller product details..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button className={btn + ' w-full'}>Submit Ticket</button>
        </form>
        <div className={card + ' space-y-3'}>
          <h2 className="font-bold text-lg">Frequently Asked Questions</h2>
          <div className="text-sm space-y-2 text-gray-700">
            <p><strong>How long does delivery take?</strong><br/>2–3 business days in metros, 4–6 days elsewhere.</p>
            <p><strong>Can I pause my tea subscription?</strong><br/>Yes, anytime from the Subscriptions page.</p>
            <p><strong>How do I use loyalty points?</strong><br/>Visit Rewards to redeem points for instant discounts.</p>
          </div>
        </div>
      </div>
      {user && tickets.length > 0 && (
        <div className={card}>
          <h2 className="font-bold text-lg mb-3">Your Support Tickets</h2>
          {tickets.map((t) => (
            <div key={t.id} className="py-3 border-b border-gray-100 last:border-0 text-sm">
              <div className="flex justify-between font-bold">
                <span>#{t.id} — {t.subject}</span>
                <span className="uppercase text-xs px-2 py-0.5 rounded bg-green-50 text-green-800">{t.status}</span>
              </div>
              <p className="text-gray-600 mt-1">{t.message}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
