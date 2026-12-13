/** Builds a tiny TrueType font for tests and docs: each listed code point maps to a square glyph. */
export function buildTestFont(
  codePoints: readonly number[],
  { fsType = 0, version = 0x00010000 } = {},
) {
  const tables: Record<string, Uint8Array> = {};
  const make = (size: number, fill: (view: DataView) => void) => {
    const bytes = new Uint8Array(size);
    fill(new DataView(bytes.buffer));
    return bytes;
  };
  const square = make(10 + 2 + 2 + 4 + 16, (view) => {
    view.setInt16(0, 1);
    view.setInt16(6, 500);
    view.setInt16(8, 700);
    view.setUint16(10, 3);
    view.setUint16(12, 0);
    for (let point = 0; point < 4; point++) view.setUint8(14 + point, 1);
    [0, 500, 0, -500].forEach((dx, index) => view.setInt16(18 + index * 2, dx));
    [0, 0, 700, 0].forEach((dy, index) => view.setInt16(26 + index * 2, dy));
  });
  const composite = make(10 + 8, (view) => {
    view.setInt16(0, -1);
    view.setUint16(10, 0x0003);
    view.setUint16(12, 1);
    view.setInt16(14, 50);
    view.setInt16(16, 0);
  });
  const padded = (bytes: Uint8Array) => {
    const out = new Uint8Array((bytes.length + 3) & ~3);
    out.set(bytes);
    return out;
  };
  const glyphs = [new Uint8Array(0), padded(square), padded(composite)];
  tables.glyf = new Uint8Array(
    glyphs.reduce((size, glyph) => size + glyph.length, 0),
  );
  tables.loca = make(16, (view) => {
    let offset = 0;
    glyphs.forEach((glyph, index) => {
      view.setUint32(index * 4, offset);
      offset += glyph.length;
    });
    view.setUint32(12, offset);
  });
  let position = 0;
  for (const glyph of glyphs) {
    tables.glyf.set(glyph, position);
    position += glyph.length;
  }
  tables.head = make(54, (view) => {
    view.setUint32(0, 0x00010000);
    view.setUint32(12, 0x5f0f3cf5);
    view.setUint16(18, 1000);
    view.setInt16(40, 600);
    view.setInt16(42, 800);
    view.setInt16(50, 1);
  });
  tables.hhea = make(36, (view) => {
    view.setUint32(0, 0x00010000);
    view.setInt16(4, 800);
    view.setInt16(6, -200);
    view.setUint16(34, 3);
  });
  tables.maxp = make(6, (view) => {
    view.setUint32(0, 0x00005000);
    view.setUint16(4, 3);
  });
  tables.hmtx = make(12, (view) => {
    view.setUint16(0, 500);
    view.setUint16(4, 600);
    view.setUint16(8, 650);
  });
  tables['OS/2'] = make(96, (view) => {
    view.setUint16(0, 4);
    view.setUint16(8, fsType);
    view.setInt16(68, 800);
    view.setInt16(70, -200);
    view.setInt16(88, 700);
  });
  tables.post = make(32, (view) => view.setUint32(0, 0x00030000));
  const sorted = [...new Set(codePoints)].sort((a, b) => a - b);
  tables.cmap = make(4 + 8 + 16 + sorted.length * 12, (view) => {
    view.setUint16(2, 1);
    view.setUint16(4, 3);
    view.setUint16(6, 10);
    view.setUint32(8, 12);
    view.setUint16(12, 12);
    view.setUint32(16, 16 + sorted.length * 12);
    view.setUint32(24, sorted.length);
    sorted.forEach((code, index) => {
      const record = 28 + index * 12;
      view.setUint32(record, code);
      view.setUint32(record + 4, code);
      view.setUint32(record + 8, index === sorted.length - 1 ? 2 : 1);
    });
  });
  const names = Object.keys(tables).sort();
  let size = 12 + names.length * 16;
  for (const name of names) size += (tables[name]!.length + 3) & ~3;
  return make(size, (view) => {
    view.setUint32(0, version);
    view.setUint16(4, names.length);
    let offset = 12 + names.length * 16;
    names.forEach((name, index) => {
      const record = 12 + index * 16;
      for (let char = 0; char < 4; char++)
        view.setUint8(record + char, name.charCodeAt(char));
      view.setUint32(record + 8, offset);
      view.setUint32(record + 12, tables[name]!.length);
      new Uint8Array(view.buffer).set(tables[name]!, offset);
      offset += (tables[name]!.length + 3) & ~3;
    });
  });
}
