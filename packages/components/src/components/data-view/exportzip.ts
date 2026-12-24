/** A ZIP with stored entries, written in one go or in slices; and its base64 text. */
import { handleSteps, type WarDataViewSteps } from './exportsteps.js';

const encoder = new TextEncoder();
const CRC = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();
/** Bytes checked or encoded between two chances to pause; a multiple of three for base64. */
const STEP_BYTES = 24_576;

const getUint16 = (v: number): number[] => [v & 255, (v >>> 8) & 255];
const getUint32 = (v: number): number[] => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];

/** One entry's pieces as bytes, with their size and checksum. */
function* createEntrySteps(pieces: string[]) {
  const data: Uint8Array[] = [];
  let size = 0;
  let c = 0xffffffff;
  for (const piece of pieces) {
    const bytes = encoder.encode(piece);
    for (let start = 0; start < bytes.length; start += STEP_BYTES) {
      const end = Math.min(bytes.length, start + STEP_BYTES);
      for (let at = start; at < end; at++) c = CRC[(c ^ bytes[at]!) & 0xff]! ^ (c >>> 8);
      yield;
    }
    data.push(bytes);
    size += bytes.length;
  }
  return { data, size, crc: (c ^ 0xffffffff) >>> 0 };
}

/** The fields an entry's local and central headers share. */
function getEntryFields(crc: number, size: number, nameLength: number): number[] {
  return [...getUint16(0), ...getUint16(0), ...getUint16(0), ...getUint16(0x21), ...getUint32(crc), ...getUint32(size), ...getUint32(size), ...getUint16(nameLength), ...getUint16(0)];
}

/** The closing record of the archive. */
function createEndRecord(count: number, size: number, offset: number): Uint8Array {
  return new Uint8Array([
    ...getUint32(0x06054b50),
    ...getUint16(0),
    ...getUint16(0),
    ...getUint16(count),
    ...getUint16(count),
    ...getUint32(size),
    ...getUint32(offset),
    ...getUint16(0),
  ]);
}

/** Minimal ZIP writer using stored (uncompressed) entries; an entry may come in pieces. */
export function* createZipSteps(files: Record<string, string | string[]>): WarDataViewSteps<Uint8Array> {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = encoder.encode(name);
    const { data, size, crc } = yield* createEntrySteps(typeof text === 'string' ? [text] : text);
    const fields = getEntryFields(crc, size, nameBytes.length);
    const local = new Uint8Array([...getUint32(0x04034b50), ...getUint16(20), ...fields, ...nameBytes]);
    parts.push(local);
    for (const piece of data) parts.push(piece);
    central.push(
      new Uint8Array([
        ...getUint32(0x02014b50),
        ...getUint16(20),
        ...getUint16(20),
        ...fields,
        ...getUint16(0),
        ...getUint16(0),
        ...getUint16(0),
        ...getUint32(0),
        ...getUint32(offset),
        ...nameBytes,
      ]),
    );
    offset += local.length + size;
  }
  const directory = central.reduce((sum, entry) => sum + entry.length, 0);
  const all = [...parts, ...central, createEndRecord(central.length, directory, offset)];
  const out = new Uint8Array(offset + directory + 22);
  let at = 0;
  for (const part of all) {
    out.set(part, at);
    at += part.length;
    yield;
  }
  return out;
}

/** The whole archive at once. */
export const createStoredZip = (files: Record<string, string>): Uint8Array => handleSteps(createZipSteps(files));
export const zipStored = createStoredZip;

/** `btoa` of the bytes, a block at a time. */
export function* createBase64Steps(bytes: Uint8Array): WarDataViewSteps<string> {
  const blocks: string[] = [];
  for (let start = 0; start < bytes.length; start += STEP_BYTES) {
    blocks.push(btoa(String.fromCharCode(...bytes.subarray(start, start + STEP_BYTES))));
    yield;
  }
  return blocks.join('');
}
