import type { ChangeRecord } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

/** A tiny observable store, as an app could have its own. */
function createStore(initial: Record<string, unknown>) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update(path: readonly (string | number)[], value: unknown) {
      const next = structuredClone(state);
      let node: Record<string, unknown> = next;
      for (const key of path.slice(0, -1))
        node = node[key] as Record<string, unknown>;
      node[path.at(-1)!] = value;
      state = next;
      for (const listener of listeners) listener();
    },
  };
}

const example: Example = {
  featureId: 'PROP-A01-F18',
  title: 'Two grids on one store',
  description:
    'Grids bound to one store stay in step without echo; every change carries the changeOrigin of its grid.',
  expectedBehavior:
    'An edit in one grid shows in the other. Only the grid that made it emits it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'same',
      label: 'Same subtree in both',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'badges',
      label: 'Show change origin',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "left.store = right.store = store;\nleft.selector = 'layout';\nleft.changeOrigin = 'left';",
  ),
  async render(target, values) {
    const store = createStore({ layout: { x: 1, y: 2 }, style: 'solid' });
    let show = (_: string) => {};
    const origin = ({ changeOrigin }: ChangeRecord) =>
      values['badges'] ? ` (from ${changeOrigin})` : '';
    const left = await renderPropertyGrid(target, {
      store,
      selector: values['same'] ? undefined : 'layout',
      changeOrigin: 'left',
      label: 'Layout',
      onPropertyChange: (record) =>
        show(`left emitted ${record.path.join('.')}${origin(record)}`),
    });
    const right = target.ownerDocument.createElement('war-property-grid');
    Object.assign(right, {
      store,
      changeOrigin: 'right',
      label: 'Whole node',
      onPropertyChange: (record: ChangeRecord) =>
        show(`right emitted ${record.path.join('.')}${origin(record)}`),
    });
    left.after(right);
    await right.updateComplete;
    await right.expandAll();
    show = addPanel(target, 'Changes', true);
  },
};

export default example;
