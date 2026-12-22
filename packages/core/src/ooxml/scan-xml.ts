/** A minimal XML scanner for the parts of an Office package: no DTDs, no entity expansion. */

export interface XmlOpen {
  readonly kind: 'open';
  readonly name: string;
  readonly attributes: Readonly<Record<string, string>>;
  readonly selfClosing: boolean;
}
export type XmlToken =
  | XmlOpen
  | { readonly kind: 'close'; readonly name: string }
  | { readonly kind: 'text'; readonly text: string };

const entities: Readonly<Record<string, string>> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
};

function decodeText(text: string): string {
  if (!text.includes('&')) return text;
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/giu,
    (match, body: string) => {
      if (body.startsWith('#')) {
        const code =
          body[1] === 'x' || body[1] === 'X'
            ? Number.parseInt(body.slice(2), 16)
            : Number.parseInt(body.slice(1), 10);
        return code >= 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : match;
      }
      return entities[body] ?? match;
    },
  );
}

const localName = (name: string) => name.slice(name.indexOf(':') + 1);
const attributePattern = /([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gu;

/** Reads the name and the attributes of an opening tag. */
function parseTag(body: string): XmlOpen {
  const selfClosing = body.endsWith('/');
  const inner = selfClosing ? body.slice(0, -1) : body;
  const space = inner.search(/\s/u);
  const name = localName(space < 0 ? inner : inner.slice(0, space));
  const attributes: Record<string, string> = Object.create(null) as Record<
    string,
    string
  >;
  const rest = space < 0 ? '' : inner.slice(space);
  for (const match of rest.matchAll(attributePattern)) {
    const key = match[1] ?? '';
    const value = decodeText(match[2] ?? match[3] ?? '');
    attributes[key] = value;
    const local = localName(key);
    if (!(local in attributes)) attributes[local] = value;
  }
  return { kind: 'open', name, attributes, selfClosing };
}

/** Comments, CDATA sections and declarations, with what ends each one. */
const SPECIAL = [
  { start: '<!--', end: '-->', name: 'XML comment' },
  { start: '<![CDATA[', end: ']]>', name: 'CDATA section' },
  { start: '<?', end: '>', name: 'XML declaration' },
  { start: '<!', end: '>', name: 'XML declaration' },
] as const;

/** Where the `>` of the tag opened at `open` is, outside quoted values. */
function getTagEnd(xml: string, open: number): number {
  let quote = '';
  for (let close = open + 1; close < xml.length; close++) {
    const character = xml[close];
    if (quote) {
      if (character === quote) quote = '';
    } else if (character === '"' || character === "'") quote = character;
    else if (character === '>') return close;
  }
  return -1;
}

/** Tokenizes XML. Declarations, comments and DOCTYPEs are skipped, never expanded. */
export function* scanXml(
  xml: string,
  createError: (message: string) => Error = (message) =>
    new SyntaxError(message),
): Generator<XmlToken> {
  let position = 0;
  while (position < xml.length) {
    const open = xml.indexOf('<', position);
    const before = xml.slice(position, open < 0 ? xml.length : open);
    if (before) yield { kind: 'text', text: decodeText(before) };
    if (open < 0) return;
    const special = SPECIAL.find((s) => xml.startsWith(s.start, open));
    if (special) {
      const from = open + (special.end.length > 1 ? special.start.length : 0);
      const close = xml.indexOf(special.end, from);
      if (close < 0) throw createError(`Unterminated ${special.name}.`);
      if (special.start === '<![CDATA[')
        yield { kind: 'text', text: xml.slice(from, close) };
      position = close + special.end.length;
      continue;
    }
    const close = getTagEnd(xml, open);
    if (close < 0) throw createError('Unterminated XML tag.');
    const body = xml.slice(open + 1, close);
    position = close + 1;
    yield body.startsWith('/')
      ? { kind: 'close', name: localName(body.slice(1).trim()) }
      : parseTag(body);
  }
}

/** Resolves a relationship target against the part that names it. */
export function joinPartPath(base: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1);
  const parts = base.split('/').slice(0, -1);
  for (const part of target.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.' && part !== '') parts.push(part);
  }
  return parts.join('/');
}
