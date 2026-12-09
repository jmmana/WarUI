/**
 * GRID-A20-F32: pictures in exported Excel cells. Images are supplied as bytes
 * (or a base64 data URL) so the synchronous export stays synchronous; load them
 * first with your own fetch and pass the bytes.
 */
export type XlsxImageType = 'png' | 'jpeg' | 'gif';

export interface XlsxImage {
  readonly data: Uint8Array;
  readonly type?: XlsxImageType;
}

export interface XlsxImageColumnOptions<TRow = unknown> {
  /** Bytes, a data URL, or nothing for an empty cell. */
  readonly src: (row: TRow) => XlsxImage | string | null | undefined;
  /** Box in pixels. Default 64 x 64. */
  readonly width?: number;
  readonly height?: number;
  /** `contain` keeps the aspect ratio inside the box (default); `fill` stretches to it. */
  readonly fit?: 'contain' | 'fill';
  /** Alternative text for assistive technology in Excel. */
  readonly alt?: (row: TRow) => string | undefined;
}

export interface ResolvedImage {
  readonly data: Uint8Array;
  readonly type: XlsxImageType;
  readonly width: number;
  readonly height: number;
}

const decoder = new TextDecoder('latin1');

export function detectImageType(data: Uint8Array): XlsxImageType | undefined {
  if (data.length > 8 && data[0] === 0x89 && decoder.decode(data.subarray(1, 4)) === 'PNG') return 'png';
  if (data.length > 4 && data[0] === 0xff && data[1] === 0xd8) return 'jpeg';
  if (data.length > 6 && decoder.decode(data.subarray(0, 3)) === 'GIF') return 'gif';
  return undefined;
}

/** Natural size in pixels, read from the file header; undefined when unreadable. */
export function imageSize(
  data: Uint8Array,
  type: XlsxImageType,
): { width: number; height: number } | undefined {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  try {
    if (type === 'png') return { width: view.getUint32(16), height: view.getUint32(20) };
    if (type === 'gif') return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
    let offset = 2;
    while (offset + 9 < data.length) {
      if (data[offset] !== 0xff) return undefined;
      const marker = data[offset + 1] ?? 0;
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) };
      offset += 2 + view.getUint16(offset + 2);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function dataUrlToImage(url: string): XlsxImage | undefined {
  const match = /^data:image\/(png|jpeg|jpg|gif);base64,([A-Za-z0-9+/=\s]+)$/iu.exec(url);
  if (!match?.[1] || !match[2]) return undefined;
  const binary = atob(match[2].replace(/\s/gu, ''));
  const data = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const raw = match[1].toLowerCase();
  return { data, type: raw === 'jpg' ? 'jpeg' : (raw as XlsxImageType) };
}

/** Validates the bytes and computes the drawn size; undefined for an unusable image. */
export function resolveImage(
  source: XlsxImage | string | null | undefined,
  box: { readonly width?: number; readonly height?: number; readonly fit?: 'contain' | 'fill' },
): ResolvedImage | undefined {
  const image = typeof source === 'string' ? dataUrlToImage(source) : (source ?? undefined);
  if (!image || image.data.length === 0 || image.data.length > 10_000_000) return undefined;
  const type = detectImageType(image.data);
  if (!type || (image.type && image.type !== type)) return undefined;
  const natural = imageSize(image.data, type);
  const boxWidth = Math.max(8, Math.min(1000, box.width ?? 64));
  const boxHeight = Math.max(8, Math.min(1000, box.height ?? 64));
  if (box.fit === 'fill' || !natural || natural.width === 0 || natural.height === 0)
    return { data: image.data, type, width: boxWidth, height: boxHeight };
  const scale = Math.min(boxWidth / natural.width, boxHeight / natural.height);
  return {
    data: image.data,
    type,
    width: Math.max(1, Math.round(natural.width * scale)),
    height: Math.max(1, Math.round(natural.height * scale)),
  };
}

export interface DrawingAnchor {
  /** Zero-based cell. */
  readonly column: number;
  readonly row: number;
  readonly width: number;
  readonly height: number;
  readonly relId: string;
  readonly alt: string;
}

const emu = 9525;

export function drawingXml(anchors: readonly DrawingAnchor[]): string {
  const esc = (text: string) =>
    text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const pics = anchors
    .map(
      (a, i) =>
        `<xdr:oneCellAnchor><xdr:from><xdr:col>${a.column}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="${a.width * emu}" cy="${a.height * emu}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i + 2}" name="Picture ${i + 1}" descr="${esc(a.alt)}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="${a.relId}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${a.width * emu}" cy="${a.height * emu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`,
    )
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${pics}</xdr:wsDr>`;
}

// ---- GRID-A20-F35: master-detail export

export interface XlsxDetail {
  /** Header cells of the detail table; omitted for header-less details. */
  readonly headers?: readonly string[];
  readonly rows: readonly (readonly unknown[])[];
  /** Name of the detail sheet in `sheets` mode. */
  readonly title?: string;
}

export interface XlsxDetailsOptions<TRow = unknown> {
  /** `inline`: under each master row, outlined and indented one column; `sheets`: one sheet per master, linked from its first cell. */
  readonly mode: 'inline' | 'sheets';
  /** Returns the detail table of a master row, or nothing. */
  readonly detailExporter: (row: TRow) => XlsxDetail | null | undefined;
  /** Only masters for which `isExpanded` is true export details. */
  readonly expandedOnly?: boolean;
  readonly isExpanded?: (row: TRow) => boolean;
  /** Prefix of detail sheet names. Default `Detail`. */
  readonly sheetPrefix?: string;
}
