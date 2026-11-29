import { useEffect, useState } from 'react';
import { Bell, LogOut, Menu, Search, Zap } from 'lucide-react';
import { api } from '../api.js';
import { Avatar } from './Avatars.jsx';
import Notifications from './Notifications.jsx';

export default function Topbar({ user, title, onLogout, version, onMenu }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => { api.notifications().then((d) => setUnread(d.unread)).catch(() => {}); }, [version]);

  return (
    <header className="relative flex h-[66px] items-center gap-2 border-b border-slate-200 bg-white cg-top px-3 sm:gap-4 sm:px-6">
      <button onClick={onMenu} aria-label="Abrir menu" className="grid h-10 w-10 flex-none place-items-center rounded-[10px] text-ink hover:bg-slate-100 lg:hidden">
        <Menu size={22} />
      </button>
      <h2 className="min-w-0 truncate whitespace-nowrap text-[15px] font-bold">{title}</h2>

      <label className="ml-6 hidden max-w-[330px] flex-1 items-center gap-2 rounded-xl bg-slate-100/80 px-3.5 py-2.5 md:flex">
        <Search size={15} className="text-ink-soft" />
        <input placeholder="O que você quer aprender hoje?" aria-label="Buscar"
               onKeyDown={(e) => { if (e.key === 'Enter') window.location.hash = '#/explorar'; }}
               className="w-full bg-transparent text-xs outline-none placeholder:text-ink-soft" />
      </label>

      <div className="ml-auto flex flex-none items-center gap-1.5 sm:gap-4">
        <span key={user.balance ?? user.xp} className="cg-bump flex items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-100 px-2.5 py-2 text-xs font-bold text-brand-600 sm:px-3.5">
          <Zap size={14} /> {(user.balance ?? user.xp).toLocaleString('pt-BR')} XP
        </span>
        <button onClick={() => setOpen((o) => !o)} aria-label="Notificações" aria-expanded={open}
                className={`relative grid h-9 w-9 place-items-center rounded-[10px] ${open ? 'bg-brand-100 text-brand-600' : 'hover:bg-slate-100'}`}>
          <Bell size={19} strokeWidth={1.8} className={unread > 0 ? 'cg-ring' : ''} />
          {unread > 0 && <span className="absolute right-[7px] top-[7px] h-2 w-2 rounded-full bg-orange-500" />}
        </button>
        <div className="flex items-center gap-1 sm:gap-3 sm:border-l sm:border-[#B9C1DA] sm:pl-4">
          <a href="#/perfil" title="Meu perfil" aria-label="Meu perfil" className="flex items-center gap-3 rounded-xl hover:opacity-90">
            <span className="grid h-9 w-9 place-items-center sm:h-10 sm:w-10 overflow-hidden rounded-xl bg-brand-100">
              <Avatar id={user.avatar} className="h-8 w-8 sm:h-9 sm:w-9" />
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="text-xs font-bold">{user.name}</p>
              <p className="text-[11px] text-ink-soft">Nível {user.level}</p>
            </div>
          </a>
          <button onClick={onLogout} aria-label="Sair" title="Sair" className="rounded-lg p-2 text-ink-soft hover:bg-slate-100">
            <LogOut size={17} />
          </button>
        </div>
      </div>
      {open && <Notifications onClose={() => setOpen(false)} onRead={() => setUnread(0)} />}
    </header>
  );
}
