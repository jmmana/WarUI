/**
 * GRID-A20-F21: dependency-free ZIP reader with its own DEFLATE decoder
 * (RFC 1951), used by XLSX import. Entries are inflated lazily, sizes are
 * checked against the central directory and every entry's CRC-32 is verified.
 */
import { crc32 } from './zip-store.js';

export class ZipFormatError extends Error {
  override readonly name = 'ZipFormatError';
  constructor(
    message: string,
    readonly code: 'corrupt' | 'encrypted' | 'unsupported' | 'too-large',
  ) {
    super(message);
  }
}

const corrupt = (message: string) => new ZipFormatError(message, 'corrupt');

// Length and distance base values and extra bits (RFC 1951, 3.2.5).
const lengthBase = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67,
  83, 99, 115, 131, 163, 195, 227, 258,
];
const lengthExtra = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5,
  5, 5, 0,
];
const distanceBase = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769,
  1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
const distanceExtra = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11,
  11, 12, 12, 13, 13,
];
const codeLengthOrder = [
  16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15,
];

/** Canonical Huffman code: code counts per length and symbols in code order. */
interface Huffman {
  readonly counts: Uint16Array;
  readonly symbols: Uint16Array;
}

function huffman(lengths: ArrayLike<number>, incompleteAllowed: boolean): Huffman {
  const counts = new Uint16Array(16);
  for (let index = 0; index < lengths.length; index++) {
    const length = lengths[index] ?? 0;
    counts[length] = (counts[length] ?? 0) + 1;
  }
  counts[0] = 0;
  let left = 1;
  for (let length = 1; length < 16; length++) {
    left = (left << 1) - counts[length]!;
    if (left < 0) throw corrupt('Over-subscribed Huffman code.');
  }
  if (left > 0 && !incompleteAllowed)
    throw corrupt('Incomplete Huffman code.');
  const offsets = new Uint16Array(16);
  for (let length = 1; length < 15; length++)
    offsets[length + 1] = offsets[length]! + counts[length]!;
  const symbols = new Uint16Array(lengths.length);
  for (let symbol = 0; symbol < lengths.length; symbol++) {
    const length = lengths[symbol] ?? 0;
    if (length === 0) continue;
    const slot = offsets[length]!;
    symbols[slot] = symbol;
    offsets[length] = slot + 1;
  }
  return { counts, symbols };
}

// Marked pure so a bundle that never inflates drops the reader and its tables.
const fixedLiteral = /* @__PURE__ */ huffman(
  /* @__PURE__ */ Array.from({ length: 288 }, (_, symbol) =>
    symbol < 144 ? 8 : symbol < 256 ? 9 : symbol < 280 ? 7 : 8,
  ),
  false,
);
const fixedDistance = /* @__PURE__ */ huffman(
  /* @__PURE__ */ new Array<number>(30).fill(5),
  true,
);

export interface InflateOptions {
  /** Expected output size, used to size the buffer and verified at the end. */
  readonly expectedSize?: number;
  /** Hard cap on the output, a guard against decompression bombs. */
  readonly maxSize?: number;
}

/** Inflates a raw DEFLATE stream (no zlib or gzip wrapper). */
export function inflateRaw(
  input: Uint8Array,
  options: InflateOptions = {},
): Uint8Array {
  const maxSize = options.maxSize ?? Number.MAX_SAFE_INTEGER;
  let output = new Uint8Array(
    Math.max(64, Math.min(maxSize, options.expectedSize ?? input.length * 4)),
  );
  let outLength = 0;
  let position = 0;
  let bitBuffer = 0;
  let bitCount = 0;

  const ensure = (extra: number) => {
    const needed = outLength + extra;
    if (needed > maxSize)
      throw new ZipFormatError(
        'Decompressed data exceeds the allowed size.',
        'too-large',
      );
    if (needed <= output.length) return;
    let size = output.length * 2;
    while (size < needed) size *= 2;
    const grown = new Uint8Array(Math.min(size, maxSize));
    grown.set(output.subarray(0, outLength));
    output = grown;
  };
  const bits = (count: number): number => {
    while (bitCount < count) {
      if (position >= input.length) throw corrupt('Unexpected end of data.');
      bitBuffer |= input[position++]! << bitCount;
      bitCount += 8;
    }
    const value = bitBuffer & ((1 << count) - 1);
    bitBuffer >>>= count;
    bitCount -= count;
    return value;
  };
  const decode = ({ counts, symbols }: Huffman): number => {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let length = 1; length < 16; length++) {
      code |= bits(1);
      const count = counts[length]!;
      if (code - count < first) return symbols[index + (code - first)]!;
      index += count;
      first = (first + count) << 1;
      code <<= 1;
    }
    throw corrupt('Invalid Huffman code.');
  };
  const codes = (literal: Huffman, distance: Huffman) => {
    for (;;) {
      const symbol = decode(literal);
      if (symbol < 256) {
        ensure(1);
        output[outLength++] = symbol;
        continue;
      }
      if (symbol === 256) return;
      const lengthIndex = symbol - 257;
      if (lengthIndex >= 29) throw corrupt('Invalid length code.');
      const length =
        lengthBase[lengthIndex]! + bits(lengthExtra[lengthIndex]!);
      const distanceIndex = decode(distance);
      if (distanceIndex >= 30) throw corrupt('Invalid distance code.');
      const back =
        distanceBase[distanceIndex]! + bits(distanceExtra[distanceIndex]!);
      if (back > outLength) throw corrupt('Distance is too far back.');
      ensure(length);
      for (let copied = 0; copied < length; copied++, outLength++)
        output[outLength] = output[outLength - back]!;
    }
  };

  let last = 0;
  while (!last) {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      bitBuffer = 0;
      bitCount = 0;
      if (position + 4 > input.length) throw corrupt('Unexpected end of data.');
      const length = input[position]! | (input[position + 1]! << 8);
      const complement = input[position + 2]! | (input[position + 3]! << 8);
      position += 4;
      if (length !== (~complement & 0xffff))
        throw corrupt('Stored block length mismatch.');
      if (position + length > input.length)
        throw corrupt('Unexpected end of data.');
      ensure(length);
      output.set(input.subarray(position, position + length), outLength);
      outLength += length;
      position += length;
    } else if (type === 1) {
      codes(fixedLiteral, fixedDistance);
    } else if (type === 2) {
      const literalCount = bits(5) + 257;
      const distanceCount = bits(5) + 1;
      const lengthCodeCount = bits(4) + 4;
      if (literalCount > 286 || distanceCount > 30)
        throw corrupt('Too many Huffman codes.');
      const lengthLengths = new Uint8Array(19);
      for (let index = 0; index < lengthCodeCount; index++)
        lengthLengths[codeLengthOrder[index]!] = bits(3);
      const lengthCode = huffman(lengthLengths, false);
      const lengths = new Uint8Array(literalCount + distanceCount);
      for (let index = 0; index < lengths.length; ) {
        const symbol = decode(lengthCode);
        if (symbol < 16) {
          lengths[index++] = symbol;
          continue;
        }
        let value = 0;
        let repeat: number;
        if (symbol === 16) {
          if (index === 0) throw corrupt('Repeat with no previous length.');
          value = lengths[index - 1]!;
          repeat = 3 + bits(2);
        } else if (symbol === 17) repeat = 3 + bits(3);
        else repeat = 11 + bits(7);
        if (index + repeat > lengths.length)
          throw corrupt('Too many code lengths.');
        lengths.fill(value, index, index + repeat);
        index += repeat;
      }
      if (lengths[256] === 0) throw corrupt('Missing end-of-block code.');
      const literal = huffman(lengths.subarray(0, literalCount), false);
      // A single distance code (or none) is legal and leaves the code incomplete.
      const distance = huffman(lengths.subarray(literalCount), true);
      codes(literal, distance);
    } else {
      throw corrupt('Invalid block type.');
    }
  }
  if (options.expectedSize !== undefined && outLength !== options.expectedSize)
    throw corrupt('Decompressed size does not match the archive.');
  return output.subarray(0, outLength);
}

export interface ZipEntry {
  readonly name: string;
  readonly size: number;
  read(): Uint8Array;
}

export interface ZipReadOptions {
  /** Cap on the total decompressed size of the entries read. Default 512 MiB. */
  readonly maxTotalSize?: number;
}

/** Lists the entries of a ZIP32 archive; data is inflated on `read()`. */
export function readZip(
  bytes: Uint8Array,
  options: ZipReadOptions = {},
): ReadonlyMap<string, ZipEntry> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (offset: number) => view.getUint16(offset, true);
  const u32 = (offset: number) => view.getUint32(offset, true);
  let end = -1;
  for (let offset = bytes.length - 22; offset >= Math.max(0, bytes.length - 65_557); offset--) {
    if (u32(offset) === 0x06054b50) {
      end = offset;
      break;
    }
  }
  if (end < 0) throw corrupt('The file is not a ZIP archive.');
  const count = u16(end + 10);
  const directorySize = u32(end + 12);
  const directoryOffset = u32(end + 16);
  if (count === 0xffff || directoryOffset === 0xffffffff)
    throw new ZipFormatError('ZIP64 archives are not supported.', 'unsupported');
  if (directoryOffset + directorySize > end)
    throw corrupt('The ZIP central directory is out of range.');
  const decoder = new TextDecoder();
  const entries = new Map<string, ZipEntry>();
  let budget = options.maxTotalSize ?? 512 * 1024 * 1024;
  let offset = directoryOffset;
  for (let index = 0; index < count; index++) {
    if (offset + 46 > bytes.length || u32(offset) !== 0x02014b50)
      throw corrupt('Invalid ZIP central directory entry.');
    const flags = u16(offset + 8);
    const method = u16(offset + 10);
    const crc = u32(offset + 16);
    const compressedSize = u32(offset + 20);
    const size = u32(offset + 24);
    const nameLength = u16(offset + 28);
    const extraLength = u16(offset + 30);
    const commentLength = u16(offset + 32);
    const localOffset = u32(offset + 42);
    const name = decoder.decode(
      bytes.subarray(offset + 46, offset + 46 + nameLength),
    );
    offset += 46 + nameLength + extraLength + commentLength;
    entries.set(name, {
      name,
      size,
      read() {
        if (flags & 1)
          throw new ZipFormatError(
            `The entry ${name} is encrypted.`,
            'encrypted',
          );
        if (method !== 0 && method !== 8)
          throw new ZipFormatError(
            `The entry ${name} uses an unsupported compression method (${method}).`,
            'unsupported',
          );
        if (localOffset + 30 > bytes.length || u32(localOffset) !== 0x04034b50)
          throw corrupt(`Invalid local header for ${name}.`);
        const start =
          localOffset + 30 + u16(localOffset + 26) + u16(localOffset + 28);
        if (start + compressedSize > bytes.length)
          throw corrupt(`The entry ${name} is truncated.`);
        if (size > budget)
          throw new ZipFormatError(
            'Decompressed data exceeds the allowed size.',
            'too-large',
          );
        const raw = bytes.subarray(start, start + compressedSize);
        let data: Uint8Array;
        if (method === 0) {
          if (compressedSize !== size)
            throw corrupt(`Size mismatch in ${name}.`);
          data = raw;
        } else {
          data = inflateRaw(raw, { expectedSize: size, maxSize: size });
        }
        if (crc32(data) !== crc) throw corrupt(`Checksum mismatch in ${name}.`);
        budget -= size;
        return data;
      },
    });
  }
  return entries;
}
