import { createContext, useContext, useState, useEffect } from 'react';
import { X, Shield } from 'lucide-react';
import api from '../api';

const POLICY_VERSION = '1.0';
const ConsentCtx = createContext();
export const useConsent = () => useContext(ConsentCtx);

const LABELS = {
  en: {
    title: 'Your Privacy & Cookie Choices',
    desc: 'We use strictly necessary cookies for login, cart, and security. Optional cookies help remember your delivery PIN, improve performance, and personalize offers.',
    accept: 'Accept all',
    reject: 'Reject non-essential',
    customize: 'Customize',
    save: 'Save choices',
  },
  ta: {
    title: 'உங்கள் தனியுரிமை மற்றும் குக்கீ தேர்வுகள்',
    desc: 'உள்நுழைவு, கார்ட் மற்றும் பாதுகாப்பிற்கு தேவையான குக்கீகளைப் பயன்படுத்துகிறோம். விருப்ப குக்கீகள் உங்கள் பின் குறியீட்டை நினைவில் கொள்ள உதவுகின்றன.',
    accept: 'அனைத்தையும் ஏற்கவும்',
    reject: 'தேவையானவை மட்டும்',
    customize: 'தனிப்பயனாக்கு',
    save: 'சேமிக்கவும்',
  },
  hi: {
    title: 'आपकी गोपनीयता और कुकी विकल्प',
    desc: 'हम लॉगिन, कार्ट और सुरक्षा के लिए आवश्यक कुकीज़ का उपयोग करते हैं। वैकल्पिक कुकीज़ आपका डिलीवरी पिन याद रखने में मदद करती हैं।',
    accept: 'सभी स्वीकार करें',
    reject: 'केवल आवश्यक',
    customize: 'कस्टमाइज़ करें',
    save: 'विकल्प सहेजें',
  },
};

export const COOKIE_TABLE = [
  { name: 'lk_access', category: 'Necessary', purpose: 'JWT access token', duration: '15 min', provider: 'Leaf & Kettle' },
  { name: 'lk_refresh', category: 'Necessary', purpose: 'Rotating refresh token', duration: '7 days', provider: 'Leaf & Kettle' },
  { name: 'lk_csrf', category: 'Necessary', purpose: 'CSRF protection token', duration: 'Session', provider: 'Leaf & Kettle' },
  { name: 'lk_cart', category: 'Necessary', purpose: 'Guest shopping cart ID', duration: '30 days', provider: 'Leaf & Kettle' },
  { name: 'lk_consent', category: 'Necessary', purpose: 'Stores your cookie preferences', duration: '12 months', provider: 'Leaf & Kettle' },
  { name: 'lk_pin', category: 'Preferences', purpose: 'Saved delivery PIN & city', duration: '6 months', provider: 'Leaf & Kettle' },
  { name: 'lk_recent', category: 'Preferences', purpose: 'Recently viewed products', duration: '30 days', provider: 'Leaf & Kettle' },
  { name: 'lk_utm', category: 'Marketing', purpose: 'Campaign attribution', duration: '30 days', provider: 'Leaf & Kettle' },
];

export function ConsentProvider({ children }) {
  const [consent, setConsent] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('lk_consent'));
      return saved?.version === POLICY_VERSION ? saved : null;
    } catch {
      return null;
    }
  });
  const [modalOpen, setModalOpen] = useState(false);

  const saveConsent = async (choices) => {
    const payload = { version: POLICY_VERSION, ...choices, timestamp: new Date().toISOString() };
    setConsent(payload);
    localStorage.setItem('lk_consent', JSON.stringify(payload));
    if (!choices.preferences) {
      localStorage.removeItem('delivery_loc');
      localStorage.removeItem('xmas_snow');
    }
    setModalOpen(false);
    try {
      await api.post('/consent', choices);
    } catch {
      // Offline/guest fallback already saved in localStorage
    }
  };

  return (
    <ConsentCtx.Provider value={{ consent, saveConsent, modalOpen, setModalOpen }}>
      {children}
      <CookieBanner />
    </ConsentCtx.Provider>
  );
}

export function ConsentGate({ category, children }) {
  const { consent } = useConsent();
  if (!consent || !consent[category]) return null;
  return children;
}

function CookieBanner() {
  const { consent, saveConsent, modalOpen, setModalOpen } = useConsent();
  const [lang, setLang] = useState('en');
  const [prefs, setPrefs] = useState({ preferences: false, analytics: false, marketing: false });

  useEffect(() => {
    if (consent) {
      setPrefs({
        preferences: !!consent.preferences,
        analytics: !!consent.analytics,
        marketing: !!consent.marketing,
      });
    }
  }, [consent]);

  const t = LABELS[lang];

  return (
    <>
      {!consent && !modalOpen && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 z-50 max-w-sm w-[calc(100vw-2rem)] bg-[#ECFDF5] border-2 border-[#16A34A] rounded-2xl shadow-2xl p-4"
        >
          <div className="flex flex-col gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-[#1B4332] flex items-center gap-1.5">
                  <Shield size={16} className="text-[#16A34A]" /> {t.title}
                </span>
                <select
                  aria-label="Consent language"
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="text-xs border border-gray-300 rounded px-2 py-0.5 bg-white"
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ்</option>
                  <option value="hi">हिन्दी</option>
                </select>
              </div>
              <p className="text-xs text-gray-700">{t.desc}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => saveConsent({ preferences: true, analytics: true, marketing: true })}
                className="bg-[#16A34A] hover:bg-[#15803D] text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                {t.accept}
              </button>
              <button
                onClick={() => saveConsent({ preferences: false, analytics: false, marketing: false })}
                className="bg-[#1B4332] hover:bg-[#14532D] text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                {t.reject}
              </button>
              <button
                onClick={() => setModalOpen(true)}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                {t.customize}
              </button>
            </div>
          </div>
        </div>
      )}

      {consent && !modalOpen && (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="fixed bottom-4 left-4 z-40 bg-[#ECFDF5] hover:bg-[#DCFCE7] text-[#1B4332] border border-[#16A34A] shadow-md text-xs font-bold px-3 py-2 rounded-full flex items-center gap-1.5 cursor-pointer transition"
        >
          <Shield size={14} className="text-[#16A34A]" />
          <span>Cookie Settings</span>
        </button>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center p-4" onClick={() => setModalOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cookie preferences"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-extrabold text-lg text-[#1B4332]">Cookie Preferences</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div><p className="font-bold">Strictly Necessary</p><p className="text-xs text-gray-500">Always active for login, cart, and security.</p></div>
                <span className="text-xs font-bold text-[#16A34A]">Always On</span>
              </div>
              {[
                ['preferences', 'Preferences', 'Remembers your delivery PIN, city, and recently viewed items.'],
                ['analytics', 'Analytics', 'Privacy-friendly first-party performance metrics.'],
                ['marketing', 'Marketing', 'Campaign attribution and personalized festive offers.'],
              ].map(([key, title, sub]) => (
                <label key={key} className="flex items-center justify-between p-3 border border-gray-200 rounded-xl cursor-pointer">
                  <div><p className="font-bold">{title}</p><p className="text-xs text-gray-500">{sub}</p></div>
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                    className="w-4 h-4 accent-[#16A34A]"
                  />
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => saveConsent(prefs)} className="bg-[#16A34A] hover:bg-[#15803D] text-white px-5 py-2 rounded-lg text-xs font-bold cursor-pointer">
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CookiePolicyPage() {
  const { setModalOpen } = useConsent();
  return (
    <main className="max-w-4xl mx-auto px-6 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-[#1B4332]">Cookie Policy</h1>
      <p className="text-sm text-gray-600">
        Aligned with the Digital Personal Data Protection Act, 2023 (India). You can update or withdraw your consent at any time.
      </p>
      <button onClick={() => setModalOpen(true)} className="bg-[#16A34A] text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer">
        Open Cookie Settings
      </button>
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase">
            <tr><th className="p-3">Cookie</th><th className="p-3">Category</th><th className="p-3">Purpose</th><th className="p-3">Duration</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {COOKIE_TABLE.map((c) => (
              <tr key={c.name}><td className="p-3 font-mono font-bold">{c.name}</td><td className="p-3">{c.category}</td><td className="p-3">{c.purpose}</td><td className="p-3">{c.duration}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
