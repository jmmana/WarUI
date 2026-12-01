import { createLayoutEngine, layoutHash } from '@warlockcode/warui-core';
import type { LayoutOperation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { baseLayout, demoColumns, miniMap } from '../../lib/layout-demo.js';

const source = `const engine = createLayoutEngine({ columns: 12, layout });
engine.on('layoutChange', (change) => log(change.operations));

// One transaction: one layoutChange event, atomic rollback.
engine.batch(() => {
  for (const op of template) engine.apply(op);
});

// Explicit form. Nested calls flatten into the outermost transaction.
engine.beginTransaction();
engine.apply(op);
engine.rollback(); // or engine.commit()

// An exception inside batch(fn) rolls back and is rethrown.
// A transaction does not span an async boundary (a warning is emitted).`;

const templateOperations: LayoutOperation[] = [
  { type: 'remove', id: 'c' },
  { type: 'add', item: { id: 't1', x: 8, y: 0, w: 4, h: 1 } },
  { type: 'remove', id: 'e' },
  { type: 'add', item: { id: 't2', x: 10, y: 1, w: 2, h: 1 } },
  { type: 'remove', id: 'h' },
  { type: 'add', item: { id: 't3', x: 8, y: 3, w: 2, h: 1 } },
  { type: 'add', item: { id: 't4', x: 10, y: 3, w: 2, h: 1 } },
  { type: 'add', item: { id: 't5', x: 0, y: 3, w: 4, h: 1 } },
];

export default {
  featureId: 'DASH-A01-F25',
  title: 'Batched transactions and single-pass resolution',
  description:
    'An apply-template action adds five widgets and removes three, run batched or unbatched, with an event log.',
  expectedBehavior:
    'The batched run logs one layoutChange event, while the unbatched run logs one per operation (eight). With forced failure, the batched run rolls back and restores the exact prior layout.',
  status: 'experimental',
  controls: [
    {
      name: 'fail',
      label: 'Force failure mid-transaction',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'engine.batch',
      type: '(fn) => result',
      description:
        'Runs fn as one transaction. Rolls back and rethrows on exception. Nested calls flatten.',
    },
    {
      kind: 'Method',
      name: 'engine.beginTransaction',
      type: '() => void',
      description: 'Opens a transaction, or deepens a nested one.',
    },
    {
      kind: 'Method',
      name: 'engine.commit',
      type: '() => void',
      description: 'Publishes one layoutChange when the outermost transaction commits.',
    },
    {
      kind: 'Method',
      name: 'engine.rollback',
      type: '() => void',
      description: 'Restores the pre-transaction layout and ends the whole transaction.',
    },
    {
      kind: 'Method',
      name: "engine.on('layoutChange', listener)",
      type: '({ layout, operations }) => void',
      description: 'Fires once per committed transaction, or once per unbatched operation.',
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
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Event log');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const preview = doc.createElement('div');
    preview.append(miniMap(doc, baseLayout, demoColumns, 'Default layout'));

    const run = (batched: boolean) => {
      const engine = createLayoutEngine({ columns: demoColumns, layout: baseLayout });
      const before = layoutHash(engine.getLayout());
      let events = 0;
      log.replaceChildren();
      const write = (text: string) => {
        const li = doc.createElement('li');
        li.textContent = text;
        log.append(li);
      };
      engine.on('layoutChange', (change) => {
        events += 1;
        write(`layoutChange ${events}: ${change.operations} operation(s)`);
      });
      const applyAll = () => {
        templateOperations.forEach((operation, n) => {
          if (values.fail === true && n === 4) throw new Error('Forced failure');
          engine.apply(operation);
        });
      };
      let failure: string | undefined;
      try {
        if (batched) engine.batch(applyAll);
        else applyAll();
      } catch (error) {
        failure = error instanceof Error ? error.message : String(error);
        write(`Error: ${failure}`);
      }
      const after = layoutHash(engine.getLayout());
      const mode = batched ? 'Batched' : 'Unbatched';
      status.textContent =
        failure === undefined
          ? `${mode} run: ${events} layoutChange event(s).`
          : batched
            ? `Rolled back after "${failure}": ${events} layoutChange event(s); layout ${after === before ? 'identical to' : 'different from'} the original.`
            : `Unbatched run failed after "${failure}": ${events} layoutChange event(s); the layout keeps the partial changes.`;
      preview.replaceChildren(
        miniMap(doc, engine.getLayout(), demoColumns, 'Layout after run'),
      );
    };

    target.append(
      action(doc, 'Apply template (batched)', () => run(true)),
      action(doc, 'Apply template (unbatched)', () => run(false)),
      status,
      log,
      preview,
    );
  },
} satisfies Example;