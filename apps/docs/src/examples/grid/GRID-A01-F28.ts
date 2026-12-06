import { INSTANCE_ATTRIBUTE } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const grid = createGrid({ rows, columns, inputTarget: hostElement });
hostElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
grid.setInputTarget(otherElement); // rebinds; the focused cell is preserved
grid.dispose();                    // removes the handlers`;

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
    const people = createPeople(30);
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
      return createPeopleGrid(30, {
        rows: people,
        instanceId: `f28-${name}-${Math.random().toString(36).slice(2)}`,
        inputTarget: host,
      });
    });
    // The instance attribute must equal the grid's id for scoping.
    apis.forEach((api, index) =>
      hosts[index]?.setAttribute(INSTANCE_ATTRIBUTE, api.getInstanceId()),
    );
    const [first, second] = apis;
    const [hostThis, hostSibling] = hosts;
    if (!first || !second || !hostThis || !hostSibling) return;

    // The core's logical focus is what the routed key moves: mark its row.
    const cellClass = (index: number) => (row: { id: number }) =>
      apis[index]?.getFocusedCell()?.rowId === String(row.id)
        ? 'f28-focused'
        : undefined;
    const style = doc.createElement('style');
    style.textContent =
      '.wgd .wgd-cell.f28-focused { font-weight: 700; box-shadow: inset 0 3px 0 var(--wgd-accent), inset 0 -3px 0 var(--wgd-accent); }';
    const demo = mountGridDemo(target, {
      grid: first,
      label: 'This grid rows',
      height: 220,
      cellClass: cellClass(0),
    });
    demo.root.prepend(style);
    // The host element that receives the routed key wraps the grid it routes to.
    demo.view.element.replaceWith(hostThis);
    hostThis.append(demo.view.element);
    const siblingView = mountGridView(hostSibling, second, {
      label: 'Sibling grid rows',
      height: 220,
      cellClass: cellClass(1),
    });
    const siblingBox = demo.box('Sibling grid');
    siblingBox.style.gridColumn = '1 / -1';
    siblingBox.append(hostSibling);
    const status = demo.output('Input routing status', '', 'Routing');
    const paint = () => {
      const [a, b] = apis;
      status.value = `This grid focus: ${a?.getFocusedCell()?.rowId ?? 'none'}; sibling focus: ${b?.getFocusedCell()?.rowId ?? 'none'}`;
      demo.refresh();
      siblingView.refresh();
    };
    apis.forEach((api) => api.on('focus:changed', paint));
    apis.forEach((api) => api.focusCell('0', 'id'));
    if (values.mounted === false) apis[0]?.setInputTarget(undefined);
    demo.button('Dispatch ArrowDown', () => {
      const host = values.target === 'sibling' ? hostSibling : hostThis;
      host.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          composed: true,
        }),
      );
      paint();
    });
    paint();
  },
} satisfies Example;
