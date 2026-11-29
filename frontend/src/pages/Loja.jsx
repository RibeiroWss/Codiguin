import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Clock, Info, Lock, X, Zap } from 'lucide-react';
import { api } from '../api.js';
import { Avatar } from '../components/Avatars.jsx';
import { ShopArt } from '../components/ShopArt.jsx';
import Section, { PageBanner } from '../components/Section.jsx';
import { celebrate } from '../celebrate.js';

const fmt = (n) => n.toLocaleString('pt-BR');
const Art = ({ item, size, icon }) => <ShopArt slug={item.slug} size={size} icon={icon} codiguin={<Avatar id="codiguin" className="h-[72px] w-[72px]" />} />;

function ItemCard({ item, balance, onBuy, onEquip }) {
  const missing = item.price - balance;
  return (
    <div className={`flex flex-col items-center rounded-2xl border border-[#B9C1DA] bg-white px-3 pb-3 pt-4 text-center sm:px-4 sm:pb-4 sm:pt-5 shadow-[0_1px_2px_rgba(30,30,70,.06)]`}>
      <div className={!item.owned && missing > 0 ? 'opacity-80 grayscale-[.55]' : ''}><Art item={item} /></div>
      <h3 className="mt-3.5 text-sm font-bold">{item.name}</h3>
      <p className="mt-1 min-h-[30px] text-[11px] leading-snug text-ink-soft">{item.description}</p>
      {item.equipped ? <span className="mt-3 text-[11px] font-bold text-slate-600">Seu avatar atual</span>
        : item.owned ? <span className="mt-3 text-[11px] font-bold text-slate-600">Já é seu</span>
        : <span className="mt-3 flex items-center gap-1 text-[13px] font-extrabold text-orange-700"><Zap size={14} /> {fmt(item.price)} XP</span>}
      <div className="mt-auto w-full pt-3">
        {item.equipped ? <span className="cg-chip g mx-auto"><Check size={12} /> Equipado agora</span>
          : item.owned ? (item.kind === 'avatar'
              ? <button onClick={() => onEquip(item)} className="w-full rounded-[10px] border border-[#BDA5F5] bg-white px-3.5 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-50">Equipar</button>
              : <span className="cg-chip g mx-auto"><Check size={12} /> No seu mural</span>)
          : missing > 0 ? <button disabled className="flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-[10px] bg-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600"><Lock size={13} /> Faltam {fmt(missing)} XP</button>
          : <button onClick={() => onBuy(item)} className="w-full rounded-[10px] bg-brand-500 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-brand-600">Comprar</button>}
      </div>
    </div>
  );
}

function Tabs({ value, onChange, counts }) {
  return (
    <div className="flex gap-1.5" role="tablist">
      {[['all', 'Todos'], ['mine', `Meus · ${counts.mine}`], ['can', `Posso comprar · ${counts.can}`]].map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} onClick={() => onChange(id)}
                className={`rounded-lg px-3.5 py-2 text-[11px] font-semibold ${value === id ? 'bg-brand-100 text-brand-600' : 'text-ink-soft hover:bg-slate-200/70'}`}>{label}</button>
      ))}
    </div>
  );
}

function Group({ title, sub, items, balance, onBuy, onEquip }) {
  const [tab, setTab] = useState('all');
  const counts = { mine: items.filter((i) => i.owned).length, can: items.filter((i) => !i.owned && i.price <= balance).length };
  const shown = items.filter((i) => tab === 'all' || (tab === 'mine' ? i.owned : !i.owned && i.price <= balance));
  return (
    <Section title={title} sub={sub} tinted right={<Tabs value={tab} onChange={setTab} counts={counts} />}>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {shown.map((i) => <ItemCard key={i.id} item={i} balance={balance} onBuy={onBuy} onEquip={onEquip} />)}
        {tab === 'all' && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#B9C1DA] bg-[#F3F4FA] p-5 text-center">
            <span className="grid h-[104px] w-[104px] place-items-center rounded-3xl border-2 border-dashed border-[#B9C1DA] text-ink-soft">✨</span>
            <h3 className="mt-3.5 text-sm font-bold">Mais itens a caminho</h3>
            <p className="mt-1 text-[11px] text-ink-soft">Toda semana tem novidade aqui na loja.</p>
          </div>
        )}
        {shown.length === 0 && <p className="col-span-full text-sm text-ink-soft">Nada por aqui ainda.</p>}
      </div>
    </Section>
  );
}

// Janelinhas de confirmar e de item comprado
function Modal({ children, onClose }) {
  return (
    <>
      <div className="cg-ov" onClick={onClose} />
      <div role="dialog" className="fixed left-1/2 top-[18vh] z-50 w-[min(470px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-[20px] bg-white shadow-[0_24px_60px_rgba(24,18,56,.4)]">{children}</div>
    </>
  );
}

export default function Loja({ version, onReward, me }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [bought, setBought] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.shop().then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [version]); // eslint-disable-line react-hooks/exhaustive-deps

  const avatars = useMemo(() => data?.items.filter((i) => i.kind === 'avatar') ?? [], [data]);
  const trophies = useMemo(() => data?.items.filter((i) => i.kind === 'trophy') ?? [], [data]);

  if (!data) return <p className="text-ink-soft">{error || 'Carregando…'}</p>;
  const { balance, level } = data;
  const featured = data.items.find((i) => i.featured && !i.owned) ?? null;

  async function buy() {
    setBusy(true); setError('');
    try {
      await api.buyItem(confirm.id);
      setBought(confirm); setConfirm(null); celebrate('shop');
      await load(); onReward({});
    } catch (e) { setError(e.message); setConfirm(null); }
    finally { setBusy(false); }
  }
  async function equip(item) {
    setError('');
    try { await api.equipItem(item.id); setBought(null); await load(); onReward({}); } catch (e) { setError(e.message); }
  }

  return (
    <div className="space-y-7">
      <PageBanner title="Loja do Codiguin" sub="Troque seu XP por itens só seus. Gastar XP não faz você perder nível!"
        right={(
          <div className="rounded-2xl border border-[#BDA5F5] bg-white px-[18px] py-3">
            <small className="block text-[10px] font-bold tracking-wider text-ink-soft">SEU SALDO</small>
            <b className="flex items-center gap-1.5 text-[22px] text-brand-600"><Zap size={20} /> {fmt(balance)} XP</b>
          </div>
        )} />
      <a href="#/cursos" className="-mt-4 flex w-fit items-center gap-1 text-xs font-semibold text-brand-600">Ganhar mais XP fazendo lições <ArrowRight size={14} /></a>
      {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}

      {featured && (
        <Section title="Novidade da semana" sub="Fresquinha na loja" right={<span className="cg-chip o"><Clock size={12} /> Só até domingo</span>}>
          <div className="flex flex-wrap items-center gap-6">
            <Art item={featured} size={132} icon={92} />
            <div className="min-w-[260px] flex-1">
              <span className="cg-chip">{featured.kind === 'avatar' ? 'Avatar' : 'Troféu'}</span>
              <h3 className="mt-2 text-xl font-bold">{featured.name}</h3>
              <p className="mt-1 max-w-[460px] text-[13px] text-ink-soft">{featured.description} Perfeito para quem gosta de aventura.</p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <span className="flex items-center gap-1.5 text-xl font-extrabold text-orange-700"><Zap size={20} /> {fmt(featured.price)} XP</span>
              {featured.price <= balance
                ? <button onClick={() => setConfirm(featured)} className="cg-btn">Quero esse</button>
                : <button disabled className="cg-btn off">Faltam {fmt(featured.price - balance)} XP</button>}
            </div>
          </div>
        </Section>
      )}

      <Group title="Avatares novos" sub="Escolha a cara que combina com você" items={avatars} balance={balance} onBuy={setConfirm} onEquip={equip} />
      <Group title="Troféus especiais" sub="Enfeites para o seu mural de troféus" items={trophies} balance={balance} onBuy={setConfirm} onEquip={equip} />

      {confirm && (
        <Modal onClose={() => setConfirm(null)}>
          <div className="cg-sh" style={{ background: '#fff' }}>
            <div><h2>Comprar este item?</h2><p className="hs">Você confirma e ele já é seu</p></div>
            <button onClick={() => setConfirm(null)} aria-label="Fechar" className="rounded-lg bg-slate-100 p-2 text-ink-soft"><X size={16} /></button>
          </div>
          <div className="p-[22px]">
            <div className="mb-4 flex items-center gap-[18px]">
              <Art item={confirm} size={96} icon={68} />
              <div><span className="cg-chip">{confirm.kind === 'avatar' ? 'Avatar' : 'Troféu'}</span><h3 className="mt-2 text-lg font-bold">{confirm.name}</h3><p className="mt-1 text-[11px] text-ink-soft">{confirm.description}</p></div>
            </div>
            {[['Seu saldo', `${fmt(balance)} XP`, ''], ['Preço do item', `− ${fmt(confirm.price)} XP`, 'text-orange-700'], ['Saldo depois da compra', `${fmt(balance - confirm.price)} XP`, 'text-brand-600']].map(([l, v, c]) => (
              <div key={l} className="flex justify-between border-t border-[#E3E7F1] py-[11px] text-[13px] first:border-t-0"><span>{l}</span><b className={`font-extrabold ${c}`}>{v}</b></div>
            ))}
            <div className="mt-3.5 flex items-start gap-2.5 rounded-xl bg-[#F1EAFF] px-3.5 py-3 text-xs leading-relaxed text-[#4B3A8C]">
              <Info size={16} className="mt-px flex-none" /><span>Gastar XP não tira nível: você continua no <b>nível {level}</b>.</span>
            </div>
            <div className="mt-[18px] flex gap-3">
              <button disabled={busy} onClick={buy} className="cg-btn flex-1">Comprar agora</button>
              <button onClick={() => setConfirm(null)} className="cg-btn g flex-1">Agora não</button>
            </div>
          </div>
        </Modal>
      )}

      {bought && (
        <Modal onClose={() => setBought(null)}>
          <div className="relative grid h-[150px] place-items-center overflow-hidden bg-[#F1EAFF]">
            {['#7C3AED', '#F59E0B', '#10B981', '#EF4444', '#3B82F6'].flatMap((c, i) => [0, 1].map((j) => (
              <i key={`${i}${j}`} className="cg-cf" style={{ left: `${8 + i * 19 + j * 9}%`, background: c, animationDelay: `${i * 0.3 + j * 0.5}s` }} />
            )))}
            <Art item={bought} size={112} icon={80} />
          </div>
          <div className="p-[22px] text-center">
            <span className="cg-chip g"><Check size={12} /> Item novo!</span>
            <h2 className="mt-2.5 text-[22px] font-extrabold">{bought.name} é seu!</h2>
            <p className="mt-1.5 text-[13px] text-ink-soft">{bought.kind === 'avatar' ? 'Quer usar agora como seu avatar? Você troca quando quiser.' : 'Ele já está no seu mural de troféus.'}</p>
            <p className="mt-2.5 text-[11px] text-ink-soft">Saldo agora: <b className="text-brand-600">{fmt(balance)} XP</b></p>
            <div className="mt-[18px] flex gap-3">
              {bought.kind === 'avatar' && <button onClick={() => equip(bought)} className="cg-btn flex-1">Equipar agora</button>}
              <button onClick={() => setBought(null)} className="cg-btn g flex-1">Continuar na loja</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
