import { createGrid, type WindowResult } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
  type Person,
} from './_demo/index.js';

const source = `const debouncer = createScrollFetchDebouncer(api, {
  scrollFetchDebounceMs: 120,
  scrollVelocityThreshold: 1000,
  blockSize: 10,
  onFetchSkipped: ({ blockRanges }) => log(blockRanges),
});
scroller.addEventListener('scroll', () =>
  debouncer.scrollTo(first, first + 10),
);
// Keyboard paging is never delayed:
debouncer.scrollTo(first, first + 10, 'keyboard');`;

const TOTAL = 100000;
const PAGE = 10;
const STEPS = 60;

export default {
  featureId: 'GRID-A04-F15',
  title: 'Scroll-aware request debouncing',
  description:
    'Skip the blocks a fast scroll passes over and fetch only where the scroll settles.',
  expectedBehavior:
    'With a debounce of 120 ms a fling produces about 1-2 requests. With debounce 0 the counter shows dozens of requests and the log shows them being cancelled.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'scrollFetchDebounceMs',
      type: 'number',
      description: 'Wait after fast scrolling before fetching. 0 disables it.',
    },
    {
      kind: 'Option',
      name: 'scrollVelocityThreshold',
      type: 'number',
      description: 'Rows per second above which fetching is deferred.',
    },
    {
      kind: 'Event',
      name: 'fetchSkipped',
      type: '(info: FetchSkipped) => void',
      description: 'Reports the block ranges that were skipped.',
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
    const base = createPeople(500);
    const rowAt = (i: number): Person => ({
      ...(base[i % 500] as Person),
      id: i,
    });
    const view = createPeopleGrid(0, { rows: [] });
    const demo = mountGridDemo(target, {
      grid: view,
      label: 'People',
      selection: 'single',
      editable: [],
      height: 320,
    });
    const log = demo.log('Request log', 'Requests');
    const requests = demo.output('Request count', 'Requests: 0', 'Counters');
    const skippedOut = demo.output(
      'Skipped count',
      'Skipped windows: 0',
      'Counters',
    );

    let top = 0;
    let count = 0;
    let skipped = 0;
    let debounceMs = 120;
    let threshold = 1000;
    let timers: ReturnType<typeof setTimeout>[] = [];
    let remote = createGrid<Person>({ rows: [], columns: peopleColumns });
    let debouncer = createScrollFetchDebouncer(remote, {});

    const showPage = () => {
      if (view.isDisposed()) return;
      const rows: Person[] = [];
      for (let i = top; i < Math.min(top + PAGE, TOTAL); i++)
        rows.push(
          (!remote.isDisposed() ? remote.getRemoteRow(i) : undefined) ?? {
            ...rowAt(i),
            name: 'Loading…',
          },
        );
      view.setRows(rows);
    };
    const mount = () => {
      for (const t of timers) clearTimeout(t);
      timers = [];
      debouncer.dispose();
      if (!remote.isDisposed()) remote.dispose();
      log.clear();
      count = 0;
      skipped = 0;
      requests.value = 'Requests: 0';
      skippedOut.value = 'Skipped windows: 0';
      top = 0;
      const instance = createGrid<Person>({
        rows: [],
        columns: peopleColumns,
        batching: 'sync',
        rowModel: 'remote',
        blockSize: PAGE,
        remoteSource: {
          fetchWindow: (request) => {
            count++;
            requests.value = `Requests: ${count}`;
            log.add(
              `#${request.requestId}: startIndex ${request.startIndex}, endIndex ${request.endIndex}`,
            );
            return new Promise<WindowResult<Person>>((resolve) => {
              setTimeout(
                () =>
                  resolve({
                    rows: Array.from(
                      { length: request.endIndex - request.startIndex },
                      (_, i) => rowAt(request.startIndex + i),
                    ),
                    totalCount: TOTAL,
                  }),
                50,
              );
            });
          },
        },
      });
      remote = instance;
      instance.on('remoteWindowLoaded', showPage);
      instance.on('requestCancelled', (e) =>
        log.add(`#${e.requestId} cancelled (${e.reason})`),
      );
      debouncer = createScrollFetchDebouncer(instance, {
        scrollFetchDebounceMs: debounceMs,
        scrollVelocityThreshold: threshold,
        blockSize: PAGE,
        onFetchSkipped: () => {
          skipped++;
          skippedOut.value = `Skipped windows: ${skipped}`;
        },
      });
      showPage();
      debouncer.scrollTo(0, PAGE, 'programmatic');
    };
    const go = (to: number, source: 'scroll' | 'keyboard') => {
      top = Math.max(0, Math.min(TOTAL - PAGE, to));
      showPage();
      debouncer.scrollTo(top, top + PAGE, source);
    };

    demo.select(
      'Debounce (ms)',
      [
        ['0', '0'],
        ['120', '120'],
        ['500', '500'],
      ],
      (value) => {
        debounceMs = Number(value);
        mount();
      },
      '120',
    );
    demo.select(
      'Velocity threshold (rows/s)',
      [
        ['500', '500'],
        ['1000', '1000'],
        ['5000', '5000'],
      ],
      (value) => {
        threshold = Number(value);
        mount();
      },
      '1000',
    );
    demo.button('Simulate fling', () => {
      for (const t of timers) clearTimeout(t);
      timers = [];
      go(0, 'keyboard');
      for (let i = 1; i <= STEPS; i++)
        timers.push(
          setTimeout(
            () => go(Math.round((i * (TOTAL - PAGE)) / STEPS), 'scroll'),
            i * 8,
          ),
        );
    });
    demo.button('Page Down', () => go(top + PAGE, 'keyboard'));
    demo.button('Page Up', () => go(top - PAGE, 'keyboard'));
    mount();
  },
} satisfies Example;

import { createScrollFetchDebouncer } from '@warlockcode/warui-core';
