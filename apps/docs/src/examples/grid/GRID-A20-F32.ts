import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx } from './_xlsx/index.js';

const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const source = `grid.exportData({ format: 'xlsx', xlsx: { /* xlsx-images */ } });`;

export default {
  featureId: 'GRID-A20-F32',
  title: 'Images in exported cells',
  description:
    'Embeds pictures in Excel cells instead of exporting URLs, with size, fit and placeholders for failed images.',
  expectedBehavior:
    'Images are embedded as pictures, row heights fit them and failed images use a placeholder and are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'columns[].exportImage',
      description: 'src(row), width, height, fit, alt.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const state = { size: 48, fit: 'contain', broken: true };
    const result = demo.output('Image result', 'Not exported yet', 'Images');
    const warnings = demo.log('Image warnings');
    demo.select(
      'Box size',
      [
        ['24', '24 px'],
        ['48', '48 px'],
        ['96', '96 px'],
      ],
      (v) => {
        state.size = Number(v);
      },
      '48',
    );
    demo.select(
      'Fit',
      [
        ['contain', 'Contain'],
        ['fill', 'Fill'],
      ],
      (v) => {
        state.fit = v;
      },
      'contain',
    );
    demo.toggle('Include broken images', true, (on) => {
      state.broken = on;
    });
    demo.button('Export with images', () => {
      const rows = grid.getVisibleRows().slice(0, 30);
      const images = createGrid({
        rows,
        columns: [
          { id: 'name', field: 'name', header: 'Name' },
          {
            id: 'avatar',
            field: 'id',
            header: 'Avatar',
            exportImage: {
              src: (row: { id: number }) =>
                state.broken && row.id % 10 === 0
                  ? 'data:image/png;base64,!!!'
                  : PNG,
              width: state.size,
              height: state.size,
              fit: state.fit as 'contain' | 'fill',
              alt: (row: { name: string }) => `Avatar of ${row.name}`,
            },
          },
        ] as never,
      });
      images.on('export:xlsx-warning', (e) => {
        if (e.code === 'image-failed')
          warnings.add('A failed image was replaced by a placeholder');
      });
      const file = exportXlsx(images as never, {});
      const drawing = file.text('xl/drawings/drawing1.xml');
      const pictures = (drawing.match(/<xdr:pic>/gu) ?? []).length;
      const media = file.parts.filter((p) => p.startsWith('xl/media/')).length;
      result.value = `${pictures} pictures embedded; media files: ${media}; row height: ${/ht="([\d.]+)"/u.exec(file.text('xl/worksheets/sheet1.xml'))?.[1] ?? 'default'}`;
    });
  },
} satisfies Example;
