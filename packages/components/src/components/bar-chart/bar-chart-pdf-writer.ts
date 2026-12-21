/** Object writer and string encoders of the `war-bar-chart` PDF writer. */
import { computeLatin1 } from './bar-chart-pdf-text.js';

export interface PdfImage {
  width: number;
  height: number;
  /** Raw RGB bytes, 8 bits per channel, optionally deflated. */
  data: Uint8Array;
  deflated: boolean;
}

interface Part {
  bytes: Uint8Array;
}

/** Composes the document. */
export class PdfWriter {
  private parts: Part[] = [];
  private length = 0;
  private offsets: number[] = [];

  constructor() {
    this.emitRaw('%PDF-1.7\n%âãÏÓ\n');
  }

  private emitRaw(text: string | Uint8Array): void {
    const bytes = typeof text === 'string' ? computeLatin1(text) : text;
    this.parts.push({ bytes });
    this.length += bytes.length;
  }

  /** Writes object `id` with a dictionary and an optional stream. */
  object(id: number, dict: string, stream?: Uint8Array): void {
    this.offsets[id] = this.length;
    this.emitRaw(`${id} 0 obj\n`);
    if (stream) {
      this.emitRaw(`<< ${dict} /Length ${stream.length} >>\nstream\n`);
      this.emitRaw(stream);
      this.emitRaw('\nendstream\n');
    } else this.emitRaw(`${dict}\n`);
    this.emitRaw('endobj\n');
  }

  finish(root: number, info: number, ids: string): Uint8Array {
    const start = this.length;
    const count = this.offsets.length;
    let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
    for (let id = 1; id < count; id++)
      table += `${String(this.offsets[id] ?? 0).padStart(10, '0')} 00000 n \n`;
    this.emitRaw(
      `${table}trailer\n<< /Size ${count} /Root ${root} 0 R /Info ${info} 0 R /ID [<${ids}> <${ids}>] >>\nstartxref\n${start}\n%%EOF\n`,
    );
    const out = new Uint8Array(this.length);
    let at = 0;
    for (const part of this.parts) {
      out.set(part.bytes, at);
      at += part.bytes.length;
    }
    return out;
  }
}

/** Hashes text into a 32-hex-digit document id. */
export const computeHashToHex = (text: string) => {
  let h = 5381;
  for (let i = 0; i < text.length; i++)
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0').repeat(4);
};

/** Formats a date as a PDF date string. */
export const formatPdfDate = (date: Date) =>
  `D:${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}${String(date.getUTCHours()).padStart(2, '0')}${String(date.getUTCMinutes()).padStart(2, '0')}${String(date.getUTCSeconds()).padStart(2, '0')}Z`;

/** Escapes text for XML. */
export const computeEscapeXml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Hex string of UTF-16BE text for the information dictionary. */
export const computeUtf16 = (text: string) => {
  let out = 'FEFF';
  for (let i = 0; i < text.length; i++)
    out += text.charCodeAt(i).toString(16).padStart(4, '0');
  return `<${out}>`;
};
