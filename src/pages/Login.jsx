import { useState } from 'react';
import { AudioLines, User, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { login, lastUser } from '../auth.js';
import { studio } from '../data/stuidoData.js';

export function Login({ onLogin }) {
  const remembered = lastUser();
  const [username, setUsername] = useState(remembered);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(Boolean(remembered));
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const session = await login(username, password, remember);
    setBusy(false);
    if (session) onLogin(session);
    else { setError('Kullanıcı adı veya şifre hatalı.'); setPassword(''); }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <span className="logo lg"><AudioLines size={24} /></span>
        <h1>{studio.name}</h1>
        <p className="muted">Yönetici paneline giriş yap</p>

        <label className="field">
          <span>Kullanıcı adı</span>
          <div className="input-icon">
            <User size={16} />
            <input autoComplete="username" value={username} onChange={(e) => { setUsername(e.target.value); setError(''); }} required autoFocus={!remembered} />
          </div>
        </label>

        <label className="field">
          <span>Şifre</span>
          <div className="input-icon">
            <Lock size={16} />
            <input type={show ? 'text' : 'password'} autoComplete="current-password" value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }} required autoFocus={Boolean(remembered)} />
            <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'Şifreyi gizle' : 'Şifreyi göster'}>
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span className="box" />
          Beni hatırla <small>(30 gün)</small>
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button className="primary block" disabled={busy}><LogIn size={16} /> {busy ? 'Kontrol ediliyor…' : 'Giriş yap'}</button>
      </form>
    </div>
  );
}
