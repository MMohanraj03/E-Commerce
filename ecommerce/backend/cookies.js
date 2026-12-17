const isProd = process.env.NODE_ENV === 'production';

// Use __Host- prefix in production (requires Secure, Path=/, no Domain)
const cookieName = (base) => (isProd ? `__Host-${base}` : base);

const baseFlags = (httpOnly = true, maxAgeMs = 15 * 60 * 1000, sameSite = 'lax', path = '/') => ({
  httpOnly,
  secure: isProd,
  sameSite,
  path,
  maxAge: maxAgeMs,
});

function setConsentCookie(res, consent) {
  res.cookie(cookieName('lk_consent'), JSON.stringify(consent), baseFlags(false, 365 * 24 * 60 * 60 * 1000, 'lax', '/'));
}

function clearNonEssentialCookies(res, consent) {
  if (!consent.preferences) {
    res.clearCookie(cookieName('lk_pin'), { path: '/' });
    res.clearCookie(cookieName('lk_recent'), { path: '/' });
    res.clearCookie(cookieName('lk_theme'), { path: '/' });
    res.clearCookie(cookieName('lk_xmas_off'), { path: '/' });
  }
  if (!consent.marketing) {
    res.clearCookie(cookieName('lk_utm'), { path: '/' });
  }
}

module.exports = { cookieName, baseFlags, setConsentCookie, clearNonEssentialCookies };
