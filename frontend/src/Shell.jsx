import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { matchRoute, useRoute } from './router.js';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Painel from './pages/Painel.jsx';
import MeusCursos from './pages/MeusCursos.jsx';
import Explorar from './pages/Explorar.jsx';
import Conquistas from './pages/Conquistas.jsx';
import Progresso from './pages/Progresso.jsx';
import Curso from './pages/Curso.jsx';
import Loja from './pages/Loja.jsx';
import Licao from './pages/Licao.jsx';
import Perfil from './pages/Perfil.jsx';
import ChatBubble from './components/ChatBubble.jsx';
import AppBackdrop from './components/AppBackdrop.jsx';
import { celebrate } from './celebrate.js';

const PAGES = { painel: Painel, cursos: MeusCursos, explorar: Explorar, conquistas: Conquistas, loja: Loja, progresso: Progresso, perfil: Perfil };
const TITLES = { painel: 'Meu Painel', cursos: 'Meus Cursos', explorar: 'Explorar', conquistas: 'Conquistas', loja: 'Loja', progresso: 'Meu progresso', perfil: 'Meu perfil', curso: 'Meus Cursos' };
const NAV = { painel: '/', cursos: '/cursos', explorar: '/explorar', conquistas: '/conquistas', loja: '/loja', progresso: '/progresso', perfil: '/perfil', curso: '/cursos' };

// Junta as novidades de uma ação (nível novo, curso liberado, troféu...) em uma frase
export function rewardMessage(r) {
  if (!r) return '';
  const parts = [];
  if (r.completedCourse) parts.push('Curso concluído. Mandou bem!');
  if (r.leveledUp) parts.push(`Você subiu para o nível ${r.level}!`);
  (r.unlocked ?? []).forEach((t) => parts.push(`Curso liberado: ${t}`));
  (r.achievements ?? []).forEach((t) => parts.push(`Troféu novo: ${t}`));
  return parts.join(' · ');
}

export default function Shell({ onLogout }) {
  const route = useRoute();
  const { name, params } = matchRoute(route);
  const [me, setMe] = useState(null);
  const [version, setVersion] = useState(0); // sobe a cada ação, para as páginas recarregarem
  const [toast, setToast] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setMenuOpen(false); }, [route]); // fecha o menu ao trocar de página

  useEffect(() => { api.me().then(setMe).catch(() => {}); }, [version]);

  // Relógio da plataforma: a cada 15 s avisa o servidor, mas só se a aba está visível
  // e a criança mexeu na tela no último minuto (parada ou em outra aba, não conta).
  useEffect(() => {
    let lastMove = Date.now();
    const touch = () => { lastMove = Date.now(); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastMove < 60_000) api.ping(15).catch(() => {});
    }, 15_000);
    return () => { clearInterval(timer); events.forEach((e) => window.removeEventListener(e, touch)); };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const onReward = useCallback((result) => {
    const msg = rewardMessage(result);
    if (msg) { setToast(msg); celebrate('big'); } // nível novo, curso concluído, troféu ou curso liberado
    setVersion((v) => v + 1);
  }, []);

  if (!me) return <p className="p-10 text-ink-soft">Carregando…</p>;

  // A lição usa a tela inteira (modo foco), sem menu
  if (name === 'licao') return (
    <>
      <AppBackdrop focus />
      <Licao key={`${params.id}-${params.pos}`} params={params} me={me} onReward={onReward} />
    </>
  );

  const Page = name === 'curso' ? Curso : PAGES[name];

  return (
    <div className="flex min-h-screen">
      <AppBackdrop />
      <Sidebar route={NAV[name]} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="min-w-0 flex-1">
        <Topbar user={me} title={TITLES[name]} onLogout={onLogout} version={version} onMenu={() => setMenuOpen(true)} />
        <main key={route} className="cg-page mx-auto max-w-[1180px] p-4 pb-24 sm:p-7">
          <Page version={version} onReward={onReward} params={params} me={me} />
        </main>
      </div>

      <ChatBubble />

      {toast && (
        <div role="status" className="cg-toast fixed bottom-20 left-1/2 z-50 w-[calc(100vw-32px)] max-w-max -translate-x-1/2 rounded-xl text-center sm:bottom-6 bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
