import type { LayoutItem, LayoutOperation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  baseLayout,
  demoColumns,
  executeLayoutCommand,
  miniMap,
  type LayoutWorkerCommand,
  type LayoutWorkerResponse,
} from '../../lib/layout-demo.js';

const source = `// Works in Node, Web Workers and SSR: no DOM APIs.
const engine = createLayoutEngine({ columns: 12, layout });
engine.apply({ type: 'move', id: 'a', x: 4, y: 0 });
engine.getLayout(); // plain JSON, safe for postMessage
engine.validate(layout); // { valid, errors: [{ code, ids }] }`;

function draft(
  layout: readonly LayoutItem[],
  op: LayoutOperation,
): LayoutItem[] {
  switch (op.type) {
    case 'move':
      return layout.map((i) => (i.id === op.id ? { ...i, x: op.x, y: op.y } : i));
    case 'resize':
      return layout.map((i) => (i.id === op.id ? { ...i, w: op.w, h: op.h } : i));
    case 'add':
      return [...layout, op.item];
    case 'remove':
      return layout.filter((i) => i.id !== op.id);
    case 'setColumns':
      return [...layout];
  }
}

export default {
  featureId: 'DASH-A01-F24',
  title: 'Headless layout engine (DOM-free usage)',
  description:
    'The layout engine runs in a Web Worker or on the main thread. The returned JSON is rendered by a read-only grid.',
  expectedBehavior:
    'Operations are applied in the worker and the returned layout is rendered. Validation lists errors such as overlaps or out-of-bounds items without modifying the input.',
  status: 'experimental',
  controls: [
    {
      name: 'operation',
      label: 'Operation',
      type: 'select',
      default: 'move',
      options: ['move', 'resize', 'add', 'remove'].map((v) => ({
        value: v,
        label: v,
      })),
    },
    { name: 'id', label: 'Item id', type: 'text', default: 'a' },
    { name: 'x', label: 'x', type: 'number', default: 4, min: 0 },
    { name: 'y', label: 'y', type: 'number', default: 0, min: 0 },
    { name: 'w', label: 'w', type: 'number', default: 2, min: 1 },
    { name: 'h', label: 'h', type: 'number', default: 1, min: 1 },
    { name: 'worker', label: 'Run in worker', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createLayoutEngine',
      type: '(options) => LayoutEngine',
      description: 'Creates a DOM-free engine from columns, an initial layout and a collision config.',
    },
    {
      kind: 'Method',
      name: 'engine.apply',
      type: '(operation) => { layout, rejected? }',
      description: 'Applies move, resize, add, remove or setColumns.',
    },
    {
      kind: 'Method',
      name: 'engine.getLayout',
      type: '() => items',
      description: 'Returns a copy of the current layout.',
    },
    {
      kind: 'Method',
      name: 'engine.validate',
      type: '(layout) => { valid, errors }',
      description:
        'Error codes: invalid-columns, duplicate-id, invalid-geometry, out-of-bounds, overlap.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    let layout: LayoutItem[] = baseLayout.map((i) => ({ ...i }));
    let worker: Worker | undefined;
    let nextRequest = 0;
    const useWorker = () => values.worker === true && typeof Worker !== 'undefined';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const errors = doc.createElement('ul');
    errors.setAttribute('aria-label', 'Validation errors');
    const preview = doc.createElement('div');
    const json = doc.createElement('pre');

    const call = (
      command: Omit<LayoutWorkerCommand, 'requestId'>,
    ): Promise<LayoutWorkerResponse> => {
      const requestId = ++nextRequest;
      const full: LayoutWorkerCommand = { ...command, requestId };
      if (!useWorker()) return Promise.resolve(executeLayoutCommand(full));
      worker ??= new Worker(
        new URL('../../lib/layout-demo.worker.ts', import.meta.url),
        { type: 'module' },
      );
      const w = worker;
      return new Promise((resolve) => {
        const onMessage = (event: MessageEvent<LayoutWorkerResponse>) => {
          if (event.data.requestId !== requestId) return;
          w.removeEventListener('message', onMessage);
          resolve(event.data);
        };
        w.addEventListener('message', onMessage);
        w.addEventListener(
          'error',
          () => resolve({ requestId, type: 'error', message: 'Worker failed' }),
          { once: true },
        );
        w.postMessage(full);
      });
    };

    const operation = (): LayoutOperation => {
      const id = String(values.id);
      const n = (key: string) => Number(values[key]);
      switch (values.operation) {
        case 'move':
          return { type: 'move', id, x: n('x'), y: n('y') };
        case 'resize':
          return { type: 'resize', id, w: n('w'), h: n('h') };
        case 'add':
          return { type: 'add', item: { id, x: n('x'), y: n('y'), w: n('w'), h: n('h') } };
        default:
          return { type: 'remove', id };
      }
    };

    const draw = (message: string) => {
      status.textContent = message;
      preview.replaceChildren(miniMap(doc, layout, demoColumns, 'Layout preview'));
      json.textContent = JSON.stringify(layout, null, 2);
    };

    const apply = async () => {
      const where = useWorker() ? 'worker' : 'main thread';
      const res = await call({
        type: 'run',
        columns: demoColumns,
        layout,
        operations: [operation()],
      });
      if (res.type === 'layout') {
        layout = res.layout;
        errors.replaceChildren();
        draw(`Applied in ${where}; hash ${res.hash}`);
      } else if (res.type === 'error') draw(`Error: ${res.message}`);
    };

    const validate = async () => {
      const res = await call({
        type: 'validate',
        columns: demoColumns,
        layout: draft(layout, operation()),
        operations: [],
      });
      if (res.type === 'validation') {
        errors.replaceChildren(
          ...res.validation.errors.map((e) => {
            const li = doc.createElement('li');
            li.textContent = `${e.code}: ${e.ids.join(', ') || '-'}`;
            return li;
          }),
        );
        status.textContent = res.validation.valid
          ? 'Draft layout is valid'
          : `Draft layout has ${res.validation.errors.length} error(s)`;
      } else if (res.type === 'error') status.textContent = `Error: ${res.message}`;
    };

    target.append(
      action(doc, 'Apply operation', () => {
        void apply();
      }),
      action(doc, 'Validate draft', () => {
        void validate();
      }),
      action(doc, 'Reset', () => {
        layout = baseLayout.map((i) => ({ ...i }));
        errors.replaceChildren();
        draw('Reset');
      }),
      status,
      errors,
      preview,
      json,
    );
    draw('Ready');
  },
} satisfies Example;