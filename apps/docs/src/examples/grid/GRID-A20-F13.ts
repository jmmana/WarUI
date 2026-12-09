import { createGrid, type PdfFontSource } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe } from '../../lib/export-demo.js';

const source = `const fonts = await Promise.all(['latin', 'arabic', 'cjk'].map(async (name) =>
  ({ data: await (await fetch(\`/fonts/warui-demo-\${name}.ttf\`)).arrayBuffer() })));
await grid.runExport({
  format: 'pdf',
  fileName: 'transactions',
  pdf: { pageSize: 'A4', orientation: 'landscape', fitMode: 'fitWidth', repeatHeader: true,
         title: 'Filtered transactions', pageNumbers: true, font: fonts },
});`;

interface Transaction {
  id: string;
  customer: string;
  city: string;
  country: string;
  region: string;
  product: string;
  quantity: number;
  price: number;
  amount: number;
  date: Date;
  status: string;
  note: string;
}

const customers = [
  'Ada Lovelace',
  '山田 太郎',
  'مريم أحمد',
  'Zoë Ñúñez',
  '李小龙',
  'يوسف علي',
  'François Dubois',
  '佐藤 花子',
  'فاطمة الزهراء',
  'Łukasz Nowak',
];
const cities: [string, string][] = [
  ['Lisboa', 'Portugal'],
  ['東京', '日本'],
  ['القاهرة', 'مصر'],
  ['Kraków', 'Polska'],
  ['上海', '中国'],
  ['São Paulo', 'Brasil'],
];
const products = ['Laptop', 'Monitor', 'Keyboard', 'Dock', 'Headset'];
const statuses = ['Paid', 'Pending', 'Refunded'];

const rows: Transaction[] = Array.from({ length: 300 }, (_, index) => {
  const [city, country] = cities[index % cities.length]!;
  const quantity = 1 + (index % 7);
  const price = 25 + ((index * 37) % 400) + 0.99;
  return {
    id: `T-${String(index + 1).padStart(4, '0')}`,
    customer: customers[index % customers.length]!,
    city,
    country,
    region: ['North', 'South', 'East', 'West'][index % 4]!,
    product: products[index % products.length]!,
    quantity,
    price,
    amount: Math.round(quantity * price * 100) / 100,
    date: new Date(Date.UTC(2024, index % 12, 1 + (index % 28))),
    status: statuses[index % statuses.length]!,
    note:
      index % 25 === 0
        ? 'Audit sample: verify the invoice and the delivery note before closing the period.'
        : '',
  };
});

let fonts: Promise<PdfFontSource[]> | undefined;
function loadFonts(): Promise<PdfFontSource[]> {
  const base = import.meta.env.BASE_URL.replace(/\/$/u, '');
  fonts ??= Promise.all(
    ['latin', 'arabic', 'cjk'].map(async (name) => {
      const response = await fetch(`${base}/fonts/warui-demo-${name}.ttf`);
      if (!response.ok)
        throw new Error(`Font download failed (${response.status}).`);
      return { data: await response.arrayBuffer() };
    }),
  );
  return fonts;
}

export default {
  featureId: 'GRID-A20-F13',
  title: 'Export a paginated PDF',
  description:
    'A zero-dependency PDF writer with page size, orientation, fit modes, repeated headers, page numbers, embedded Unicode fonts and a tagged table structure.',
  expectedBehavior:
    'The PDF downloads with the chosen layout. Headers repeat on every page, footers show Page n of m, CJK and Arabic names render with the embedded fonts, and wide tables follow the fit mode.',
  controls: [],
  api: [
    { kind: 'Property', name: "exportOptions.format = 'pdf'" },
    {
      kind: 'Property',
      name: 'pdf.pageSize',
      type: "'A4' | 'A3' | 'Letter' | 'Legal' | [width, height]",
    },
    {
      kind: 'Property',
      name: 'pdf.orientation',
      type: "'portrait' | 'landscape'",
    },
    {
      kind: 'Property',
      name: 'pdf.margins',
      type: 'number | { top, right, bottom, left }',
    },
    { kind: 'Property', name: 'pdf.repeatHeader', type: 'boolean' },
    { kind: 'Property', name: 'pdf.title', type: 'string' },
    { kind: 'Property', name: 'pdf.footer', type: 'string' },
    {
      kind: 'Property',
      name: 'pdf.fitMode',
      type: "'fitWidth' | 'splitColumns' | 'clip'",
    },
    {
      kind: 'Property',
      name: 'pdf.font',
      type: 'PdfFontSource | PdfFontSource[]',
    },
    { kind: 'Property', name: 'pdf.tagged', type: 'boolean (default true)' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid({
      rows,
      getRowId: ({ id }) => id,
      batching: 'sync',
      defaultColDef: { sortable: true },
      columns: [
        { id: 'id', field: 'id', header: 'ID' },
        { id: 'customer', field: 'customer', header: 'Customer' },
        { id: 'city', field: 'city', header: 'City' },
        { id: 'country', field: 'country', header: 'Country' },
        { id: 'region', field: 'region', header: 'Region' },
        { id: 'product', field: 'product', header: 'Product' },
        {
          id: 'quantity',
          field: 'quantity',
          header: 'Qty',
          exportType: 'number',
        },
        {
          id: 'price',
          field: 'price',
          header: 'Unit price',
          exportType: 'number',
        },
        {
          id: 'amount',
          field: 'amount',
          header: 'Amount',
          exportType: 'number',
        },
        { id: 'date', field: 'date', header: 'Date', exportType: 'date' },
        { id: 'status', field: 'status', header: 'Status' },
        { id: 'note', field: 'note', header: 'Note' },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Transactions',
      editable: [],
    });
    const log = demo.code('PDF result');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'PDF export log');
    const state = {
      pageSize: 'A4',
      landscape: false,
      fitMode: 'fitWidth',
      repeatHeader: true,
      title: 'Filtered transactions',
      pageNumbers: true,
    };
    demo.select(
      'Page size',
      [
        ['A4', 'A4'],
        ['Letter', 'Letter'],
        ['Legal', 'Legal'],
      ],
      (value) => {
        state.pageSize = value;
      },
      'A4',
    );
    demo.toggle('Landscape', false, (on) => {
      state.landscape = on;
    });
    demo.select(
      'Fit mode',
      [
        ['fitWidth', 'Fit to width'],
        ['splitColumns', 'Split columns across pages'],
        ['clip', 'Clip'],
      ],
      (value) => {
        state.fitMode = value;
      },
      'fitWidth',
    );
    demo.toggle('Repeat header', true, (on) => {
      state.repeatHeader = on;
    });
    demo.input('Title', {}, (value) => {
      state.title = value;
    }).value = state.title;
    demo.toggle('Page numbers', true, (on) => {
      state.pageNumbers = on;
    });
    let link: HTMLAnchorElement | undefined;
    const run = (output: 'blob' | 'download') => {
      log.textContent = 'Creating PDF…';
      loadFonts()
        .then((font) =>
          grid.runExport({
            format: 'pdf',
            output,
            fileName: 'transactions',
            locale: 'en-US',
            timeZone: 'UTC',
            pdf: {
              pageSize: state.pageSize as 'A4',
              orientation: state.landscape ? 'landscape' : 'portrait',
              fitMode: state.fitMode as 'fitWidth',
              repeatHeader: state.repeatHeader,
              title: state.title,
              pageNumbers: state.pageNumbers,
              footer: 'WarGrid demo data',
              keyColumns: ['id', 'customer'],
              font,
            },
          }),
        )
        .then(async (result) => {
          const text = new TextDecoder('latin1').decode(
            await result.blob!.arrayBuffer(),
          );
          const pages = text.match(/\/Type \/Page /gu)?.length ?? 0;
          log.textContent = `${describe(result)} pages=${pages} tagged=${text.includes('/StructTreeRoot')}`;
          if (output === 'blob') {
            if (link) URL.revokeObjectURL(link.href);
            link ??= doc.createElement('a');
            link.href = URL.createObjectURL(result.blob!);
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = 'Open the PDF';
            log.after(link);
          }
        })
        .catch((error: unknown) => {
          log.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`;
        });
    };
    demo.button('Create PDF', () => run('blob'), { primary: true });
    demo.button('Download PDF', () => run('download'));
  },
} satisfies Example;
