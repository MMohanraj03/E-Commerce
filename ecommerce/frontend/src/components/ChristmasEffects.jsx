import { useState, useEffect } from 'react';
import './ChristmasEffects.css';

// Change these dates to control when the Christmas effect is active (inclusive)
const CHRISTMAS_CONFIG = {
  startMonth: 12,
  startDay: 1,
  endMonth: 12,
  endDay: 30,
};

function isChristmasActive() {
  const params = new URLSearchParams(window.location.search);
  const preview = params.get('previewChristmas');
  if (preview === 'on') return true;
  if (preview === 'off') return false;

  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return (
    (m > CHRISTMAS_CONFIG.startMonth || (m === CHRISTMAS_CONFIG.startMonth && d >= CHRISTMAS_CONFIG.startDay)) &&
    (m < CHRISTMAS_CONFIG.endMonth || (m === CHRISTMAS_CONFIG.endMonth && d <= CHRISTMAS_CONFIG.endDay))
  );
}

export default function ChristmasEffects() {
  const active = isChristmasActive();
  const [enabled, setEnabled] = useState(() => localStorage.getItem('xmas_snow') !== 'off');
  const [paused, setPaused] = useState(false);
  const [santaKey, setSantaKey] = useState(0);
  const [santaTop, setSantaTop] = useState(18);

  useEffect(() => {
    if (!active) return;
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    const interval = setInterval(() => {
      setSantaTop(10 + Math.floor(Math.random() * 30));
      setSantaKey((k) => k + 1);
    }, 5000);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      clearInterval(interval);
    };
  }, [active]);

  if (!active) return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const flakeCount = isMobile ? 22 : 45;

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem('xmas_snow', next ? 'on' : 'off');
  };

  return (
    <>
      {enabled && (
        <div className={`christmas-overlay ${paused ? 'xmas-paused' : ''}`} aria-hidden="true">
          {/* Snowfall */}
          {Array.from({ length: flakeCount }).map((_, i) => (
            <span
              key={i}
              className="xmas-flake select-none"
              style={{
                left: `${(i * (100 / flakeCount)) % 100}%`,
                fontSize: `${10 + (i % 4) * 3}px`,
                opacity: 0.45 + (i % 4) * 0.12,
                animationDuration: `${6 + (i % 5) * 2}s`,
                animationDelay: `${(i % 6) * 0.7}s`,
              }}
            >
              ❄
            </span>
          ))}

          {/* Flying Santa & Reindeer */}
          <div key={santaKey} className="xmas-santa" style={{ top: `${santaTop}%` }}>
            <svg width="160" height="48" viewBox="0 0 160 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="15" cy="30" r="2" fill="#FDE047" opacity="0.7" />
              <circle cx="28" cy="26" r="2.5" fill="#FDE047" opacity="0.8" />
              <rect x="38" y="24" width="38" height="12" rx="4" fill="#DC2626" />
              <path d="M35 38 H80" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              <circle cx="54" cy="18" r="6" fill="#FCA5A5" />
              <path d="M48 15 L54 7 L60 15 Z" fill="#DC2626" />
              <line x1="76" y1="28" x2="108" y2="26" stroke="#92400E" strokeWidth="1.5" />
              <ellipse cx="122" cy="26" rx="12" ry="6" fill="#92400E" />
              <circle cx="135" cy="20" r="4.5" fill="#92400E" />
              <circle cx="140" cy="20" r="2" fill="#EF4444" />
            </svg>
          </div>

          {/* Corner Snowmen */}
          <div className="xmas-snowman left-3 hidden sm:block">
            <svg width="46" height="58" viewBox="0 0 46 58" fill="none">
              <circle cx="23" cy="42" r="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="23" cy="24" r="9.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="20" cy="22" r="1.3" fill="#0F172A" />
              <circle cx="26" cy="22" r="1.3" fill="#0F172A" />
              <polygon points="23,24 29,25.5 23,27" fill="#F97316" />
              <rect x="16" y="10" width="14" height="5" rx="1" fill="#1E293B" />
              <rect x="13" y="14" width="20" height="2.5" rx="1" fill="#1E293B" />
            </svg>
          </div>
          <div className="xmas-snowman right-3 hidden sm:block">
            <svg width="46" height="58" viewBox="0 0 46 58" fill="none">
              <circle cx="23" cy="42" r="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="23" cy="24" r="9.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="20" cy="22" r="1.3" fill="#0F172A" />
              <circle cx="26" cy="22" r="1.3" fill="#0F172A" />
              <polygon points="23,24 29,25.5 23,27" fill="#F97316" />
              <rect x="16" y="10" width="14" height="5" rx="1" fill="#1E293B" />
              <rect x="13" y="14" width="20" height="2.5" rx="1" fill="#1E293B" />
            </svg>
          </div>
        </div>
      )}

      {/* Snow On/Off Toggle */}
      <button
        onClick={toggle}
        className="fixed bottom-4 left-16 z-40 bg-white/90 hover:bg-white text-gray-800 border border-gray-200 shadow-sm text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer transition"
      >
        Snow: {enabled ? 'On' : 'Off'}
      </button>
    </>
  );
}
