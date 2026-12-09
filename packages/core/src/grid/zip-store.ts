const encoder = new TextEncoder();
const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value;
});

/** CRC-32 (IEEE) of the bytes, as stored in ZIP headers. Pass the previous result to continue a running checksum. */
export function crc32(bytes: Uint8Array, previous = 0): number {
  let crc = (previous ^ 0xffffffff) >>> 0;
  for (const byte of bytes)
    crc = (crcTable[(crc ^ byte) & 255] ?? 0) ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Writes a ZIP32 archive with UTF-8 names and uncompressed entries. */
export function zipStore(
  files: Readonly<Record<string, string | Uint8Array>>,
): Uint8Array<ArrayBuffer> {
  const entries = Object.entries(files).map(([name, content]) => {
    const bytes = typeof content === 'string' ? encoder.encode(content) : content;
    return { name: encoder.encode(name), bytes, crc: crc32(bytes) };
  });
  const localSize = entries.reduce(
    (size, entry) => size + 30 + entry.name.length + entry.bytes.length,
    0,
  );
  const centralSize = entries.reduce(
    (size, entry) => size + 46 + entry.name.length,
    0,
  );
  const length = localSize + centralSize + 22;
  if (length > 0xffffffff || entries.length > 0xffff)
    throw new RangeError('Workbook exceeds the ZIP32 size limit.');
  const archive = new Uint8Array(length);
  const view = new DataView(archive.buffer);
  let offset = 0;
  let directory = localSize;
  for (const { name, bytes, crc } of entries) {
    view.setUint32(offset, 0x04034b50, true);
    view.setUint16(offset + 4, 20, true);
    view.setUint16(offset + 6, 0x0800, true);
    view.setUint16(offset + 12, 33, true);
    view.setUint32(offset + 14, crc, true);
    view.setUint32(offset + 18, bytes.length, true);
    view.setUint32(offset + 22, bytes.length, true);
    view.setUint16(offset + 26, name.length, true);
    archive.set(name, offset + 30);
    archive.set(bytes, offset + 30 + name.length);

    view.setUint32(directory, 0x02014b50, true);
    view.setUint16(directory + 4, 20, true);
    view.setUint16(directory + 6, 20, true);
    view.setUint16(directory + 8, 0x0800, true);
    view.setUint16(directory + 14, 33, true);
    view.setUint32(directory + 16, crc, true);
    view.setUint32(directory + 20, bytes.length, true);
    view.setUint32(directory + 24, bytes.length, true);
    view.setUint16(directory + 28, name.length, true);
    view.setUint32(directory + 42, offset, true);
    archive.set(name, directory + 46);
    offset += 30 + name.length + bytes.length;
    directory += 46 + name.length;
  }
  view.setUint32(directory, 0x06054b50, true);
  view.setUint16(directory + 8, entries.length, true);
  view.setUint16(directory + 10, entries.length, true);
  view.setUint32(directory + 12, centralSize, true);
  view.setUint32(directory + 16, localSize, true);
  return archive;
}
