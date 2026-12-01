import { createGrid, type WindowResult } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Row {
  id: number;
  name: string;
}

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

const TOTAL = 2000;
const BLOCK = 100;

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
    const max = doc.createElement('input');
    max.type = 'number';
    max.min = '2';
    max.max = '50';
    max.value = '5';
    const maxLabel = doc.createElement('label');
    maxLabel.append('Maximum cached blocks ', max);
    const policy = doc.createElement('select');
    policy.add(new Option('LRU', 'lru'));
    policy.add(new Option('Farthest from viewport', 'distance'));
    const policyLabel = doc.createElement('label');
    policyLabel.append('Eviction policy ', policy);
    const protect = doc.createElement('input');
    protect.type = 'checkbox';
    const protectLabel = doc.createElement('label');
    protectLabel.append(protect, ' Protect block containing focused cell');
    const strip = doc.createElement('ul');
    strip.setAttribute('aria-label', 'Block cache');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Eviction log');

    let grid = createGrid<Row>({ rows: [], columns: [] });
    let current = 0;
    let seen = new Set<number>();
    let evictedBlocks = new Set<number>();

    const refresh = () => {
      const states = new Map(
        grid.getCacheState().blocks.map((b) => [b.index, b.state]),
      );
      const items: HTMLElement[] = [];
      for (const index of [...seen].sort((a, b) => a - b)) {
        const li = doc.createElement('li');
        const state =
          states.get(index) ??
          (evictedBlocks.has(index) ? 'evicted' : 'loading');
        li.textContent = `Block ${index}: ${state}`;
        li.style.color = state === 'loaded' ? 'green' : 'gray';
        items.push(li);
      }
      strip.replaceChildren(...items);
    };
    const go = (block: number) => {
      current = Math.max(0, Math.min(block, TOTAL / BLOCK - 1));
      seen.add(current);
      grid.requestWindow(current * BLOCK, current * BLOCK + 10);
      refresh();
    };
    const mount = () => {
      grid.dispose();
      const limit = Math.max(2, Math.min(50, Number(max.value) || 5));
      grid = createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id' },
          { id: 'name', field: 'name' },
        ],
        batching: 'sync',
        rowModel: 'remote',
        blockSize: BLOCK,
        maxCachedBlocks: limit,
        evictionPolicy: policy.value as 'lru' | 'distance',
        protectBlock: (info) => protect.checked && info.index === 0,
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
      seen = new Set();
      evictedBlocks = new Set();
      log.replaceChildren();
      grid.on('blockEvicted', (e) => {
        evictedBlocks.add(e.index);
        const li = doc.createElement('li');
        li.textContent = `Block ${e.index} evicted (${e.policy})`;
        log.append(li);
        refresh();
      });
      grid.on('remoteWindowLoaded', refresh);
      go(0);
    };
    max.addEventListener('change', mount);
    policy.addEventListener('change', mount);
    target.append(
      maxLabel,
      policyLabel,
      protectLabel,
      action(doc, 'Next block', () => go(current + 1)),
      action(doc, 'Go to block 0', () => go(0)),
      strip,
      log,
    );
    mount();
  },
} satisfies Example;
