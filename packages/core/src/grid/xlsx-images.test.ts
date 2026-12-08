// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createGrid, type ColumnDef } from './create-grid.js';
import { dataUrlToImage, detectImageType, imageSize, resolveImage } from './xlsx-images.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

const png1x1 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
interface Item {
  readonly id: number;
  readonly name: string;
  readonly photo: string | null;
}
const rows: Item[] = [
  { id: 1, name: 'Ada', photo: png1x1 },
  { id: 2, name: 'Bo', photo: 'data:image/png;base64,!!!' },
  { id: 3, name: 'Cy', photo: png1x1 },
];
const columns: ColumnDef<Item>[] = [
  { id: 'name', field: 'name', header: 'Name' },
  { id: 'photo', field: 'photo', header: 'Photo', exportImage: { src: (r) => r.photo, width: 40, height: 40 } },
];
const run = (xlsx: object = {}, cols = columns) => {
  const grid = createGrid<Item>({ rows, columns: cols });
  const warnings: string[] = [];
  grid.on('export:xlsx-warning', ({ code }) => warnings.push(code));
  const file = grid.exportData({ format: 'xlsx', download: false, xlsx } as never) as unknown as { bytes: Uint8Array };
  return { files: unpackXlsx(file.bytes), warnings };
};

describe('images in cells (F32)', () => {
  it('reads PNG type and size and rejects unknown bytes', () => {
    const image = dataUrlToImage(png1x1)!;
    expect(detectImageType(image.data)).toBe('png');
    expect(imageSize(image.data, 'png')).toEqual({ width: 1, height: 1 });
    expect(resolveImage({ data: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]) }, {})).toBeUndefined();
    expect(resolveImage(png1x1, { width: 40, height: 20, fit: 'contain' })).toMatchObject({ width: 20, height: 20 });
    expect(resolveImage(png1x1, { width: 40, height: 20, fit: 'fill' })).toMatchObject({ width: 40, height: 20 });
  });
  it('embeds pictures (not links), sizes rows to fit and shares identical media', () => {
    const { files } = run();
    expect(Object.keys(files).filter((n) => n.startsWith('xl/media/'))).toHaveLength(1);
    expect(files['xl/drawings/drawing1.xml']).toContain('<xdr:col>1</xdr:col>');
    expect((files['xl/drawings/drawing1.xml']?.match(/<xdr:pic>/gu) ?? []).length).toBe(2);
    expect(files['xl/drawings/_rels/drawing1.xml.rels']).toContain('../media/image1.png');
    expect(files['xl/worksheets/sheet1.xml']).toContain('<drawing r:id="rId1"/>');
    expect(files['xl/worksheets/sheet1.xml']).toContain('ht="32" customHeight="1"');
    expect(files['xl/worksheets/_rels/sheet1.xml.rels']).toContain('../drawings/drawing1.xml');
    expect(files['[Content_Types].xml']).toContain('drawing+xml');
  });
  it('uses a placeholder and reports failed images', () => {
    const { files, warnings } = run();
    expect(warnings).toContain('image-failed');
    expect(files['xl/worksheets/sheet1.xml']).toContain('[image]');
  });
});

describe('master-detail export (F35)', () => {
  const detailExporter = (row: Item) => ({ headers: ['Order', 'Qty'], rows: [[`${row.name}-1`, 1], [`${row.name}-2`, 2]] });
  const simple: ColumnDef<Item>[] = [{ id: 'name', field: 'name', header: 'Name' }];
  it('writes inline details under their master with an outline level', () => {
    const { files } = run({ details: { mode: 'inline', detailExporter } }, simple);
    const sheet = files['xl/worksheets/sheet1.xml'] ?? '';
    expect(sheet).toContain('<row r="3" outlineLevel="1">');
    expect(sheet).toContain('Ada-1');
    expect(sheet).toContain('<row r="6">');
    expect(sheet).toContain('outlineLevelRow="1"');
    expect(sheet.indexOf('Ada-2')).toBeLessThan(sheet.indexOf('>Bo<'));
  });
  it('respects expandedOnly', () => {
    const { files } = run({ details: { mode: 'inline', detailExporter, expandedOnly: true, isExpanded: (r: Item) => r.id === 2 } }, simple);
    const sheet = files['xl/worksheets/sheet1.xml'] ?? '';
    expect(sheet).toContain('Bo-1');
    expect(sheet).not.toContain('Ada-1');
  });
  it('sheets mode creates linked detail sheets', () => {
    const { files } = run({ details: { mode: 'sheets', detailExporter: (r: Item) => ({ ...detailExporter(r), title: r.name }) } }, simple);
    expect(files['xl/workbook.xml']).toContain('name="Detail Ada"');
    expect(files['xl/worksheets/sheet1.xml']).toContain('location="&apos;Detail Ada&apos;!A1"'.replace('&apos;', "'").replace('&apos;', "'"));
    expect(files['xl/worksheets/sheet2.xml']).toContain('Ada-1');
  });
});
