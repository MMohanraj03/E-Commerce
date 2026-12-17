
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
  <svg width="110" height="136" viewBox="0 0 110 136" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="snowGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="70%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </radialGradient>
    </defs>
    {/* Ground Shadow */}
    <ellipse cx="55" cy="128" rx="32" ry="6" fill="#0F172A" opacity="0.12" />
    {/* Twig Arms & Mittens */}
    <path d="M26 84 L8 68" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="8" cy="68" r="5" fill="#DC2626" />
    <path d="M84 84 L102 68" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="102" cy="68" r="5" fill="#DC2626" />
    {/* Body & Head */}
    <circle cx="55" cy="96" r="30" fill="url(#snowGrad)" stroke="#CBD5E1" strokeWidth="1.5" />
    <circle cx="55" cy="54" r="22" fill="url(#snowGrad)" stroke="#CBD5E1" strokeWidth="1.5" />
    {/* Rosy Cheeks & Eyes */}
    <circle cx="42" cy="56" r="3.5" fill="#FDA4AF" opacity="0.7" />
    <circle cx="68" cy="56" r="3.5" fill="#FDA4AF" opacity="0.7" />
    <circle cx="47" cy="48" r="2.8" fill="#0F172A" />
    <circle cx="46.2" cy="47.2" r="0.9" fill="#FFFFFF" />
    <circle cx="63" cy="48" r="2.8" fill="#0F172A" />
    <circle cx="62.2" cy="47.2" r="0.9" fill="#FFFFFF" />
    {/* Carrot Nose & Smile */}
    <polygon points="55,52 72,55.5 55,59" fill="#F97316" />
    <path d="M47 63 Q55 69 63 63" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" fill="none" />
    {/* Scarf */}
    <rect x="36" y="71" width="38" height="8" rx="4" fill="#DC2626" />
    <rect x="60" y="75" width="9" height="22" rx="3" fill="#B91C1C" />
    {/* Buttons */}
    <circle cx="55" cy="89" r="3" fill="#1E293B" />
    <circle cx="55" cy="100" r="3" fill="#1E293B" />
    <circle cx="55" cy="111" r="3" fill="#1E293B" />
    {/* Top Hat with Red Ribbon */}
    <rect x="38" y="16" width="34" height="16" rx="3" fill="#1E293B" />
    <rect x="38" y="27" width="34" height="4" fill="#DC2626" />
    <rect x="30" y="31" width="50" height="5.5" rx="2.5" fill="#0F172A" />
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
  const flakeCount = isMobile ? 18 : 36;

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
