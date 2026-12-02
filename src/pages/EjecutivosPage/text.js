// Utilidades de texto de Ejecutivos, sin dependencias de navegador (las usan la página, la coreografía y los tests).

/** Divide un texto en tramos y marca los que coinciden con alguna de las frases. Unir los tramos devuelve el texto intacto. */
export function splitPhrases(text = '', phrases = []) {
  const found = phrases.filter(Boolean).map(phrase => [text.indexOf(phrase), phrase]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0]);
  const parts = [];
  let cursor = 0;
  for (const [at, phrase] of found) {
    if (at < cursor) continue;
    if (at > cursor) parts.push({ text: text.slice(cursor, at), mark: false });
    parts.push({ text: phrase, mark: true });
    cursor = at + phrase.length;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), mark: false });
  return parts;
}

/** Separa una cifra en prefijo, número y sufijo («15 años» → «», «15», « años»). Sin número: todo es prefijo. */
export function splitStat(value = '') {
  const text = String(value).trim();
  const match = /^(\D*)(\d(?:[\d.,]*\d)?)(.*)$/.exec(text);
  return match ? { prefix: match[1], figure: match[2], suffix: match[3] } : { prefix: text, figure: '', suffix: '' };
}

/** Cifra animable («15 años», «500+», «2.000+»): objetivo numérico y formateador con el mismo separador. Null si no hay número. */
export function parseCount(value = '') {
  const match = /^(\D*)(\d{1,3}(?:([.,])\d{3})+|\d+)(.*)$/.exec(String(value).trim());
  if (!match) return null;
  const [, prefix, digits, separator = '', suffix] = match;
  const target = Number(digits.replace(/[.,]/g, ''));
  const format = number => prefix + String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, separator) + suffix;
  return { target, format };
}
