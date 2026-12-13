export interface WarGridLinkifyOptions {
  readonly domains?: readonly string[];
  readonly email?: boolean;
  readonly allowedSchemes?: readonly string[];
}
export interface WarGridLinkifySegment {
  readonly text: string;
  readonly href?: string;
}

/** Splits text into plain and link segments, linkifying only allowed urls and e-mail addresses. */
export function linkifyGridText(
  text: string,
  options: WarGridLinkifyOptions = {},
): WarGridLinkifySegment[] {
  const schemes = options.allowedSchemes ?? ['http', 'https'];
  const re = /(https?:\/\/[^\s<>"]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;
  const out: WarGridLinkifySegment[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const hit = m[0].replace(/[.,;:!?)]+$/, '');
    const isMail = !hit.includes('://');
    let href: string | undefined;
    if (isMail) href = options.email ? `mailto:${hit}` : undefined;
    else {
      const u = new URL(hit);
      if (
        schemes.includes(u.protocol.replace(':', '')) &&
        (!options.domains || options.domains.includes(u.hostname))
      )
        href = hit;
    }
    if (!href) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: hit, href });
    last = m.index + hit.length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
