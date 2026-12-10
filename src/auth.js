// Basit yönetici girişi (yalnızca ön yüz). Giriş bilgileri README.md'de.
// Şifre düz metin değil, SHA-256 özeti olarak saklanır.
// Not: Gerçek kullanımda giriş bir sunucuda doğrulanmalıdır.

const USERNAME = 'admin';
const PASSWORD_SHA256 = '32ca47295292647972dd78b98db048f7938ff31e44994d154590f695401d6eb3';
const KEY = 'ms-auth';
const REMEMBER_DAYS = 30;

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function login(username, password, remember) {
  const ok = username.trim().toLowerCase() === USERNAME && (await sha256(password)) === PASSWORD_SHA256;
  if (!ok) return null;
  const session = { user: USERNAME, name: 'Yönetici', expires: Date.now() + REMEMBER_DAYS * 864e5 };
  try {
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session));
    // "Beni hatırla" seçilirse kullanıcı adını da formda hazır tut
    if (remember) localStorage.setItem('ms-last-user', USERNAME); else localStorage.removeItem('ms-last-user');
  } catch { /* depolama kapalıysa sadece bu oturum */ }
  return session;
}

export function getSession() {
  try {
    const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
    const s = raw && JSON.parse(raw);
    if (s && s.expires > Date.now()) return s;
  } catch { /* yok say */ }
  return null;
}

export function lastUser() {
  try { return localStorage.getItem('ms-last-user') ?? ''; } catch { return ''; }
}

export function logout() {
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* yok say */ }
}
