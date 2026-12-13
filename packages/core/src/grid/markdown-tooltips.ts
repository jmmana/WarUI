/** Renders tooltip Markdown into safe plain segments (bold, code) and strips everything else. */
export function renderGridTooltipMarkdown(
  md: string,
): { type: 'text' | 'bold' | 'code'; text: string }[] {
  const out: { type: 'text' | 'bold' | 'code'; text: string }[] = [];
  let last = 0;
  for (const m of md.matchAll(/\*\*([^*]+)\*\*|`([^`]+)`/g)) {
    if (m.index > last)
      out.push({ type: 'text', text: md.slice(last, m.index) });
    out.push(
      m[1] ? { type: 'bold', text: m[1] } : { type: 'code', text: m[2] ?? '' },
    );
    last = m.index + m[0].length;
  }
  if (last < md.length) out.push({ type: 'text', text: md.slice(last) });
  return out.map((s) => ({ ...s, text: s.text.replace(/<[^>]*>/g, '') }));
}
