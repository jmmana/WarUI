import {
  createErrorOverlay,
  createGrid,
  createRowDataLoader,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `createErrorOverlay({ loader, errorOptions: { maxMessageLength: 120, debugMode: false } });`;
const failures: Record<string, () => unknown> = {
  html: () =>
    new Error(
      '<html><body><script>alert(1)</script><h1>502 Bad Gateway</h1></body></html>',
    ),
  json: () => ({ message: '{"error":"relation \\"users\\" does not exist"}' }),
  timeout: () => new Error('Request timed out after 30000 ms'),
  huge: () => new Error('x'.repeat(5000)),
};

export default {
  featureId: 'GRID-A29-F18',
  title: 'Safe error and diagnostic messages',
  description:
    'Error text is plain, capped and free of stack traces unless debugMode is on.',
  expectedBehavior:
    'The overlay shows an escaped, truncated message. debugMode adds a collapsible details region, still escaped.',
  controls: [
    {
      name: 'failure',
      label: 'Failure type',
      type: 'select',
      default: 'html',
      options: Object.keys(failures).map((k) => ({ label: k, value: k })),
    },
    { name: 'debug', label: 'debugMode', type: 'checkbox', default: false },
    {
      name: 'max',
      label: 'Max message length',
      type: 'number',
      default: 80,
      min: 10,
      max: 500,
    },
  ],
  api: [
    { kind: 'Method', name: 'createErrorOverlay' },
    { kind: 'Method', name: 'formatGridError' },
    { kind: 'Property', name: 'errorOptions.maxMessageLength' },
    { kind: 'Property', name: 'errorOptions.debugMode' },
    { kind: 'Property', name: 'errorOverlayFormatter' },
    { kind: 'Property', name: 'onDataError' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const api = createGrid<{ id: number }>({
      rows: [],
      columns: [{ id: 'id', field: 'id' }],
    });
    const loader = createRowDataLoader(api, {
      // Never settles, so the demo error is not cleared by a successful load.
      rowDataLoader: () => new Promise<{ id: number }[]>(() => undefined),
    });
    const overlay = createErrorOverlay({
      loader,
      errorOptions: {
        maxMessageLength: Number(values.max),
        debugMode: values.debug === true,
      },
      getErrorMessage: (e) =>
        e instanceof Error ? e.message : JSON.stringify(e),
    });
    overlay.mount(host);
    overlay.showErrorOverlay(failures[String(values.failure)]?.());
  },
} satisfies Example;
