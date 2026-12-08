import type { Example } from '../../lib/examples.js';
import { renderImageCell } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { renderImageCell } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const rows = Array.from({ length: 60 }, (_, i) => ({\n      id: i,\n      photo: i === 1 || i === 3 ? '/grid-demo/missing.svg' : `/grid-demo/${(i % 4) + 1}.svg`,\n      product: `Product ${i + 1}`,\n    }));\n    mountGridDemo(target, {\n      label: 'Products',\n      data: rows,\n      columns: [\n        { id: 'photo', field: 'photo', header: 'Photo', width: 90 },\n        { id: 'product', field: 'product', header: 'Product', width: 220 },\n      ],\n      rowHeight: () => 48,\n      renderCell(host, row, columnId) {\n        if (columnId !== 'photo') return false;\n        renderImageCell(host, row.photo, {\n          alt: row.product,\n          shape: 'rounded',\n          fallbackSrc: '/grid-demo/fallback.svg',\n        });\n        return true;\n      },\n    });";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "'image'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'src',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'alt',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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
