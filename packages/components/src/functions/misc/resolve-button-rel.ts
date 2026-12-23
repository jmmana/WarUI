/** Merges user `rel` tokens with the safety tokens of external links. */
export function resolveButtonRel(
  rel: string | undefined,
  target: string | undefined,
  href: string | undefined,
  external: 'auto' | 'true' | 'false' | undefined,
  baseUrl: string,
): string | undefined {
  const tokens = new Set(rel?.split(/\s+/u).filter(Boolean));
  if (target === '_blank') tokens.add('noopener');
  if (href && external && external !== 'false') {
    let crossOrigin = external === 'true';
    try {
      const url = new URL(href, baseUrl);
      crossOrigin ||=
        /^https?:$/u.test(url.protocol) &&
        url.origin !== new URL(baseUrl).origin;
    } catch {
      // An unparsable URL is left with the caller's tokens.
    }
    if (crossOrigin) tokens.add('noreferrer');
  }
  return tokens.size ? [...tokens].join(' ') : undefined;
}
