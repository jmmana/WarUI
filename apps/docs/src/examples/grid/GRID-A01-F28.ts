import { createGrid, INSTANCE_ATTRIBUTE } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const grid = createGrid({ rows, columns, inputTarget: hostElement });
hostElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
grid.setInputTarget(otherElement); // rebinds; the focused cell is preserved
grid.dispose();                    // removes the handlers`;

interface Row {
  id: string;
}

export default {
  featureId: 'GRID-A01-F28',
  title: 'Container-scoped input routing',
  description:
    'The host passes an explicit event target; the grid binds handlers only while mounted and scopes input to its own instance.',
  expectedBehavior:
    'ArrowDown dispatched inside the configured container advances one row. The same key dispatched inside the sibling grid leaves this grid unchanged. After unmounting, the key does nothing.',
  controls: [
    {
      name: 'target',
      label: 'Dispatch on',
      type: 'select',
      default: 'this',
      options: [
        { value: 'this', label: 'This grid container' },
        { value: 'sibling', label: 'Sibling grid container' },
      ],
    },
    { name: 'mounted', label: 'Mounted', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Option',
      name: 'inputTarget',
      description: 'Event target that routes input to the grid.',
    },
    {
      kind: 'Option',
      name: 'onInputTargetChange',
      description: 'Called when the target is replaced.',
    },
    {
      kind: 'Method',
      name: 'setInputTarget',
      description: 'Rebinds or unbinds the target.',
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
    const rows: Row[] = ['Row 1', 'Row 2', 'Row 3', 'Row 4'].map((id) => ({
      id,
    }));
    const hosts: HTMLElement[] = [];
    const apis = ['this', 'sibling'].map((name, index) => {
      const host = doc.createElement('div');
      host.setAttribute('role', 'group');
      host.setAttribute(
        'aria-label',
        `${name === 'this' ? 'This' : 'Sibling'} grid`,
      );
      host.setAttribute(INSTANCE_ATTRIBUTE, `f28-${name}`);
      host.tabIndex = index === 0 ? 0 : -1;
      hosts.push(host);
      return createGrid<Row>({
        batching: 'sync',
        rows,
        getRowId: (row) => row.id,
        columns: [{ id: 'id', field: 'id' }],
        instanceId: `f28-${name}-${Math.random().toString(36).slice(2)}`,
        inputTarget: host,
      });
    });
    // The instance attribute must equal the grid's id for scoping.
    apis.forEach((api, index) =>
      hosts[index]?.setAttribute(INSTANCE_ATTRIBUTE, api.getInstanceId()),
    );
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const paint = () => {
      const [a, b] = apis;
      status.textContent = `This grid focus: ${a?.getFocusedCell()?.rowId ?? 'none'}; sibling focus: ${b?.getFocusedCell()?.rowId ?? 'none'}`;
      hosts.forEach((host, index) => {
        host.replaceChildren(
          ...rows.map((row) => {
            const line = doc.createElement('div');
            line.textContent = row.id;
            if (apis[index]?.getFocusedCell()?.rowId === row.id)
              line.setAttribute('aria-current', 'true');
            return line;
          }),
        );
      });
    };
    apis.forEach((api) => api.on('focus:changed', paint));
    apis.forEach((api) => api.focusCell('Row 1', 'id'));
    if (values.mounted === false) apis[0]?.setInputTarget(undefined);
    target.append(
      action(doc, 'Dispatch ArrowDown', () => {
        const host = values.target === 'sibling' ? hosts[1] : hosts[0];
        host?.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowDown',
            bubbles: true,
            composed: true,
          }),
        );
        paint();
      }),
      status,
      ...hosts,
    );
    paint();
  },
} satisfies Example;
