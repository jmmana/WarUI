import { createHistoryEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const history = createHistoryEngine({ limit: 20 });
history.register('cell.set', { undo: ({ id, from }) => set(id, from), redo: ({ id, to }) => set(id, to) });
history.batch(() => cells.forEach((id) => edit(id)));  // one entry
history.undo();  // reverts all cells together
history.handleKeydown(event); // Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z`;

export default {
  featureId: 'GRID-A01-F18',
  title: 'History engine boundary (undo/redo)',
  description:
    'A bounded undo stack of batch-grouped commands whose inverses engines register.',
  expectedBehavior:
    'Each edit or bulk fill appears as one stack entry. Undo and redo restore exact prior values. Exceeding the limit drops the oldest entry.',
  controls: [
    {
      name: 'limit',
      label: 'History limit',
      type: 'number',
      default: 10,
      min: 0,
      max: 50,
    },
    {
      name: 'includeQuery',
      label: 'Include sort in history',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createHistoryEngine',
      description: 'Creates the history engine.',
    },
    {
      kind: 'Method',
      name: 'register',
      description: 'Registers the inverse for a command type.',
    },
    { kind: 'Method', name: 'undo', description: 'Reverts the latest entry.' },
    {
      kind: 'Method',
      name: 'redo',
      description: 'Reapplies the latest undone entry.',
    },
    {
      kind: 'Method',
      name: 'historyCheckpoint',
      description: 'Closes the current entry.',
    },
    {
      kind: 'Event',
      name: 'history:changed',
      description: 'Fires with canUndo, canRedo and an announcement.',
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
    const history = createHistoryEngine({
      limit: Number(values.limit ?? 10),
      includeQuery: Boolean(values.includeQuery),
    });
    const cells = [1, 2, 3, 4, 5].map(() => 0);
    let ascending = true;
    history.register<{ index: number; from: number; to: number }>('cell.set', {
      undo: ({ index, from }) => void (cells[index] = from),
      redo: ({ index, to }) => void (cells[index] = to),
    });
    history.register<{ from: boolean }>('sort', {
      category: 'query',
      undo: ({ from }) => void (ascending = from),
      redo: ({ from }) => void (ascending = !from),
    });
    const view = doc.createElement('pre');
    const stack = doc.createElement('ol');
    stack.setAttribute('aria-label', 'History stack');
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    const render = () => {
      const shown = ascending ? cells : [...cells].reverse();
      view.textContent = shown.join('  ');
      stack.replaceChildren(
        ...history.getEntries().map((entry) => {
          const li = doc.createElement('li');
          li.textContent = `${entry.commands} command(s)`;
          return li;
        }),
      );
    };
    history.on((change) => {
      if (change.announcement) live.textContent = change.announcement;
      render();
    });
    const edit = (index: number, to: number) => {
      const from = cells[index] ?? 0;
      cells[index] = to;
      history.record('cell.set', { index, from, to });
    };
    target.addEventListener('keydown', (event) => {
      if (history.handleKeydown(event)) event.preventDefault();
    });
    target.append(
      action(doc, 'Edit cell 1', () => edit(0, (cells[0] ?? 0) + 1)),
      action(doc, 'Bulk fill column', () =>
        history.batch(() => cells.forEach((_, i) => edit(i, 7))),
      ),
      action(doc, 'Toggle sort', () => {
        ascending = !ascending;
        history.record('sort', { from: !ascending });
        render();
      }),
      action(doc, 'Undo', () => history.undo()),
      action(doc, 'Redo', () => history.redo()),
      view,
      stack,
      live,
    );
    render();
  },
} satisfies Example;
