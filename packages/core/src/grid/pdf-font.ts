/**
 * GRID-A20-F13: fonts for the zero-dependency PDF writer. The standard
 * Helvetica faces cover WinAnsi (Latin-1) text without embedding; TrueType
 * fonts supplied by the application are parsed, checked for embedding
 * permission (OS/2 fsType), subset (unused glyph outlines removed, glyph ids
 * kept) and embedded as CIDFontType2 with Identity-H encoding.
 */

export class PdfFontError extends Error {
  override readonly name = 'PdfFontError';
  constructor(
    message: string,
    readonly code: 'invalid-font' | 'unsupported-font' | 'restricted-font',
  ) {
    super(message);
  }
}

export interface PdfFontSource {
  /** TrueType (`glyf` outlines) font file bytes, such as a `.ttf`. */
  readonly data: ArrayBuffer | Uint8Array;
  /** Optional display name; defaults to the font's PostScript name. */
  readonly name?: string;
}

export interface PdfFont {
  readonly kind: 'standard' | 'embedded';
  /** PDF base font name (PostScript name, no subset tag). */
  readonly name: string;
  /** Glyph id (embedded) or WinAnsi code (standard) for a code point; 0 when missing. */
  glyph(codePoint: number): number;
  /** Advance width in 1/1000 em of a glyph id or WinAnsi code. */
  advance(glyph: number): number;
  readonly ascent: number;
  readonly descent: number;
  readonly capHeight: number;
  readonly bbox: readonly [number, number, number, number];
  readonly italicAngle: number;
}

// Adobe Core 14 AFM advance widths for WinAnsiEncoding codes 32-255.
const helveticaWidths =
  '278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500';
const helveticaBoldWidths =
  '278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556';

// Code points of WinAnsiEncoding 0x80-0x9F that differ from Latin-1.
const winAnsiHigh: Readonly<Record<number, number>> = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a,
  0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92,
  0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c,
  0x017e: 0x9e, 0x0178: 0x9f,
};

/** WinAnsi code for a code point, or 0 when it is not encodable. */
export function winAnsiCode(codePoint: number): number {
  if ((codePoint >= 0x20 && codePoint <= 0x7e) || (codePoint >= 0xa0 && codePoint <= 0xff))
    return codePoint;
  return winAnsiHigh[codePoint] ?? 0;
}

function standardFont(name: 'Helvetica' | 'Helvetica-Bold', table: string): PdfFont {
  const widths = table.split(',').map(Number);
  return {
    kind: 'standard',
    name,
    glyph: winAnsiCode,
    advance: (code) => widths[code - 32] ?? 556,
    ascent: 718,
    descent: -207,
    capHeight: 718,
    bbox: [-166, -225, 1000, 931],
    italicAngle: 0,
  };
}

export const helvetica = standardFont('Helvetica', helveticaWidths);
export const helveticaBold = standardFont('Helvetica-Bold', helveticaBoldWidths);

export interface EmbeddedFont extends PdfFont {
  readonly kind: 'embedded';
  readonly unitsPerEm: number;
  readonly numGlyphs: number;
  /** A TrueType file with only the given glyphs' outlines (plus their components and .notdef). */
  subset(glyphs: ReadonlySet<number>): Uint8Array;
}

interface TableRecord {
  readonly offset: number;
  readonly length: number;
}

function tag(view: DataView, offset: number): string {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3),
  );
}

function checksum(bytes: Uint8Array): number {
  let sum = 0;
  const padded = bytes.length % 4 ? bytes.length + 4 - (bytes.length % 4) : bytes.length;
  for (let index = 0; index < padded; index += 4) {
    const word =
      ((bytes[index] ?? 0) << 24) |
      ((bytes[index + 1] ?? 0) << 16) |
      ((bytes[index + 2] ?? 0) << 8) |
      (bytes[index + 3] ?? 0);
    sum = (sum + (word >>> 0)) >>> 0;
  }
  return sum;
}

function parseCmap(view: DataView, start: number): Map<number, number> {
  const count = view.getUint16(start + 2);
  const candidates: { offset: number; rank: number }[] = [];
  for (let index = 0; index < count; index++) {
    const record = start + 4 + index * 8;
    const platform = view.getUint16(record);
    const encoding = view.getUint16(record + 2);
    const offset = start + view.getUint32(record + 4);
    const format = view.getUint16(offset);
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
    if (!unicode || (format !== 4 && format !== 12)) continue;
    candidates.push({ offset, rank: format === 12 ? 0 : 1 });
  }
  candidates.sort((a, b) => a.rank - b.rank);
  const map = new Map<number, number>();
  const best = candidates[0];
  if (!best) return map;
  const offset = best.offset;
  if (view.getUint16(offset) === 12) {
    const groups = view.getUint32(offset + 12);
    for (let group = 0; group < groups; group++) {
      const record = offset + 16 + group * 12;
      const first = view.getUint32(record);
      const last = view.getUint32(record + 4);
      const glyph = view.getUint32(record + 8);
      if (last - first > 0x10ffff) throw new PdfFontError('Invalid cmap group.', 'invalid-font');
      for (let code = first; code <= last; code++) map.set(code, glyph + code - first);
    }
    return map;
  }
  const segments = view.getUint16(offset + 6) / 2;
  const ends = offset + 14;
  const starts = ends + segments * 2 + 2;
  const deltas = starts + segments * 2;
  const ranges = deltas + segments * 2;
  for (let segment = 0; segment < segments; segment++) {
    const end = view.getUint16(ends + segment * 2);
    const first = view.getUint16(starts + segment * 2);
    const delta = view.getInt16(deltas + segment * 2);
    const rangeOffset = view.getUint16(ranges + segment * 2);
    for (let code = first; code <= end && code !== 0xffff; code++) {
      let glyph: number;
      if (rangeOffset === 0) glyph = (code + delta) & 0xffff;
      else {
        const address = ranges + segment * 2 + rangeOffset + (code - first) * 2;
        glyph = view.getUint16(address);
        if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
      }
      if (glyph !== 0) map.set(code, glyph);
    }
  }
  return map;
}

function postScriptName(view: DataView, start: number): string | undefined {
  const count = view.getUint16(start + 2);
  const strings = start + view.getUint16(start + 4);
  for (let index = 0; index < count; index++) {
    const record = start + 6 + index * 12;
    if (view.getUint16(record + 6) !== 6) continue;
    const platform = view.getUint16(record);
    const length = view.getUint16(record + 8);
    const offset = strings + view.getUint16(record + 10);
    let name = '';
    if (platform === 3 || platform === 0) {
      for (let char = 0; char < length; char += 2)
        name += String.fromCharCode(view.getUint16(offset + char));
    } else {
      for (let char = 0; char < length; char++)
        name += String.fromCharCode(view.getUint8(offset + char));
    }
    if (name) return name;
  }
  return undefined;
}

/** Parses a TrueType font for embedding. CFF (`OTTO`) and collections are rejected. */
export function parseTrueType(source: PdfFontSource): EmbeddedFont {
  const bytes =
    source.data instanceof Uint8Array ? source.data : new Uint8Array(source.data);
  if (bytes.length < 12) throw new PdfFontError('The font file is too short.', 'invalid-font');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = tag(view, 0);
  if (version === 'OTTO')
    throw new PdfFontError(
      'CFF-based OpenType fonts are not supported; use a TrueType (glyf) font.',
      'unsupported-font',
    );
  if (version === 'ttcf')
    throw new PdfFontError('Font collections (.ttc) are not supported; extract one font.', 'unsupported-font');
  if (view.getUint32(0) !== 0x00010000 && version !== 'true')
    throw new PdfFontError('Not a TrueType font file.', 'invalid-font');
  const tables = new Map<string, TableRecord>();
  const tableCount = view.getUint16(4);
  for (let index = 0; index < tableCount; index++) {
    const record = 12 + index * 16;
    if (record + 16 > bytes.length) throw new PdfFontError('Truncated table directory.', 'invalid-font');
    const offset = view.getUint32(record + 8);
    const length = view.getUint32(record + 12);
    if (offset + length > bytes.length)
      throw new PdfFontError('A font table lies outside the file.', 'invalid-font');
    tables.set(tag(view, record), { offset, length });
  }
  const need = (name: string): TableRecord => {
    const table = tables.get(name);
    if (!table) throw new PdfFontError(`The font has no ${name} table.`, 'invalid-font');
    return table;
  };
  for (const name of ['head', 'hhea', 'hmtx', 'maxp', 'cmap', 'loca', 'glyf']) need(name);
  const head = need('head').offset;
  const unitsPerEm = view.getUint16(head + 18) || 1000;
  const scale = 1000 / unitsPerEm;
  const longLoca = view.getInt16(head + 50) === 1;
  const numGlyphs = view.getUint16(need('maxp').offset + 4);
  const hhea = need('hhea').offset;
  const metrics = view.getUint16(hhea + 34);
  const hmtx = need('hmtx').offset;
  const os2 = tables.get('OS/2');
  if (os2) {
    const fsType = view.getUint16(os2.offset + 8);
    // Bit 1: restricted license embedding; bit 9: bitmap embedding only.
    if ((fsType & 0x000f) === 0x0002 || fsType & 0x0200)
      throw new PdfFontError(
        'The font license does not allow embedding (OS/2 fsType restricted).',
        'restricted-font',
      );
  }
  const cmap = parseCmap(view, need('cmap').offset);
  const advances = new Uint16Array(numGlyphs);
  for (let glyph = 0; glyph < numGlyphs; glyph++) {
    const index = Math.min(glyph, metrics - 1);
    advances[glyph] = view.getUint16(hmtx + index * 4);
  }
  const loca = need('loca').offset;
  const glyf = need('glyf');
  const glyphRange = (glyph: number): [number, number] => {
    const start = longLoca ? view.getUint32(loca + glyph * 4) : view.getUint16(loca + glyph * 2) * 2;
    const end = longLoca
      ? view.getUint32(loca + (glyph + 1) * 4)
      : view.getUint16(loca + (glyph + 1) * 2) * 2;
    if (end < start || glyf.offset + end > bytes.length)
      throw new PdfFontError('Invalid glyph location.', 'invalid-font');
    return [glyf.offset + start, glyf.offset + end];
  };
  const typoAscender = os2 && os2.length >= 72 ? view.getInt16(os2.offset + 68) : view.getInt16(hhea + 4);
  const typoDescender = os2 && os2.length >= 72 ? view.getInt16(os2.offset + 70) : view.getInt16(hhea + 6);
  const capHeight =
    os2 && os2.length >= 90 && view.getUint16(os2.offset) >= 2
      ? view.getInt16(os2.offset + 88)
      : typoAscender;
  const post = tables.get('post');
  const nameTable = tables.get('name');
  const name =
    (source.name ?? (nameTable ? postScriptName(view, nameTable.offset) : undefined) ?? 'EmbeddedFont')
    .replace(/[^\x21-\x7e]|[()<>[\]{}/%#]/gu, '')
    .slice(0, 63) || 'EmbeddedFont';

  return {
    kind: 'embedded',
    name,
    unitsPerEm,
    numGlyphs,
    glyph: (codePoint) => {
      const glyph = cmap.get(codePoint) ?? 0;
      return glyph < numGlyphs ? glyph : 0;
    },
    advance: (glyph) => Math.round((advances[glyph] ?? 0) * scale),
    ascent: Math.round(typoAscender * scale),
    descent: Math.round(typoDescender * scale),
    capHeight: Math.round(capHeight * scale),
    bbox: [
      Math.round(view.getInt16(head + 36) * scale),
      Math.round(view.getInt16(head + 38) * scale),
      Math.round(view.getInt16(head + 40) * scale),
      Math.round(view.getInt16(head + 42) * scale),
    ],
    italicAngle: post ? view.getInt32(post.offset + 4) / 65536 : 0,
    subset(used) {
      const keep = new Set<number>([0]);
      const pending = [...used].filter((glyph) => glyph < numGlyphs);
      while (pending.length) {
        const glyph = pending.pop()!;
        if (keep.has(glyph) && glyph !== 0) continue;
        keep.add(glyph);
        const [start, end] = glyphRange(glyph);
        if (end - start < 10 || view.getInt16(start) >= 0) continue;
        // Composite glyph: queue its components.
        let offset = start + 10;
        for (;;) {
          const flags = view.getUint16(offset);
          const component = view.getUint16(offset + 2);
          if (!keep.has(component)) pending.push(component);
          offset += 4 + (flags & 0x0001 ? 4 : 2);
          if (flags & 0x0008) offset += 2;
          else if (flags & 0x0040) offset += 4;
          else if (flags & 0x0080) offset += 8;
          if (!(flags & 0x0020)) break;
        }
      }
      const pieces: Uint8Array[] = [];
      const offsets = new Uint32Array(numGlyphs + 1);
      let size = 0;
      for (let glyph = 0; glyph < numGlyphs; glyph++) {
        offsets[glyph] = size;
        if (!keep.has(glyph)) continue;
        const [start, end] = glyphRange(glyph);
        const length = end - start;
        const padded = (length + 3) & ~3;
        const piece = new Uint8Array(padded);
        piece.set(bytes.subarray(start, end));
        pieces.push(piece);
        size += padded;
      }
      offsets[numGlyphs] = size;
      const glyfTable = new Uint8Array(size);
      let position = 0;
      for (const piece of pieces) {
        glyfTable.set(piece, position);
        position += piece.length;
      }
      const locaTable = new Uint8Array((numGlyphs + 1) * 4);
      const locaView = new DataView(locaTable.buffer);
      offsets.forEach((value, index) => locaView.setUint32(index * 4, value));
      const copy = (name: string) => {
        const table = tables.get(name);
        if (!table) return undefined;
        // A fresh copy: Node's Buffer#slice would share (and corrupt) the source.
        const piece = new Uint8Array(table.length);
        piece.set(bytes.subarray(table.offset, table.offset + table.length));
        return piece;
      };
      const headTable = copy('head')!;
      const headView = new DataView(headTable.buffer);
      headView.setUint32(8, 0);
      headView.setInt16(50, 1);
      // post format 3: no glyph names.
      const postTable = new Uint8Array(32);
      const postSource = copy('post');
      if (postSource) postTable.set(postSource.subarray(0, 32));
      new DataView(postTable.buffer).setUint32(0, 0x00030000);
      const out = new Map<string, Uint8Array>();
      for (const name of ['OS/2', 'cvt ', 'fpgm', 'head', 'hhea', 'hmtx', 'maxp', 'prep']) {
        const table = name === 'head' ? headTable : copy(name);
        if (table) out.set(name, table);
      }
      out.set('glyf', glyfTable);
      out.set('loca', locaTable);
      out.set('post', postTable);
      const names = [...out.keys()].sort();
      const directory = 12 + names.length * 16;
      let total = directory;
      for (const name of names) total += (out.get(name)!.length + 3) & ~3;
      const font = new Uint8Array(total);
      const fontView = new DataView(font.buffer);
      fontView.setUint32(0, 0x00010000);
      fontView.setUint16(4, names.length);
      const power = 2 ** Math.floor(Math.log2(names.length));
      fontView.setUint16(6, power * 16);
      fontView.setUint16(8, Math.log2(power));
      fontView.setUint16(10, names.length * 16 - power * 16);
      let offset = directory;
      let headOffset = 0;
      names.forEach((name, index) => {
        const table = out.get(name)!;
        const record = 12 + index * 16;
        for (let char = 0; char < 4; char++) fontView.setUint8(record + char, name.charCodeAt(char));
        fontView.setUint32(record + 4, checksum(table));
        fontView.setUint32(record + 8, offset);
        fontView.setUint32(record + 12, table.length);
        font.set(table, offset);
        if (name === 'head') headOffset = offset;
        offset += (table.length + 3) & ~3;
      });
      fontView.setUint32(headOffset + 8, (0xb1b0afba - checksum(font)) >>> 0);
      return font;
    },
  };
}
