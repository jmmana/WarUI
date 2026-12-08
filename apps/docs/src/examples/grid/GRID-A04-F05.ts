import { createGrid, type WindowResult } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

interface Row {
  id: number;
  name: string;
}

const TOTAL = 2000;
const BLOCK = 100;

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  blockSize: 100,
  maxCachedBlocks: 5,
  evictionPolicy: 'lru',
  protectBlock: (block) => block.index === focusedBlock,
  remoteSource: { fetchWindow },
});
api.on('blockEvicted', ({ index }) => log(\`Block \${index} evicted\`));
console.log(api.getCacheState().blocks);`;

export default {
  featureId: 'GRID-A04-F05',
  title: 'Block cache with LRU eviction',
  description:
    'Bound the loaded blocks of a remote grid and watch old blocks get evicted.',
  expectedBehavior:
    'Loaded blocks are listed as loaded. Moving past the limit evicts the least recently used unprotected block and logs blockEvicted. Returning to it refetches it.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'maxCachedBlocks',
      description: 'Maximum unprotected loaded blocks.',
    },
    {
      kind: 'Option',
      name: 'evictionPolicy',
      description: "'lru' or 'distance'.",
    },
    {
      kind: 'Option',
      name: 'protectBlock',
      description: 'Returns true to keep a block cached.',
    },
    {
      kind: 'Event',
      name: 'blockEvicted',
      description: 'Fires when a block is evicted.',
    },
    {
      kind: 'Method',
      name: 'getCacheState',
      description: 'Lists blocks with index, state and lastAccess.',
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
    const doc = target.ownerDocument;
    let limit = 5;
    let policy: 'lru' | 'distance' = 'lru';
    let protect = false;
    let current = 0;
    let quietUntil = 0;
    const seen = new Set<number>();
    const evicted = new Set<number>();
    let onEvicted: (line: string) => void = () => undefined;
    let onChange: () => void = () => undefined;
    const build = () => {
      const grid = createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id', header: 'Id' },
          { id: 'name', field: 'name', header: 'Name', width: 220 },
        ],
        batching: 'sync',
        rowModel: 'remote',
        blockSize: BLOCK,
        maxCachedBlocks: limit,
        evictionPolicy: policy,
        protectBlock: (info) => protect && info.index === 0,
        remoteSource: {
          fetchWindow: (request): WindowResult<Row> => ({
            rows: Array.from(
              {
                length: Math.max(
                  0,
                  Math.min(request.endIndex, TOTAL) - request.startIndex,
                ),
              },
              (_, i) => ({
                id: request.startIndex + i + 1,
                name: `Item ${request.startIndex + i + 1}`,
              }),
            ),
            totalCount: TOTAL,
          }),
        },
      });
      grid.on('blockEvicted', (e) => {
        evicted.add(e.index);
        onEvicted(`Block ${e.index} evicted (${e.policy})`);
        onChange();
      });
      grid.on('remoteWindowLoaded', () => onChange());
      return grid;
    };
    let grid = build();
    const request = (block: number) => {
      current = Math.max(0, Math.min(block, TOTAL / BLOCK - 1));
      seen.add(current);
      grid.requestWindow(current * BLOCK, current * BLOCK + 10);
      onChange();
    };
    const remote = mountRemoteDemo(target, grid, {
      label: 'Cached items',
      hideStatus: true,
      height: 300,
      // The buttons request their own block; only manual scrolling loads here.
      request: (_grid, top) => {
        if (Date.now() >= quietUntil) request(Math.floor((top + 3) / BLOCK));
      },
    });
    const { demo } = remote;
    const strip = doc.createElement('ul');
    strip.setAttribute('aria-label', 'Block cache');
    demo.box('Cached blocks').append(strip);
    const log = demo.log('Eviction log', 'Evictions');
    onEvicted = (line) => log.add(line);
    onChange = () => {
      const states = new Map(
        grid.getCacheState().blocks.map((b) => [b.index, b.state]),
      );
      strip.replaceChildren(
        ...[...seen]
          .sort((a, b) => a - b)
          .map((index) => {
            const item = doc.createElement('li');
            item.textContent = `Block ${index}: ${states.get(index) ?? (evicted.has(index) ? 'evicted' : 'loading')}`;
            return item;
          }),
      );
    };
    const go = (block: number) => {
      quietUntil = Date.now() + 300;
      request(block);
      remote.scrollTo(current * BLOCK);
    };
    const mount = () => {
      const previous = grid;
      seen.clear();
      evicted.clear();
      log.clear();
      quietUntil = Date.now() + 300;
      grid = build();
      remote.useGrid(grid);
      previous.dispose();
      go(0);
    };
    const max = demo.input(
      'Maximum cached blocks',
      { type: 'number', min: '2', max: '50', value: String(limit) },
      () => undefined,
    );
    max.addEventListener('change', () => {
      limit = Math.max(2, Math.min(50, Number(max.value) || 5));
      mount();
    });
    demo.select(
      'Eviction policy',
      [
        ['lru', 'LRU'],
        ['distance', 'Farthest from viewport'],
      ],
      (value) => {
        policy = value as typeof policy;
        mount();
      },
    );
    demo.toggle('Protect block containing focused cell', protect, (on) => {
      protect = on;
    });
    demo.button('Next block', () => go(current + 1));
    demo.button('Go to block 0', () => go(0));
    go(0);
  },
} satisfies Example;
