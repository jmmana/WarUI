import type { WarDocumentViewerMarkdownOptions } from './viewer-types.js';

export interface ImageFacts {
  width: number;
  height: number;
  transparency: boolean;
  orientation: number;
  animated: boolean;
}

const u16 = (b: Uint8Array, at: number, little = false): number =>
  little ? b[at]! | (b[at + 1]! << 8) : (b[at]! << 8) | b[at + 1]!;
const u32 = (b: Uint8Array, at: number, little = false): number =>
  little
    ? (b[at]! | (b[at + 1]! << 8) | (b[at + 2]! << 16) | (b[at + 3]! << 24)) >>>
      0
    : ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>>
      0;

/** EXIF orientation (1 to 8) of a JPEG, or 1 when absent. */
export function jpegOrientation(b: Uint8Array): number {
  let at = 2;
  while (at + 4 < b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    const size = u16(b, at + 2);
    if (
      marker === 0xe1 &&
      String.fromCharCode(...b.subarray(at + 4, at + 8)) === 'Exif'
    ) {
      const base = at + 10;
      const little = b[base] === 0x49;
      const ifd = base + u32(b, base + 4, little);
      const count = u16(b, ifd, little);
      for (let i = 0; i < count; i += 1) {
        const entry = ifd + 2 + i * 12;
        if (u16(b, entry, little) === 0x0112) return u16(b, entry + 8, little);
      }
      return 1;
    }
    if (marker === 0xda) break;
    at += 2 + size;
  }
  return 1;
}

/** Reads size, transparency, orientation and animation from image headers. */
export function readImageFacts(b: Uint8Array, format: string): ImageFacts {
  const facts: ImageFacts = {
    width: 0,
    height: 0,
    transparency: false,
    orientation: 1,
    animated: false,
  };
  if (format === 'png' && b.length >= 26) {
    facts.width = u32(b, 16);
    facts.height = u32(b, 20);
    const colorType = b[25];
    facts.transparency =
      colorType === 4 ||
      colorType === 6 ||
      String.fromCharCode(...b).includes('tRNS');
    facts.animated = String.fromCharCode(
      ...b.subarray(0, Math.min(b.length, 4096)),
    ).includes('acTL');
  } else if (format === 'gif' && b.length >= 11) {
    facts.width = u16(b, 6, true);
    facts.height = u16(b, 8, true);
    facts.transparency = true;
    let frames = 0;
    for (let i = 0; i < b.length - 2; i += 1)
      if (b[i] === 0x21 && b[i + 1] === 0xf9) frames += 1;
    facts.animated = frames > 1;
  } else if (format === 'jpeg') {
    let at = 2;
    while (at + 9 < b.length) {
      if (b[at] !== 0xff) break;
      const marker = b[at + 1]!;
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc
      ) {
        facts.height = u16(b, at + 5);
        facts.width = u16(b, at + 7);
        break;
      }
      at += 2 + u16(b, at + 2);
    }
    facts.orientation = jpegOrientation(b);
  } else if (format === 'webp' && b.length >= 30) {
    const kind = String.fromCharCode(...b.subarray(12, 16));
    if (kind === 'VP8X') {
      facts.width = 1 + (b[24]! | (b[25]! << 8) | (b[26]! << 16));
      facts.height = 1 + (b[27]! | (b[28]! << 8) | (b[29]! << 16));
      facts.transparency = (b[20]! & 0x10) !== 0;
      facts.animated = (b[20]! & 0x02) !== 0;
    } else if (kind === 'VP8 ') {
      facts.width = u16(b, 26, true) & 0x3fff;
      facts.height = u16(b, 28, true) & 0x3fff;
    } else if (kind === 'VP8L') {
      const bits = u32(b, 21, true);
      facts.width = (bits & 0x3fff) + 1;
      facts.height = ((bits >> 14) & 0x3fff) + 1;
      facts.transparency = true;
    }
  }
  return facts;
}

/** CSS transform that makes an EXIF-oriented image upright. */
export function exifTransform(orientation: number): string {
  return (
    [
      '',
      '',
      'scaleX(-1)',
      'rotate(180deg)',
      'scaleY(-1)',
      'rotate(90deg) scaleY(-1)',
      'rotate(90deg)',
      'rotate(-90deg) scaleY(-1)',
      'rotate(-90deg)',
    ][orientation] ?? ''
  );
}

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

const SAFE_URL = /^(https?:|mailto:|#|\/|\.\/|\.\.\/)/i;

export interface SvgReport {
  svg: string;
  blocked: string[];
}

/** Removes scripts, event handlers, foreign objects and (optionally) external references from SVG text. */
export function sanitizeSvg(source: string, allowExternal: boolean): SvgReport {
  const blocked: string[] = [];
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  const root = parsed.documentElement;
  if (!root || root.localName !== 'svg' || parsed.querySelector('parsererror'))
    return { svg: '', blocked: ['invalid-svg'] };
  const walk = (node: Element): void => {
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
      walk(child);
    }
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
  };
  walk(root);
  return { svg: new XMLSerializer().serializeToString(root), blocked };
}

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** A small, safe Markdown renderer: headings, lists, tables, code, emphasis, links and images. */
export function renderMarkdown(
  source: string,
  options: WarDocumentViewerMarkdownOptions = {},
): string {
  const policy = options.linkPolicy ?? 'allow';
  const inline = (raw: string): string => {
    let out = options.allowHtml ? raw : escapeHtml(raw);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(
      /!\[([^\]]*)\]\(([^)\s]+)\)/g,
      (_m, alt: string, url: string) => {
        const resolved = options.resolveImageUrl
          ? options.resolveImageUrl(url)
          : url;
        return SAFE_URL.test(resolved) ||
          resolved.startsWith('data:image/') ||
          !/^[a-z]+:/i.test(resolved)
          ? `<img alt="${escapeHtml(alt)}" src="${escapeHtml(resolved)}">`
          : escapeHtml(alt);
      },
    );
    out = out.replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_m, text: string, url: string) => {
        if (policy === 'strip' || /^\s*javascript:/i.test(url)) return text;
        return `<a href="${escapeHtml(url)}" data-link-policy="${policy}">${text}</a>`;
      },
    );
    out = out
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
    if (options.gfm !== false)
      out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return out;
  };
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const html: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (/^```/.test(line)) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i]!))
        code.push(lines[i++]!);
      html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
    } else if (/^#{1,6}\s/.test(line)) {
      const level = /^#+/.exec(line)![0].length;
      html.push(`<h${level}>${inline(line.replace(/^#+\s*/, ''))}</h${level}>`);
    } else if (
      options.gfm !== false &&
      /^\|.*\|\s*$/.test(line) &&
      /^\|?\s*:?-{2,}/.test(lines[i + 1] ?? '')
    ) {
      const cells = (row: string): string[] =>
        row
          .replace(/^\||\|\s*$/g, '')
          .split('|')
          .map((c) => c.trim());
      const head = cells(line)
        .map((c) => `<th>${inline(c)}</th>`)
        .join('');
      i += 2;
      const rows: string[] = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i]!))
        rows.push(
          `<tr>${cells(lines[i++]!)
            .map((c) => `<td>${inline(c)}</td>`)
            .join('')}</tr>`,
        );
      i -= 1;
      html.push(
        `<table><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table>`,
      );
    } else if (/^\s*([-*+]|\d+\.)\s/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s/.test(lines[i]!))
        items.push(
          `<li>${inline(lines[i++]!.replace(/^\s*([-*+]|\d+\.)\s/, ''))}</li>`,
        );
      i -= 1;
      html.push(
        `<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`,
      );
    } else if (line.trim()) {
      const para: string[] = [line];
      while (
        i + 1 < lines.length &&
        lines[i + 1]!.trim() &&
        !/^(#{1,6}\s|```|\s*([-*+]|\d+\.)\s|\|)/.test(lines[i + 1]!)
      )
        para.push(lines[++i]!);
      html.push(`<p>${inline(para.join(' '))}</p>`);
    }
  }
  return html.join('\n');
}

export interface TiffPage {
  width: number;
  height: number;
  compression: number;
  bitsPerSample: number;
  samples: number;
  photometric: number;
  xResolution: number;
  yResolution: number;
  offsets: number[];
  counts: number[];
  rowsPerStrip: number;
}

export const TIFF_COMPRESSION: Record<number, string> = {
  1: 'none',
  5: 'LZW',
  6: 'JPEG (old)',
  7: 'JPEG',
  8: 'Deflate',
  32773: 'PackBits',
};

/** Parses every IFD of a TIFF. */
export function parseTiff(b: Uint8Array): TiffPage[] {
  const little = b[0] === 0x49;
  const rd16 = (at: number): number => u16(b, at, little);
  const rd32 = (at: number): number => u32(b, at, little);
  const pages: TiffPage[] = [];
  let ifd = rd32(4);
  const seen = new Set<number>();
  while (
    ifd > 0 &&
    ifd + 2 < b.length &&
    !seen.has(ifd) &&
    pages.length < 10_000
  ) {
    seen.add(ifd);
    const count = rd16(ifd);
    if (ifd + 2 + count * 12 + 4 > b.length) break;
    const page: TiffPage = {
      width: 0,
      height: 0,
      compression: 1,
      bitsPerSample: 8,
      samples: 1,
      photometric: 1,
      xResolution: 0,
      yResolution: 0,
      offsets: [],
      counts: [],
      rowsPerStrip: 0,
    };
    const values = (entry: number): number[] => {
      const type = rd16(entry + 2);
      const n = rd32(entry + 4);
      const size = ({ 3: 2, 4: 4, 5: 8 } as Record<number, number>)[type] ?? 1;
      const base = n * size <= 4 ? entry + 8 : rd32(entry + 8);
      return Array.from({ length: Math.min(n, 100_000) }, (_, i) =>
        type === 3
          ? rd16(base + i * 2)
          : type === 5
            ? rd32(base + i * 8) / Math.max(1, rd32(base + i * 8 + 4))
            : rd32(base + i * 4),
      );
    };
    for (let i = 0; i < count; i += 1) {
      const entry = ifd + 2 + i * 12;
      const tag = rd16(entry);
      const v = values(entry);
      if (tag === 256) page.width = v[0] ?? 0;
      else if (tag === 257) page.height = v[0] ?? 0;
      else if (tag === 258) page.bitsPerSample = v[0] ?? 8;
      else if (tag === 259) page.compression = v[0] ?? 1;
      else if (tag === 262) page.photometric = v[0] ?? 1;
      else if (tag === 273) page.offsets = v;
      else if (tag === 277) page.samples = v[0] ?? 1;
      else if (tag === 278) page.rowsPerStrip = v[0] ?? 0;
      else if (tag === 279) page.counts = v;
      else if (tag === 282) page.xResolution = v[0] ?? 0;
      else if (tag === 283) page.yResolution = v[0] ?? 0;
    }
    pages.push(page);
    ifd = rd32(ifd + 2 + count * 12);
  }
  return pages;
}

/** Paints an uncompressed 8-bit gray or RGB(A) TIFF page onto a canvas; returns false when unsupported. */
export function paintTiffPage(
  b: Uint8Array,
  page: TiffPage,
  host: HTMLElement,
): boolean {
  if (
    page.compression !== 1 ||
    page.bitsPerSample !== 8 ||
    ![1, 3, 4].includes(page.samples)
  )
    return false;
  const doc = host.ownerDocument;
  const canvas = doc.createElement('canvas');
  canvas.width = page.width;
  canvas.height = page.height;
  canvas.className = 'page-canvas';
  const context = canvas.getContext?.('2d');
  if (context) {
    const image = context.createImageData(page.width, page.height);
    const data = new Uint8Array(page.width * page.height * page.samples);
    let at = 0;
    page.offsets.forEach((offset, i) => {
      const chunk = b.subarray(offset, offset + (page.counts[i] ?? 0));
      data.set(chunk.subarray(0, data.length - at), at);
      at += chunk.length;
    });
    for (let p = 0; p < page.width * page.height; p += 1) {
      const s = p * page.samples;
      const gray = page.photometric === 0 ? 255 - data[s]! : data[s]!;
      image.data[p * 4] = page.samples === 1 ? gray : data[s]!;
      image.data[p * 4 + 1] = page.samples === 1 ? gray : data[s + 1]!;
      image.data[p * 4 + 2] = page.samples === 1 ? gray : data[s + 2]!;
      image.data[p * 4 + 3] = page.samples === 4 ? data[s + 3]! : 255;
    }
    context.putImageData(image, 0, 0);
  }
  host.append(canvas);
  return true;
}
