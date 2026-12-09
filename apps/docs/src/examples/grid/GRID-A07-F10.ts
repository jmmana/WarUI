import type { Example } from '../../lib/examples.js';
import { renderImageCell } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  renderImageCell,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const rows = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  photo:
    i === 1 || i === 3
      ? '/grid-demo/missing.svg'
      : \`/grid-demo/\${(i % 4) + 1}.svg\`,
  product: \`Product \${i + 1}\`,
}));
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = rows;
warGrid.columns = [
  { id: 'photo', field: 'photo', header: 'Photo', width: 90 },
  { id: 'product', field: 'product', header: 'Product', width: 220 },
];
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  rowHeight: () => 48,
  renderCell(host, row, columnId) {
    if (columnId !== 'photo') return false;
    renderImageCell(host, row.photo, {
      alt: row.product,
      shape: 'rounded',
      fallbackSrc: '/grid-demo/fallback.svg',
    });
    return true;
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A07-F10',
  title: 'Image column type',
  description:
    "`type: 'image'` renders thumbnails from a URL with required alt text. It supports lazy loading, a fixed aspect ratio and a fallback when an image fails to load. Image sizing never causes layout shift in virtualized rows.",
  expectedBehavior:
    'The Photo column shows 40px thumbnails with alt text. Two rows have broken addresses and swap once to the fallback picture, without moving any row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'type',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: "'image'",
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'src',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'alt',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      photo:
        i === 1 || i === 3
          ? '/grid-demo/missing.svg'
          : `/grid-demo/${(i % 4) + 1}.svg`,
      product: `Product ${i + 1}`,
    }));
    mountGridDemo(target, {
      label: 'Products',
      data: rows,
      columns: [
        { id: 'photo', field: 'photo', header: 'Photo', width: 90 },
        { id: 'product', field: 'product', header: 'Product', width: 220 },
      ],
      rowHeight: () => 48,
      renderCell(host, row, columnId) {
        if (columnId !== 'photo') return false;
        renderImageCell(host, row.photo, {
          alt: row.product,
          shape: 'rounded',
          fallbackSrc: '/grid-demo/fallback.svg',
        });
        return true;
      },
    });
  },
} satisfies Example;
