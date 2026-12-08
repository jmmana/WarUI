import { createGrid, type WindowResult } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  blockSize: 10,
  prefetchBlocks: 1,
  prefetchDirectionAware: true,
  onPrefetchIssued: ({ blockIndex, direction }) => log(blockIndex, direction),
  remoteSource: {
    fetchWindow: ({ startIndex, endIndex, priority, signal }) =>
      fetchRows(startIndex, endIndex, { priority, signal }),
  },
});
api.requestWindow(0, 10);`;

const TOTAL = 500;
const PAGE = 10;

const placeholder = (id: number): Person => ({
  id,
  name: 'Loading…',
  age: 0,
  gender: 'female',
  company: '',
  email: '',
  phone: '',
  registered: '',
  address: '',
  balance: 0,
  active: false,
});

export default {
  featureId: 'GRID-A04-F06',
  title: 'Prefetch and overscan blocks',
  description:
    'Fetch blocks ahead of the viewport in the direction of scroll, with visible requests taking priority.',
  expectedBehavior:
    'Paging down issues prefetch requests for the blocks below, labelled prefetch in the request log. With prefetch set to 0 only visible requests appear. Reversing direction moves prefetch upward.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'prefetchBlocks',
      type: 'number',
      description: 'Blocks fetched ahead of the viewport. 0 turns it off.',
    },
    {
      kind: 'Option',
      name: 'prefetchDirectionAware',
      type: 'boolean',
      description: 'Prefetch follows the scroll direction.',
    },
    {
      kind: 'Property',
      name: 'WindowRequest.priority',
      type: "'visible' | 'prefetch'",
      description: 'Priority of a block request.',
    },
    {
      kind: 'Option',
      name: 'onPrefetchIssued',
      type: '(info: PrefetchIssued) => void',
      description: 'Called for every prefetch request.',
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
    const data = createPeople(TOTAL);
    const view = createPeopleGrid(0, { rows: [] });
    const demo = mountGridDemo(target, {
      grid: view,
      label: 'People',
      selection: 'single',
      editable: [],
      height: 360,
    });
    const log = demo.log('Request log', 'Requests');
    const count = demo.output(
      'Prefetch count',
      'Prefetch requests: 0',
      'Prefetch',
    );

    let prefetchBlocks = 1;
    let aware = true;
    let latency = 600;
    let top = 0;
    let issued = 0;
    let remote = createGrid<Person>({ rows: [], columns: peopleColumns });

    const showPage = () => {
      const rows: Person[] = [];
      for (let i = top; i < Math.min(top + PAGE, TOTAL); i++)
        rows.push(
          remote.isDisposed()
            ? placeholder(i)
            : (remote.getRemoteRow(i) ?? placeholder(i)),
        );
      if (!view.isDisposed()) view.setRows(rows);
    };
    const mount = () => {
      if (!remote.isDisposed()) remote.dispose();
      log.clear();
      issued = 0;
      count.value = 'Prefetch requests: 0';
      top = 0;
      const instance = createGrid<Person>({
        rows: [],
        columns: peopleColumns,
        batching: 'sync',
        rowModel: 'remote',
        blockSize: PAGE,
        prefetchBlocks,
        prefetchDirectionAware: aware,
        onPrefetchIssued: () => {
          issued++;
          count.value = `Prefetch requests: ${issued}`;
        },
        remoteSource: {
          fetchWindow: (request) => {
            log.add(
              `#${request.requestId} ${request.priority ?? 'visible'}: startIndex ${request.startIndex}, endIndex ${request.endIndex}`,
            );
            return new Promise<WindowResult<Person>>((resolve) => {
              setTimeout(
                () =>
                  resolve({
                    rows: data.slice(request.startIndex, request.endIndex),
                    totalCount: TOTAL,
                  }),
                latency,
              );
            });
          },
        },
      });
      remote = instance;
      instance.on('remoteWindowLoaded', showPage);
      showPage();
      instance.requestWindow(top, top + PAGE);
    };
    const move = (delta: number) => {
      top = Math.max(0, Math.min(TOTAL - PAGE, top + delta));
      showPage();
      remote.requestWindow(top, top + PAGE);
    };

    demo.select(
      'Prefetch blocks',
      [0, 1, 2, 3, 4, 5].map((n) => [String(n), String(n)] as const),
      (value) => {
        prefetchBlocks = Number(value);
        mount();
      },
      '1',
    );
    demo.toggle('Direction aware', true, (on) => {
      aware = on;
      mount();
    });
    demo.select(
      'Latency (ms)',
      [
        ['0', '0'],
        ['200', '200'],
        ['600', '600'],
      ],
      (value) => {
        latency = Number(value);
        mount();
      },
      '600',
    );
    demo.button('Page Down', () => move(PAGE));
    demo.button('Page Up', () => move(-PAGE));
    mount();
  },
} satisfies Example;
