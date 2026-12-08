import { createBlockCache } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "type Row = (typeof pageRows)[number];\nconst total = 10000;\nconst cache = createBlockCache<Row>({\n  blockSize: 100,\n  maxBlocksInCache: 4,\n  load: (start, end) =>\n    Promise.resolve(Array.from({ length: end - start }, (_, i) => ({ id: start + i + 1, subject: `Remote ${start + i + 1}`, owner: 'Server', amount: (start + i) % 900 }))),\n});\nconst view = () => Array.from({ length: total }, (_, i) => cache.getRow(i) ?? { id: i + 1, subject: 'Loading', owner: '', amount: 0 });\nconst { demo } = mountPageDemo(target, { view: { getRows: view } });\nconst blocks = demo.output('Cached blocks', '');\nconst load = (first: number) =>\n  void cache.ensure(first, first + 20).then(() => {\n    blocks.textContent = cache.getCachedBlocks().join(', ');\n    demo.refresh();\n  });\nconst scroller = demo.view.gridElement;\nscroller.addEventListener('scroll', () => load(Math.floor(scroller.scrollTop / 34)));\ndemo.button('Jump to row 5000', () => {\n  demo.view.scrollToRow(4999);\n  load(4999);\n});\nload(0);";

export default {
  featureId: 'GRID-A19-F15',
  title: 'Server-backed infinite scroll with block cache',
  description:
    'Loads rows in fixed-size blocks on demand as the viewport moves, caches a bounded number of blocks, and evicts the rest. Very large remote datasets can then be scrolled with constant memory usage.',
  expectedBehavior: 'Scrolling loads blocks of 100; at most 4 stay cached.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createBlockCache',
      description: 'Loads fixed blocks on demand with LRU eviction.',
    },
    {
      kind: 'Method',
      name: 'ensure',
      description: 'Loads the blocks of a range.',
    },
    {
      kind: 'Method',
      name: 'getCachedBlocks',
      description: 'Blocks in memory.',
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
    type Row = (typeof pageRows)[number];
    const total = 10000;
    const cache = createBlockCache<Row>({
      blockSize: 100,
      maxBlocksInCache: 4,
      load: (start, end) =>
        Promise.resolve(
          Array.from({ length: end - start }, (_, i) => ({
            id: start + i + 1,
            subject: `Remote ${start + i + 1}`,
            owner: 'Server',
            amount: (start + i) % 900,
          })),
        ),
    });
    const view = () =>
      Array.from(
        { length: total },
        (_, i) =>
          cache.getRow(i) ?? {
            id: i + 1,
            subject: 'Loading',
            owner: '',
            amount: 0,
          },
      );
    const { demo } = mountPageDemo(target, { view: { getRows: view } });
    const blocks = demo.output('Cached blocks', '');
    const load = (first: number) =>
      void cache.ensure(first, first + 20).then(() => {
        blocks.textContent = cache.getCachedBlocks().join(', ');
        demo.refresh();
      });
    const scroller = demo.view.gridElement;
    scroller.addEventListener('scroll', () =>
      load(Math.floor(scroller.scrollTop / 34)),
    );
    demo.button('Jump to row 5000', () => {
      demo.view.scrollToRow(4999);
      load(4999);
    });
    load(0);
  },
} satisfies Example;
