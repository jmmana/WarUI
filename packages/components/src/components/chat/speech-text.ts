/** Text that is safe and short enough to be read aloud: markers, code and URLs are simplified. */
export function simplifyForSpeech(
  text: string,
  max = 300,
  continues = 'Response continues',
): string {
  let out = text
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\[\d{1,3}\]/g, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm, '')
    .replace(/[*_~|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (out.length > max) out = `${out.slice(0, max).trimEnd()}... ${continues}`;
  return out;
}


/** Index just after the last complete sentence in `text`, or 0. */
export function lastSentenceEnd(text: string): number {
  let end = 0;
  for (const m of text.matchAll(/[.!?\u3002\uff01\uff1f]+(?=\s|$)/g))
    end = m.index + m[0].length;
  return end;
}
