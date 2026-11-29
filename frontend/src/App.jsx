import { useCallback, useEffect, useState } from 'react';
import { api, auth } from './api.js';
import Login from './components/Login.jsx';
import Shell from './Shell.jsx';

export default function App() {
  const [logged, setLogged] = useState(() => Boolean(auth.get()));

  const handleLogin = useCallback((token) => { auth.set(token); setLogged(true); }, []);

  const handleLogout = useCallback(async () => {
    try { await api.logout(); } catch { /* token expirado: só limpa */ }
    auth.clear();
    setLogged(false);
  }, []);

  // Qualquer resposta 401 (token velho, perfil apagado) volta para o login
  useEffect(() => {
    const expired = () => { auth.clear(); setLogged(false); };
    window.addEventListener('codiguin:unauthorized', expired);
    return () => window.removeEventListener('codiguin:unauthorized', expired);
  }, []);

  return logged ? <Shell onLogout={handleLogout} /> : <Login onEnter={handleLogin} />;
}
