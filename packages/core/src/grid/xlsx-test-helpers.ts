import { expect } from 'vitest';

/** Reads a store-only ZIP written by `zipStore` back into text entries. */
export function unpackXlsx(bytes: Uint8Array): Record<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const files: Record<string, string> = {};
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const size = view.getUint32(offset + 18, true);
    const nameLength = view.getUint16(offset + 26, true);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength;
    files[decoder.decode(bytes.subarray(nameStart, dataStart))] =
      decoder.decode(bytes.subarray(dataStart, dataStart + size));
    offset = dataStart + size;
  }
  expect(view.getUint32(offset, true)).toBe(0x02014b50);
  return files;
}
