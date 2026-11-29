// Cartão de seção do protótipo: cabeçalho em faixa + corpo
export default function Section({ title, sub, right, tinted = false, flush = false, children, className = '' }) {
  return (
    <section className={`cg-sx ${className}`}>
      <div className="cg-sh">
        <div>
          <h2>{title}</h2>
          {sub && <p className="hs">{sub}</p>}
        </div>
        {right}
      </div>
      <div className={`cg-sbd ${tinted ? 't' : ''} ${flush ? 'z' : ''}`}>{children}</div>
    </section>
  );
}

// Faixa roxa clarinha no topo das páginas internas
export function PageBanner({ title, sub, right }) {
  return (
    <div className="cg-pgh">
      <div>
        <h1 className="text-[26px] font-extrabold leading-tight">{title}</h1>
        {sub && <p className="mt-1 text-[13px] text-ink-soft">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
