// Mostra **negrito** como <b>, sem usar dangerouslySetInnerHTML (o texto pode vir da IA)
export default function Rich({ text = '' }) {
  return String(text).split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
}
