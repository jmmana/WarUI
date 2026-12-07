import {
  createErrorOverlay,
  createGrid,
  createRowDataLoader,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(host) {
    const demo = mountGridDemo(host, { height: 260 });
    const api = createGrid<{ id: number }>({
      rows: [],
      columns: [{ id: 'id', field: 'id' }],
    });
    const loader = createRowDataLoader(api, {
      // Never settles, so the demo error is not cleared by a successful load.
      rowDataLoader: () => new Promise<{ id: number }[]>(() => undefined),
    });
    let failure = 'html';
    let debugMode = false;
    let max = 80;
    let release: (() => void) | undefined;
    const box = demo.box('Error overlay');
    const show = () => {
      release?.();
      const overlay = createErrorOverlay({
        loader,
        errorOptions: { maxMessageLength: max, debugMode },
        getErrorMessage: (e) =>
          e instanceof Error ? e.message : JSON.stringify(e),
      });
      // isEditing keeps focus on the toolbar control that changed the error.
      const unmount = overlay.mount(box, { isEditing: () => true });
      for (const button of box.querySelectorAll('button'))
        button.className = 'wgd-btn';
      overlay.showErrorOverlay(failures[failure]?.());
      release = () => {
        unmount();
        overlay.dispose();
      };
    };
    demo.select(
      'Failure type',
      Object.keys(failures).map((k) => [k, k] as const),
      (value) => {
        failure = value;
        show();
      },
    );
    demo.toggle('debugMode', debugMode, (on) => {
      debugMode = on;
      show();
    });
    demo.input(
      'Max message length',
      { type: 'number', value: '80', min: '10', max: '500' },
      (value) => {
        max = Number(value);
        show();
      },
    );
    show();
  },
} satisfies Example;
