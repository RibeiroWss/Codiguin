import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, Lock, Play } from 'lucide-react';
import { api } from '../api.js';
import { DIFFICULTY, THEMES } from '../components/CourseCard.jsx';
import Section from '../components/Section.jsx';
import { Avatar } from '../components/Avatars.jsx';

const Stars = ({ n }) => (
  <div className="cg-sts" aria-label={`${n} de 3 estrelas`}>
    {[1, 2, 3].map((i) => <span key={i} style={{ color: i <= n ? '#F59E0B' : '#CBD2E6', fontSize: 15, lineHeight: 1 }}>★</span>)}
  </div>
);

// Uma fase da trilha: o botão fica no meio, o texto alterna de lado (efeito de cobrinha)
function Node({ lesson, index, last, courseId, avatar, chest }) {
  const left = index % 2 === 1; // fases pares ficam com o texto à direita
  const { state } = lesson;
  const isCurrent = state === 'current';
  const cls = chest ? 'g' : state === 'done' ? 'd' : isCurrent ? 'c' : '';
  const play = state === 'done' || isCurrent;

  const dot = chest
    ? <span className="cg-nd g" aria-hidden="true">🏆</span>
    : play
      ? (
        <a href={`#/curso/${courseId}/licao/${lesson.position}`} className={`cg-nd ${cls}`} aria-label={`${lesson.title}${isCurrent ? ' (você está aqui)' : ''}`}>
          {state === 'done' ? <Check size={34} strokeWidth={3} /> : lesson.position}
        </a>
      )
      : <span className="cg-nd" aria-label={`${lesson.title} (bloqueada)`}>{lesson.position}</span>;

  const label = (
    <div className={`cg-lb ${left ? 'l' : 'r'}`} style={{ opacity: state === 'locked' && !chest ? 0.85 : 1 }}>
      <b>{chest ? lesson.title : `${lesson.position}. ${lesson.title}`}</b>
      <span>{chest ? lesson.sub : state === 'done' ? 'Concluída' : isCurrent ? 'Sua próxima fase' : 'Bloqueada'}</span>
    </div>
  );
  const bubble = isCurrent && (
    <div className="cg-bub" style={{ justifySelf: left ? 'start' : 'end' }}>
      <i><Avatar id={avatar} className="h-8 w-8" /></i> Você está aqui!
    </div>
  );

  return (
    <div className="cg-tr">
      {left ? label : bubble || <span />}
      <div className={`cg-nc ${state === 'done' ? 'd' : ''} ${last ? 'z' : ''}`}>
        {dot}
        {!chest && <Stars n={lesson.stars} />}
      </div>
      {left ? bubble || <span /> : label}
    </div>
  );
}

function Locked({ data, catalog }) {
  const { course } = data;
  const needs = (data.lockedRequirements ?? '').replace(/^Falta /, '').split(' e ');
  const kind = /médio/.test(data.lockedRequirements) ? 'medio' : /fácil/.test(data.lockedRequirements) ? 'facil' : null;
  const list = (catalog ?? []).filter((c) => kind && c.difficulty === kind && !c.locked);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        <Section title="Para destravar este curso" sub="Dois passinhos e ele é seu">
          {needs.map((n, i) => (
            <div key={n} className="cg-qs"><span>{i + 1}</span><b className="font-semibold capitalize">{n}</b></div>
          ))}
        </Section>
        {list.length > 0 && (
          <Section title={`Cursos ${DIFFICULTY[kind].toLowerCase()}s para fazer`} sub="Comece por qualquer um deles" tinted>
            <div className="space-y-2">
              {list.map((c) => (
                <a key={c.id} href={`#/curso/${c.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold hover:border-brand-200">
                  <span className="text-xl">{c.emoji}</span> {c.title}
                  <span className="ml-auto text-[11px] font-medium text-ink-soft">{c.lessonsDone}/{c.totalLessons}</span>
                </a>
              ))}
            </div>
          </Section>
        )}
        <Section title="O que tem lá dentro" sub={`${course.totalLessons} lições esperando por você`}>
          {data.lessons.map((l) => (
            <div key={l.position} className="cg-qs"><span><Lock size={12} /></span>{l.position}. {l.title}</div>
          ))}
        </Section>
      </div>
      <Section title="Dica do Codiguin" className="">
        <div className="flex gap-3">
          <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-brand-100"><Avatar id="codiguin" className="h-9 w-9" /></span>
          <p className="text-[13px] leading-relaxed text-ink-soft">Cada lição que você termina vale XP. Com XP você sobe de nível e libera cursos novos. Bora começar pelos mais fáceis!</p>
        </div>
        <a href="#/cursos" className="cg-btn mt-5 w-full">Ver meus cursos <ArrowRight size={14} /></a>
      </Section>
    </div>
  );
}

export default function Curso({ params, version, me }) {
  const [data, setData] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    api.course(params.id).then(setData).catch((e) => setError(e.message));
  }, [params.id, version]);
  useEffect(() => { api.catalog().then((d) => setCatalog(d.courses)).catch(() => {}); }, [params.id]);

  if (error) return <div><a href="#/cursos" className="text-sm font-semibold text-brand-600">‹ Meus Cursos</a><p className="mt-4 text-red-600">{error}</p></div>;
  if (!data) return <p className="text-ink-soft">Carregando…</p>;

  const { course, placar } = data;
  const t = THEMES[course.theme];
  const pct = course.progress;
  const next = data.nextPosition;
  const playLabel = course.completed ? 'Jogar de novo' : course.lessonsDone === 0 ? 'Jogar a lição 1' : `Jogar a lição ${next}`;
  const reward = data.reward?.name ? `Baú: troféu ${data.reward.name}` : 'Baú de XP';

  return (
    <div className="space-y-5">
      <a href="#/cursos" className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-600"><ChevronLeft size={15} /> Meus Cursos</a>

      <div className="cg-pgh">
        <div className="flex items-center gap-5">
          <span className="grid h-[72px] w-[72px] flex-none place-items-center rounded-[20px] bg-white text-[38px] shadow-sm">{course.locked ? '🔒' : course.emoji}</span>
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="cg-chip">{course.topic} · {DIFFICULTY[course.difficulty]}</span>
              <span className="cg-chip o">{course.minutes} min por lição</span>
            </div>
            <h1 className="mt-2 text-[26px] font-extrabold leading-tight">{course.title}</h1>
            <p className="mt-1 text-[13px] text-ink-soft">{course.description || course.summary}</p>
          </div>
        </div>
        <div className="w-full max-w-[260px]">
          {!course.locked && (
            <>
              <div className="flex justify-between text-[11px] text-ink-soft"><span>{course.lessonsDone} de {course.totalLessons} lições</span><b className={t.text}>{pct}%</b></div>
              <div className="mt-1.5 h-2 rounded-full bg-white"><div className={`h-full rounded-full ${t.bar}`} style={{ width: `${pct}%` }} /></div>
              <a href={`#/curso/${course.id}/licao/${course.completed ? 1 : next}`} className="cg-btn mt-4 w-full"><span className="flex items-center gap-2"><Play size={14} /> {playLabel}</span><ArrowRight size={14} /></a>
            </>
          )}
          {course.locked && <span className="cg-chip">{course.lockReason}</span>}
        </div>
      </div>

      {course.locked ? <Locked data={data} catalog={catalog} /> : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Section title="A trilha do curso" sub="Vença uma fase de cada vez e ganhe estrelas" flush>
            <div className="relative px-6 py-8" style={{ background: 'linear-gradient(180deg,#E6EEFF 0%,#F1E9FF 50%,#E2F5E9 100%)' }}>
              <svg aria-hidden="true" viewBox="0 0 700 1400" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9D8FF"/><stop offset="1" stopColor="#EAF5FF"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9EDD0"/><stop offset="1" stopColor="#A4DBB2"/></linearGradient></defs><rect width="700" height="1400" fill="url(#gr)"/><rect width="700" height="640" fill="url(#sk)"/><circle cx="590" cy="100" r="74" fill="#FFE98F" opacity=".35"/><circle cx="590" cy="100" r="42" fill="#FFD84D"/><g fill="#fff" opacity=".92" transform="translate(110 90) scale(1.1)"><ellipse cx="0" cy="0" rx="46" ry="15"/><ellipse cx="26" cy="-10" rx="28" ry="18"/><ellipse cx="-24" cy="-6" rx="24" ry="14"/></g><g fill="#fff" opacity=".92" transform="translate(380 170) scale(0.8)"><ellipse cx="0" cy="0" rx="46" ry="15"/><ellipse cx="26" cy="-10" rx="28" ry="18"/><ellipse cx="-24" cy="-6" rx="24" ry="14"/></g><g fill="#fff" opacity=".92" transform="translate(560 250) scale(0.7)"><ellipse cx="0" cy="0" rx="46" ry="15"/><ellipse cx="26" cy="-10" rx="28" ry="18"/><ellipse cx="-24" cy="-6" rx="24" ry="14"/></g><path d="M0 480 L90 330 L170 440 L260 290 L360 450 L450 340 L560 450 L640 360 L700 420 L700 600 L0 600Z" fill="#B9C6F2"/><path d="M260 290 L232 332 L250 324 L262 344 L276 324 L291 336Z" fill="#fff"/><path d="M90 330 L68 364 L84 358 L92 372 L104 358 L114 366Z" fill="#fff"/><path d="M450 340 L426 376 L442 370 L452 384 L464 370 L476 378Z" fill="#fff"/><path d="M0 560 L110 420 L210 530 L330 410 L450 540 L580 430 L700 530 L700 620 L0 620Z" fill="#97ADE4"/><path d="M330 410 L304 450 L320 443 L330 460 L342 443 L358 452Z" fill="#fff"/><path d="M580 430 L558 464 L572 458 L582 472 L594 458 L606 466Z" fill="#fff"/><path d="M0 600 Q175 548 350 596 T700 584 L700 700 L0 700Z" fill="#B5E5C1"/><polygon points="298.7,601.5 293.9,605.8 289.1,610.0 284.4,614.2 279.7,618.3 275.0,622.4 270.4,626.5 265.9,630.5 261.4,634.5 257.0,638.5 252.6,642.4 248.3,646.3 244.0,650.1 239.9,653.9 235.8,657.7 231.8,661.4 227.9,665.2 224.1,668.8 220.4,672.5 216.7,676.1 213.2,679.7 209.8,683.3 206.5,686.9 203.3,690.4 200.3,693.9 197.3,697.4 194.5,700.8 191.9,704.3 189.3,707.7 186.9,711.1 184.7,714.5 182.6,717.9 180.6,721.3 178.8,724.6 177.2,728.0 175.8,731.4 174.5,734.7 173.4,738.1 172.5,741.5 171.8,744.8 171.3,748.2 171.0,751.6 171.0,754.9 171.1,758.3 171.5,761.7 172.2,765.0 173.1,768.3 174.2,771.6 175.6,774.9 177.2,778.1 179.1,781.3 181.2,784.5 183.6,787.6 186.2,790.7 189.1,793.7 192.2,796.8 195.6,799.8 199.2,802.7 203.1,805.6 207.3,808.6 211.7,811.4 216.4,814.3 221.2,817.1 226.3,819.8 231.5,822.4 236.9,824.9 242.4,827.4 248.1,829.9 253.9,832.3 259.8,834.6 265.8,836.9 272.0,839.2 278.2,841.4 284.5,843.6 290.9,845.8 297.3,847.9 303.7,850.1 310.2,852.2 316.8,854.3 323.3,856.3 329.9,858.4 336.4,860.5 342.9,862.6 349.4,864.6 355.9,866.7 362.3,868.8 368.7,870.9 375.0,873.0 381.1,875.1 387.2,877.3 393.2,879.5 399.1,881.7 404.9,883.9 410.5,886.2 415.9,888.5 421.2,890.8 426.3,893.2 431.3,895.6 436.0,898.1 440.5,900.5 444.8,903.1 448.8,905.6 452.6,908.2 456.1,910.9 459.4,913.5 462.4,916.2 465.1,918.9 467.5,921.6 469.6,924.3 471.4,927.0 472.9,929.7 474.1,932.4 475.1,935.1 475.8,937.8 476.3,940.7 476.5,943.6 476.4,946.6 476.1,949.8 475.4,953.2 474.4,956.8 473.1,960.6 471.4,964.5 469.5,968.2 467.3,971.8 464.9,975.4 462.2,978.9 459.2,982.3 456.1,985.7 452.7,988.9 449.1,992.1 445.3,995.3 441.3,998.4 437.1,1001.4 432.8,1004.3 428.3,1007.2 423.7,1010.0 419.0,1012.8 414.1,1015.5 409.2,1018.2 404.1,1020.8 399.0,1023.4 393.9,1025.9 388.7,1028.4 383.5,1030.9 378.3,1033.3 373.1,1035.7 368.0,1038.1 362.8,1040.5 357.7,1042.9 352.7,1045.3 347.7,1047.7 342.8,1050.1 338.0,1052.6 333.4,1055.1 328.8,1057.6 324.3,1060.2 320.0,1062.8 315.8,1065.6 311.8,1068.4 308.0,1071.4 304.3,1074.5 300.8,1077.8 297.6,1081.3 294.5,1085.0 291.8,1089.1 289.4,1093.4 287.5,1098.0 286.0,1103.0 285.1,1108.1 284.9,1113.4 285.3,1118.7 286.2,1124.1 287.8,1129.3 289.9,1134.4 292.5,1139.5 295.6,1144.4 299.2,1149.3 303.2,1154.2 307.6,1159.1 312.6,1164.0 317.9,1169.0 323.4,1173.8 328.9,1178.4 334.5,1182.8 340.0,1187.1 345.5,1191.2 351.1,1195.2 356.6,1199.1 362.1,1202.8 367.6,1206.4 373.1,1209.9 378.5,1213.3 383.9,1216.6 389.3,1219.8 394.6,1222.9 399.8,1225.9 405.0,1228.9 410.1,1231.8 415.1,1234.7 420.1,1237.5 424.9,1240.3 429.7,1243.0 434.3,1245.7 438.8,1248.4 443.2,1251.1 447.5,1253.8 451.7,1256.4 455.7,1259.1 459.6,1261.8 463.3,1264.5 466.9,1267.1 470.4,1269.9 473.6,1272.6 476.8,1275.4 479.7,1278.1 482.5,1281.0 485.1,1283.8 487.6,1286.7 489.9,1289.7 492.1,1292.7 494.1,1295.8 495.9,1298.9 497.6,1302.2 499.2,1305.5 500.6,1309.0 501.9,1312.7 503.0,1316.5 504.0,1320.4 504.9,1324.6 505.6,1329.0 506.1,1333.6 506.4,1338.4 506.6,1343.6 506.6,1348.9 506.3,1354.6 505.9,1360.5 505.2,1366.7 504.3,1373.3 503.1,1380.1 501.7,1387.2 500.0,1395.0 550.0,1405.0 551.5,1396.5 552.8,1388.0 553.9,1379.8 554.7,1371.8 555.2,1364.0 555.4,1356.4 555.4,1349.0 555.2,1341.8 554.7,1334.8 553.9,1328.0 552.9,1321.4 551.6,1315.0 550.1,1308.8 548.3,1302.7 546.2,1296.9 543.9,1291.2 541.4,1285.7 538.7,1280.5 535.7,1275.4 532.6,1270.5 529.3,1265.9 525.8,1261.4 522.1,1257.1 518.3,1253.0 514.4,1249.0 510.3,1245.3 506.1,1241.6 501.9,1238.2 497.5,1234.8 493.1,1231.6 488.5,1228.5 483.9,1225.5 479.3,1222.5 474.5,1219.7 469.8,1216.9 464.9,1214.1 460.0,1211.4 455.1,1208.7 450.1,1206.1 445.1,1203.4 440.0,1200.8 435.0,1198.2 429.8,1195.5 424.7,1192.9 419.5,1190.2 414.4,1187.4 409.2,1184.7 404.0,1181.8 398.8,1178.9 393.6,1176.0 388.3,1173.0 383.1,1169.8 377.9,1166.6 372.8,1163.3 367.6,1159.9 362.4,1156.4 357.3,1152.7 352.2,1148.9 347.1,1145.0 342.1,1141.0 337.5,1137.1 333.5,1133.5 330.2,1130.0 327.3,1126.9 325.0,1123.9 323.2,1121.3 321.9,1119.0 320.9,1116.9 320.3,1115.2 319.9,1113.8 319.8,1112.6 319.7,1111.5 319.9,1110.4 320.1,1109.3 320.6,1108.0 321.3,1106.6 322.3,1105.0 323.6,1103.2 325.2,1101.3 327.2,1099.2 329.5,1097.1 332.1,1094.9 335.0,1092.7 338.2,1090.4 341.7,1088.1 345.4,1085.7 349.3,1083.3 353.5,1080.9 357.8,1078.5 362.3,1076.0 366.9,1073.6 371.7,1071.1 376.6,1068.5 381.6,1066.0 386.7,1063.4 391.8,1060.7 397.0,1058.0 402.3,1055.3 407.5,1052.5 412.8,1049.6 418.1,1046.7 423.3,1043.7 428.5,1040.6 433.7,1037.4 438.8,1034.2 443.8,1030.8 448.8,1027.4 453.6,1023.8 458.3,1020.1 462.8,1016.3 467.3,1012.4 471.5,1008.3 475.5,1004.0 479.4,999.6 483.0,995.1 486.4,990.3 489.5,985.4 492.3,980.2 494.8,974.9 496.9,969.4 498.6,963.8 499.9,958.3 500.7,952.9 501.1,947.6 501.0,942.3 500.4,937.2 499.4,932.2 497.9,927.4 496.0,922.7 493.8,918.3 491.2,914.1 488.2,910.1 485.0,906.3 481.5,902.6 477.8,899.2 473.8,895.9 469.6,892.7 465.3,889.7 460.7,886.8 455.9,884.0 450.9,881.4 445.8,878.8 440.5,876.3 435.1,873.9 429.5,871.5 423.8,869.3 417.9,867.1 412.0,864.9 405.9,862.8 399.8,860.8 393.5,858.8 387.2,856.8 380.8,854.8 374.3,852.9 367.8,851.0 361.2,849.2 354.6,847.3 348.0,845.5 341.4,843.6 334.8,841.8 328.2,840.0 321.6,838.2 315.0,836.3 308.5,834.5 302.0,832.6 295.6,830.7 289.3,828.8 283.0,826.9 276.9,824.9 270.8,822.9 264.9,820.9 259.1,818.8 253.4,816.7 247.8,814.6 242.5,812.4 237.2,810.1 232.2,807.8 227.4,805.5 222.7,803.0 218.3,800.6 214.1,798.0 210.2,795.5 206.6,793.0 203.2,790.4 200.1,787.9 197.3,785.3 194.7,782.8 192.4,780.3 190.3,777.7 188.5,775.2 186.9,772.6 185.5,770.1 184.3,767.6 183.3,765.0 182.6,762.5 182.0,759.9 181.6,757.3 181.3,754.6 181.3,751.9 181.4,749.2 181.7,746.4 182.2,743.6 182.9,740.7 183.7,737.8 184.7,734.8 185.9,731.8 187.3,728.7 188.8,725.6 190.5,722.5 192.3,719.2 194.3,716.0 196.5,712.7 198.8,709.3 201.2,706.0 203.8,702.5 206.5,699.1 209.4,695.6 212.4,692.0 215.5,688.5 218.7,684.9 222.0,681.2 225.5,677.5 229.0,673.8 232.7,670.0 236.4,666.2 240.3,662.4 244.2,658.5 248.2,654.6 252.3,650.6 256.5,646.6 260.7,642.6 265.0,638.5 269.4,634.4 273.8,630.2 278.3,626.0 282.8,621.8 287.4,617.5 292.0,613.2 296.7,608.9 301.3,604.5" fill="#6FB9EA"/><polygon points="299.2,602.1 294.4,606.4 289.6,610.6 284.9,614.8 280.3,619.0 275.6,623.1 271.0,627.2 266.5,631.2 262.0,635.2 257.6,639.2 253.3,643.1 249.0,647.0 244.7,650.9 240.6,654.7 236.5,658.5 232.6,662.2 228.7,666.0 224.9,669.7 221.2,673.3 217.6,677.0 214.1,680.6 210.7,684.1 207.5,687.7 204.3,691.2 201.3,694.7 198.4,698.2 195.6,701.6 193.0,705.1 190.5,708.5 188.1,711.9 185.9,715.3 183.8,718.6 181.9,722.0 180.2,725.3 178.6,728.6 177.2,731.9 175.9,735.2 174.9,738.5 174.0,741.8 173.3,745.1 172.9,748.4 172.6,751.6 172.6,754.9 172.7,758.2 173.1,761.4 173.8,764.6 174.6,767.8 175.7,771.0 177.1,774.2 178.7,777.3 180.5,780.4 182.6,783.5 184.9,786.5 187.5,789.5 190.3,792.5 193.4,795.4 196.7,798.4 200.3,801.3 204.2,804.1 208.3,807.0 212.7,809.8 217.3,812.6 222.1,815.4 227.2,818.0 232.4,820.6 237.7,823.1 243.2,825.6 248.9,828.0 254.6,830.3 260.6,832.6 266.6,834.9 272.7,837.1 278.9,839.3 285.2,841.5 291.5,843.6 298.0,845.7 304.4,847.8 310.9,849.9 317.5,852.0 324.0,854.0 330.6,856.0 337.1,858.1 343.7,860.1 350.2,862.2 356.7,864.2 363.1,866.3 369.5,868.4 375.8,870.5 382.0,872.6 388.1,874.7 394.2,876.9 400.1,879.0 405.9,881.3 411.5,883.5 417.0,885.8 422.4,888.1 427.6,890.5 432.6,892.9 437.4,895.4 441.9,897.9 446.3,900.4 450.5,903.0 454.4,905.7 458.0,908.3 461.4,911.1 464.5,913.8 467.3,916.6 469.9,919.5 472.1,922.3 474.1,925.2 475.8,928.1 477.1,931.0 478.2,934.0 479.1,937.1 479.6,940.2 479.9,943.4 479.8,946.8 479.5,950.3 478.8,953.9 477.8,957.8 476.3,961.8 474.6,965.9 472.6,969.8 470.3,973.7 467.8,977.4 465.0,981.1 462.0,984.7 458.7,988.2 455.3,991.6 451.6,994.9 447.7,998.1 443.6,1001.3 439.4,1004.4 435.0,1007.5 430.4,1010.4 425.7,1013.3 420.9,1016.1 416.1,1018.9 411.1,1021.6 406.0,1024.3 400.9,1026.9 395.7,1029.5 390.6,1032.0 385.4,1034.5 380.2,1037.0 375.0,1039.4 369.8,1041.9 364.7,1044.3 359.6,1046.7 354.6,1049.1 349.7,1051.5 344.8,1053.9 340.1,1056.4 335.5,1058.8 331.0,1061.4 326.7,1063.9 322.5,1066.5 318.4,1069.2 314.5,1071.9 310.9,1074.8 307.4,1077.8 304.1,1080.9 301.0,1084.2 298.2,1087.7 295.7,1091.4 293.6,1095.3 291.8,1099.5 290.5,1104.0 289.8,1108.6 289.5,1113.3 289.9,1118.1 290.8,1122.9 292.2,1127.6 294.2,1132.4 296.6,1137.0 299.5,1141.7 302.9,1146.3 306.8,1151.0 311.1,1155.7 315.9,1160.5 321.1,1165.3 326.6,1170.0 332.0,1174.5 337.5,1178.8 343.0,1183.0 348.5,1187.1 354.0,1191.0 359.4,1194.8 364.9,1198.4 370.4,1202.0 375.8,1205.4 381.2,1208.7 386.6,1212.0 391.9,1215.1 397.2,1218.2 402.4,1221.2 407.6,1224.1 412.7,1227.0 417.7,1229.9 422.7,1232.6 427.6,1235.4 432.3,1238.1 437.0,1240.8 441.6,1243.5 446.1,1246.2 450.5,1248.9 454.7,1251.6 458.8,1254.3 462.8,1257.0 466.7,1259.7 470.4,1262.5 473.9,1265.3 477.4,1268.1 480.6,1270.9 483.7,1273.8 486.7,1276.8 489.5,1279.8 492.1,1282.8 494.6,1286.0 496.9,1289.2 499.1,1292.5 501.1,1295.8 503.0,1299.3 504.7,1302.9 506.3,1306.7 507.7,1310.6 509.0,1314.7 510.1,1318.9 511.0,1323.3 511.8,1328.0 512.3,1332.9 512.7,1338.0 512.9,1343.3 512.9,1348.9 512.7,1354.8 512.3,1361.0 511.6,1367.4 510.7,1374.1 509.6,1381.1 508.2,1388.5 506.5,1396.3 543.5,1403.7 545.0,1395.3 546.3,1387.0 547.4,1378.9 548.2,1371.1 548.7,1363.5 549.0,1356.1 549.1,1349.0 548.8,1342.0 548.4,1335.3 547.7,1328.8 546.7,1322.4 545.5,1316.3 544.0,1310.3 542.3,1304.5 540.4,1298.9 538.3,1293.5 535.9,1288.3 533.3,1283.3 530.5,1278.5 527.6,1273.8 524.4,1269.4 521.1,1265.1 517.6,1261.0 514.0,1257.0 510.2,1253.2 506.3,1249.6 502.3,1246.1 498.2,1242.7 493.9,1239.4 489.6,1236.3 485.2,1233.2 480.7,1230.2 476.2,1227.3 471.5,1224.5 466.8,1221.7 462.1,1219.0 457.2,1216.3 452.4,1213.6 447.4,1210.9 442.4,1208.3 437.4,1205.7 432.3,1203.0 427.2,1200.3 422.1,1197.6 416.9,1194.9 411.8,1192.1 406.6,1189.3 401.3,1186.4 396.1,1183.5 390.9,1180.5 385.6,1177.4 380.4,1174.2 375.1,1170.9 369.9,1167.5 364.7,1164.1 359.4,1160.5 354.3,1156.7 349.1,1152.9 343.9,1148.9 338.9,1144.7 334.2,1140.7 330.1,1136.9 326.6,1133.3 323.6,1129.8 321.1,1126.7 319.1,1123.7 317.6,1121.0 316.5,1118.6 315.8,1116.4 315.3,1114.5 315.1,1112.7 315.1,1111.0 315.3,1109.4 315.8,1107.8 316.4,1106.1 317.3,1104.2 318.6,1102.3 320.1,1100.3 321.9,1098.1 324.1,1095.9 326.6,1093.7 329.4,1091.4 332.5,1089.0 335.8,1086.7 339.4,1084.3 343.2,1081.9 347.2,1079.5 351.4,1077.1 355.8,1074.7 360.3,1072.2 365.0,1069.8 369.8,1067.3 374.7,1064.8 379.8,1062.2 384.8,1059.6 390.0,1057.0 395.2,1054.3 400.4,1051.6 405.7,1048.9 410.9,1046.1 416.2,1043.2 421.4,1040.2 426.6,1037.2 431.7,1034.1 436.8,1030.9 441.7,1027.6 446.6,1024.3 451.3,1020.8 456.0,1017.2 460.5,1013.5 464.8,1009.6 468.9,1005.7 472.9,1001.5 476.6,997.3 480.2,992.9 483.4,988.3 486.5,983.5 489.2,978.6 491.6,973.5 493.7,968.2 495.3,962.9 496.6,957.6 497.4,952.5 497.7,947.4 497.6,942.5 497.1,937.7 496.1,933.0 494.8,928.4 493.0,924.1 490.9,919.9 488.4,915.9 485.7,912.0 482.6,908.4 479.3,904.9 475.7,901.5 471.8,898.3 467.8,895.2 463.5,892.3 459.0,889.4 454.3,886.7 449.5,884.0 444.4,881.5 439.2,879.0 433.9,876.6 428.3,874.2 422.7,872.0 416.9,869.7 411.0,867.6 405.0,865.5 398.8,863.4 392.6,861.4 386.3,859.4 379.9,857.4 373.5,855.5 367.0,853.5 360.5,851.6 353.9,849.8 347.3,847.9 340.7,846.0 334.1,844.2 327.5,842.3 320.9,840.5 314.3,838.6 307.8,836.7 301.4,834.8 294.9,832.9 288.6,830.9 282.3,829.0 276.2,827.0 270.1,825.0 264.1,822.9 258.3,820.8 252.6,818.7 247.0,816.5 241.6,814.2 236.4,811.9 231.3,809.6 226.5,807.2 221.8,804.7 217.3,802.2 213.1,799.6 209.1,797.0 205.5,794.4 202.1,791.8 198.9,789.2 196.1,786.6 193.5,784.0 191.1,781.4 189.0,778.7 187.1,776.1 185.4,773.5 184.0,770.8 182.8,768.2 181.8,765.5 181.0,762.8 180.4,760.1 180.0,757.4 179.8,754.7 179.7,751.9 179.9,749.1 180.2,746.2 180.7,743.3 181.4,740.3 182.3,737.3 183.4,734.3 184.6,731.2 186.0,728.1 187.5,724.9 189.2,721.7 191.1,718.5 193.2,715.2 195.4,711.9 197.7,708.5 200.2,705.2 202.8,701.7 205.5,698.3 208.4,694.8 211.4,691.2 214.6,687.6 217.8,684.0 221.2,680.4 224.7,676.7 228.2,673.0 231.9,669.2 235.7,665.4 239.5,661.6 243.5,657.7 247.5,653.8 251.6,649.9 255.8,645.9 260.1,641.9 264.4,637.8 268.8,633.7 273.2,629.6 277.7,625.4 282.3,621.2 286.8,616.9 291.5,612.6 296.1,608.3 300.8,603.9" fill="#92D2F7"/><g transform="translate(55 660) scale(1)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(640 720) scale(1.1)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(88 700) scale(0.7)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(650 980) scale(1)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(60 1010) scale(1.1)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(100 1050) scale(0.7)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(630 1250) scale(1)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(70 1290) scale(1.2)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(30 1180) scale(0.8)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g><g transform="translate(660 860) scale(0.7)"><rect x="-4" y="0" width="8" height="18" rx="2" fill="#8B5E3C"/><circle cx="0" cy="-6" r="20" fill="#3FA66A"/><circle cx="-10" cy="2" r="13" fill="#4FB477"/><circle cx="11" cy="3" r="12" fill="#5CC184"/></g></svg>
              <div aria-hidden="true" className="cg-strip" />
              <div className="relative">
              {data.lessons.map((l, i) => (
                <Node key={l.position} lesson={l} index={i} last={false} courseId={course.id} avatar={me.avatar} />
              ))}
              <Node chest index={data.lessons.length} last courseId={course.id} avatar={me.avatar}
                    lesson={{ title: 'Baú do curso', sub: reward, state: course.completed ? 'done' : 'locked' }} />
              </div>
            </div>
          </Section>

          <div className="space-y-5">
            <Section title="Seu placar" sub={placar.title}>
              <div className="grid grid-cols-2 gap-3">
                <div className="cg-tile"><b>{placar.level}</b><span>Nível</span></div>
                <div className="cg-tile"><b>{placar.streak}</b><span>dias seguidos</span></div>
              </div>
              <div className="mt-4 flex justify-between text-[11px] text-ink-soft"><span>{placar.xpInLevel}/{placar.levelSize} XP</span><b className="text-brand-600">{placar.xp} XP no total</b></div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(placar.xpInLevel / placar.levelSize) * 100}%` }} /></div>
              <p className="mt-4 text-[13px] font-semibold"><span style={{ color: '#F59E0B' }}>★</span> {data.starsEarned} estrelas de {data.starsTotal}</p>
            </Section>

            <Section title="Recompensa do curso">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-amber-100 text-[24px]">🏆</span>
                <div>
                  <b className="text-sm">{data.reward?.name ?? 'Baú de XP'}</b>
                  <p className="mt-0.5 text-[12px] text-ink-soft">{course.completed ? 'Você já abriu este baú!' : `Faltam ${data.xpToChest} XP para o baú.`}</p>
                </div>
              </div>
            </Section>

            <Section title="Como funciona">
              <ul className="space-y-2.5 text-[13px] text-ink-soft">
                <li>Responda cada pergunta. O Codiguin IA explica na hora.</li>
                <li>Você tem 3 vidas e cada erro tira só meia vida.</li>
                <li>Quanto menos erros, mais estrelas (até 3 por fase).</li>
              </ul>
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}
