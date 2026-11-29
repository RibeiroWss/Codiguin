const TOKEN_KEY = 'codiguin.token';

export const auth = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(url, options = {}) {
  const token = auth.get();
  const res = await fetch(url, {
    ...options,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...options.headers },
  });
  if (res.status === 401) window.dispatchEvent(new Event('codiguin:unauthorized'));
  if (!res.ok) {
    const err = new Error((await res.json().catch(() => ({}))).error ?? 'Erro na requisição');
    err.status = res.status;
    throw err;
  }
  return res.json();
}

const post = (url, body = {}) =>
  request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

// Chat em tempo real: lê a resposta por pedaços (SSE) e chama onDelta a cada trecho
export async function streamChat(messages, lesson, onDelta, signal) {
  const token = auth.get();
  const res = await fetch('/api/chat', {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify({ messages, lesson }),
  });
  if (res.status === 401) window.dispatchEvent(new Event('codiguin:unauthorized'));
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Não consegui falar com o Codiguin.');
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const parts = buf.split('\n\n'); buf = parts.pop();
    for (const p of parts) {
      const data = p.replace(/^data:\s*/, '');
      if (!data || data === '[DONE]') continue;
      const j = JSON.parse(data);
      if (j.error) throw new Error(j.error);
      if (j.delta) onDelta(j.delta);
    }
  }
}

export const api = {
  ping: (seconds) => post('/api/activity/ping', { seconds }),
  start: (nickname, avatar) => post('/api/auth/start', { nickname, avatar }),
  login: (nickname, password) => post('/api/auth/login', { nickname, password }),
  guest: () => post('/api/auth/guest'),
  logout: () => post('/api/auth/logout'),
  dashboard: () => request('/api/dashboard'),
  me: () => request('/api/me'),
  catalog: () => request('/api/catalog'),
  achievements: () => request('/api/achievements'),
  progress: () => request('/api/progress'),
  profile: () => request('/api/profile'),
  courses: (tab) => request(`/api/courses?tab=${tab}`),
  course: (id) => request(`/api/courses/${id}`),
  lesson: (id, pos) => request(`/api/courses/${id}/lessons/${pos}`),
  answerLesson: (id, pos, answer) => post(`/api/courses/${id}/lessons/${pos}/answer`, { answer }),
  shop: () => request('/api/shop'),
  buyItem: (id) => post(`/api/shop/${id}/buy`),
  equipItem: (id) => post(`/api/shop/${id}/equip`),
  chatStatus: () => request('/api/chat/status'),
  askLesson: (id, pos, mode) => post(`/api/courses/${id}/lessons/${pos}/ask`, { mode }),
  notifications: () => request('/api/notifications'),
  readNotifications: () => post('/api/notifications/read'),
  answerChallenge: (id, answer) => post(`/api/challenges/${id}/answer`, { answer }),
};
