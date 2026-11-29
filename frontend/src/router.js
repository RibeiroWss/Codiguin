import { useEffect, useState } from 'react';

// Roteador simples por hash: #/cursos, #/curso/3, #/curso/3/licao/2 ... (não precisa instalar nada)
const read = () => window.location.hash.replace(/^#/, '') || '/';

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const go = (path) => { window.location.hash = path; };

// Transforma o caminho em { name, params }
export function matchRoute(route) {
  let m;
  if ((m = route.match(/^\/curso\/(\d+)\/licao(?:\/(\d+))?$/))) return { name: 'licao', params: { id: Number(m[1]), pos: m[2] ? Number(m[2]) : null } };
  if ((m = route.match(/^\/curso\/(\d+)$/))) return { name: 'curso', params: { id: Number(m[1]) } };
  const simple = { '/': 'painel', '/cursos': 'cursos', '/explorar': 'explorar', '/conquistas': 'conquistas', '/loja': 'loja', '/progresso': 'progresso', '/perfil': 'perfil' };
  return { name: simple[route] ?? 'painel', params: {} };
}
