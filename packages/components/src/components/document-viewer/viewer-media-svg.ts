export interface DecodedText {
  text: string;
  encoding: string;
}

/** Decodes text, detecting UTF-8, UTF-16 and a Latin-1 fallback unless an encoding is forced. */
export function decodeTextBytes(
  bytes: Uint8Array,
  forced = 'auto',
): DecodedText {
  const make = (encoding: string, skip = 0): DecodedText => ({
    encoding,
    text: new TextDecoder(
      encoding === 'latin1' ? 'windows-1252' : encoding,
    ).decode(bytes.subarray(skip)),
  });
  if (forced !== 'auto' && forced) return make(forced.toLowerCase());
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf)
    return make('utf-8', 3);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return make('utf-16le', 2);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return make('utf-16be', 2);
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return make('utf-8');
  } catch {
    return make('latin1');
  }
}

/** Renders text lines with tab expansion and optional line numbers into a host. */
export function renderText(
  host: HTMLElement,
  text: string,
  options: {
    wrap?: boolean | undefined;
    lineNumbers?: boolean | undefined;
    tabSize?: number | undefined;
  },
): void {
  const doc = host.ownerDocument;
  const page = doc.createElement('div');
  page.className = 'page';
  page.dataset['page'] = '1';
  const pre = doc.createElement('pre');
  pre.className = 'page-text';
  pre.dataset['wrap'] = options.wrap === false ? 'off' : 'on';
  pre.dataset['tabSize'] = String(options.tabSize ?? 8);
  const lines = text.split(/\r?\n/);
  if (options.lineNumbers) {
    lines.forEach((line, index) => {
      const row = doc.createElement('span');
      row.className = 'text-line';
      const no = doc.createElement('span');
      no.className = 'line-no';
      no.textContent = `${index + 1} `;
      no.setAttribute('aria-hidden', 'true');
      row.append(no, doc.createTextNode(`${line}\n`));
      pre.append(row);
    });
  } else pre.textContent = text;
  page.append(pre);
  host.replaceChildren(page);
}

export const SAFE_URL = /^(https?:|mailto:|#|\/|\.\/|\.\.\/)/i;

export interface SvgReport {
  svg: string;
  blocked: string[];
}

/** Removes scripts, event handlers, foreign objects and (optionally) external references from SVG text. */
/** Removes unsafe attributes and external URLs from one SVG element. */
function sanitizeSvgAttributes(node: Element, allowExternal: boolean, blocked: string[]): void {
    for (const attr of [...node.attributes]) {
      const attrName = attr.name.toLowerCase();
      const value = attr.value.trim();
      if (attrName.startsWith('on')) {
        blocked.push(attr.name);
        node.removeAttribute(attr.name);
      } else if (['href', 'xlink:href', 'src'].includes(attrName)) {
        const external = /^(https?:)?\/\//i.test(value);
        if (
          /^javascript:/i.test(value) ||
          (!value.startsWith('#') &&
            !value.startsWith('data:image/') &&
            (!allowExternal || !SAFE_URL.test(value) || !external))
        ) {
          if (!value.startsWith('#')) {
            blocked.push(`${attr.name}=${value.slice(0, 30)}`);
            node.removeAttribute(attr.name);
          }
        }
      } else if (/url\(\s*['"]?(https?:)?\/\//i.test(value) && !allowExternal) {
        blocked.push(`${attr.name}:external-url`);
        node.removeAttribute(attr.name);
      }
    }
    if (
      node.localName === 'style' &&
      /@import|url\(\s*['"]?(https?:)?\/\//i.test(node.textContent ?? '') &&
      !allowExternal
    ) {
      blocked.push('style:external');
      node.textContent = '';
    }
}

/** Recursively strips forbidden SVG child elements and sanitizes attributes. */
function sanitizeSvgElement(node: Element, allowExternal: boolean, blocked: string[]): void {
    for (const child of [...node.children]) {
      const name = child.localName.toLowerCase();
      if (
        [
          'script',
          'foreignobject',
          'iframe',
          'embed',
          'object',
          'audio',
          'video',
        ].includes(name)
      ) {
        blocked.push(`<${name}>`);
        child.remove();
        continue;
      }
      sanitizeSvgElement(child, allowExternal, blocked);
    }
  sanitizeSvgAttributes(node, allowExternal, blocked);
}

/** Executes sanitizeSvg. */
export function sanitizeSvg(source: string, allowExternal: boolean): SvgReport {
  const blocked: string[] = [];
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  const root = parsed.documentElement;
  if (!root || root.localName !== 'svg' || parsed.querySelector('parsererror'))
    return { svg: '', blocked: ['invalid-svg'] };
  sanitizeSvgElement(root, allowExternal, blocked);
  return { svg: new XMLSerializer().serializeToString(root), blocked };
}
