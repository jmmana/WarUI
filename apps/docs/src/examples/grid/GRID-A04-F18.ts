import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({
  rowModel: 'remote',
  remoteSource,
  retry: {
    maxAttempts: 3,
    baseDelayMs: 200,
    maxDelayMs: 5000,
    jitter: true,
    isRetryable: (error) => error.status !== 400,
  },
  onRequestRetry: ({ attempt, delayMs }) => log(\`attempt \${attempt} in \${delayMs}ms\`),
});`;

export default {
  featureId: 'GRID-A04-F18',
  title: 'Automatic retry with exponential backoff',
  description:
    'Failed remote requests are retried with growing delays and optional jitter. The source decides which errors are retryable.',
  expectedBehavior:
    'Failed requests are retried with growing delays, shown in the log as "attempt 2 in 100ms". 400 errors are not retried and go straight to the error state.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'retry.maxAttempts',
      description: 'Retries after the first try. 0 disables retry.',
    },
    {
      kind: 'Option',
      name: 'retry.baseDelayMs',
      description: 'Base of the exponential delay.',
    },
    {
      kind: 'Option',
      name: 'retry.maxDelayMs',
      description: 'Upper bound of a single delay.',
    },
    {
      kind: 'Option',
      name: 'retry.jitter',
      description: 'Randomizes each delay between half and all of it.',
    },
    {
      kind: 'Option',
      name: 'retry.isRetryable',
      description: 'Decides per error whether to retry.',
    },
    {
      kind: 'Option',
      name: 'onRequestRetry',
      description: 'Called with attempt and delayMs before each wait.',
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
    const all = createPeople(500);
    const shown = createPeopleGrid(0);
    const demo = mountGridDemo(target, { grid: shown });
    let rate = 30;
    let maxAttempts = 3;
    let jitter = true;
    let kind = 'network';
    let remote: GridApi<Person> | undefined;
    let attempts = 0;

    demo.input(
      'Failure rate (%)',
      { type: 'number', min: '0', max: '100', value: String(rate) },
      (value) => {
        rate = Math.min(100, Math.max(0, Number(value) || 0));
      },
    );
    demo.input(
      'maxAttempts',
      { type: 'number', min: '0', max: '6', value: String(maxAttempts) },
      (value) => {
        maxAttempts = Math.min(6, Math.max(0, Math.floor(Number(value) || 0)));
      },
    );
    demo.toggle('Jitter', jitter, (on) => {
      jitter = on;
    });
    demo.select(
      'Error type',
      [
        ['network', 'Network'],
        ['500', 'HTTP 500'],
        ['400', 'HTTP 400'],
      ],
      (value) => {
        kind = value;
      },
      kind,
    );
    const result = demo.output('Load result', 'Not loaded', 'Result');
    const log = demo.log('Retry log', 'Retries');

    const makeError = (): Error =>
      kind === 'network'
        ? new TypeError('Network error')
        : Object.assign(new Error(`HTTP ${kind}`), { status: Number(kind) });

    demo.button(
      'Load rows',
      () => {
        remote?.dispose();
        log.clear();
        attempts = 0;
        shown.setRows([]);
        result.value = 'Loading…';
        const instance = createGrid<Person>({
          batching: 'sync',
          rows: [],
          columns: peopleColumns,
          rowModel: 'remote',
          remoteSource: {
            fetchWindow: (request) => {
              attempts++;
              if (Math.random() * 100 < rate)
                return Promise.reject(makeError());
              return Promise.resolve({
                rows: all.slice(request.startIndex, request.endIndex),
                totalCount: all.length,
              });
            },
          },
          retry: { maxAttempts, baseDelayMs: 50, maxDelayMs: 2000, jitter },
          onRequestRetry: ({ attempt, delayMs }) =>
            log.add(`attempt ${attempt} in ${Math.round(delayMs)}ms`),
        });
        remote = instance;
        instance.on('remoteWindowLoaded', ({ startIndex, endIndex }) => {
          const rows: Person[] = [];
          for (let i = startIndex; i < endIndex; i++) {
            const row = instance.getRemoteRow(i);
            if (row) rows.push(row);
          }
          shown.setRows(rows);
          result.value = `Loaded ${rows.length} rows`;
        });
        instance.on('remoteWindowFailed', ({ error }) => {
          const message =
            error instanceof Error ? error.message : String(error);
          result.value = `Failed after ${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}: ${message}`;
        });
        instance.requestWindow(0, 50);
      },
      { primary: true },
    );
  },
} satisfies Example;
