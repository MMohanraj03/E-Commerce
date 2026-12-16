import { useState, useEffect } from 'react';
import './ChristmasEffects.css';

// Active for 15 days (December 15 through December 29, inclusive)
const CHRISTMAS_CONFIG = {
  startMonth: 12,
  startDay: 15,
  endMonth: 12,
  endDay: 29,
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

const SnowmanSVG = () => (
  <svg width="92" height="116" viewBox="0 0 92 116" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="46" cy="84" r="26" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
    <circle cx="46" cy="48" r="19" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
    <circle cx="40" cy="44" r="2.5" fill="#0F172A" />
    <circle cx="52" cy="44" r="2.5" fill="#0F172A" />
    <polygon points="46,48 58,51 46,54" fill="#F97316" />
    <rect x="32" y="20" width="28" height="10" rx="2" fill="#1E293B" />
    <rect x="26" y="28" width="40" height="5" rx="2" fill="#1E293B" />
    <rect x="30" y="64" width="32" height="6" rx="3" fill="#DC2626" />
    <circle cx="46" cy="78" r="2.5" fill="#1E293B" />
    <circle cx="46" cy="88" r="2.5" fill="#1E293B" />
  </svg>
);

export default function ChristmasEffects() {
  const active = isChristmasActive();
  const [paused, setPaused] = useState(false);
  const [santaKey, setSantaKey] = useState(0);
  const [santaTop, setSantaTop] = useState(16);

  useEffect(() => {
    if (!active) return;
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    const interval = setInterval(() => {
      setSantaTop(10 + Math.floor(Math.random() * 28));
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

  return (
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

      {/* High-Quality Flying Santa Sleigh */}
      <div key={santaKey} className="xmas-santa" style={{ top: `${santaTop}%` }}>
        <img
          src="/images/flying-santa.png"
          alt="Flying Santa Claus"
          className="w-44 md:w-56 h-auto select-none brightness-105 contrast-110 saturate-125 drop-shadow-md"
        />
      </div>

      {/* Santa on the bottom-left (white background blended out) */}
      <img
        src="/images/santa.png"
        alt="Santa Claus"
        className="xmas-snowman left-2 w-28 md:w-36 h-auto hidden sm:block select-none"
      />
      {/* Snowman on the bottom-right */}
      <div className="xmas-snowman right-3 hidden sm:block">
        <SnowmanSVG />
      </div>
    </div>
  );
}
