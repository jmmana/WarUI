import type { Example } from '../../lib/examples.js';
import {
  addButton,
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
  featureId: 'PROP-A01-F17',
  title: 'Observable store adapter',
  description:
    'store needs getSnapshot, subscribe and update; selector binds the grid to one part of it.',
  expectedBehavior:
    'Edits reach the store and the text below. Outside updates redraw the grid. Removing the grid unsubscribes.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'selector',
      label: 'Use selector',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'log',
      label: 'Log subscriptions',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.store = {\n  getSnapshot: () => state,\n  subscribe: (listener) => myStore.subscribe(listener),\n  update: (path, value) => myStore.set(path, value),\n};\ngrid.selector = 'layout';",
  ),
  async render(target, values) {
    const store = createStore({ layout: { x: 1, y: 2 }, title: 'Node' });
    let show = (_: string) => {};
    let listening = 0;
    const counted = {
      ...store,
      subscribe(listener: () => void) {
        listening += 1;
        const cancel = store.subscribe(listener);
        return () => {
          listening -= 1;
          cancel();
        };
      },
    };
    const draw = () =>
      show(
        `${JSON.stringify(store.getSnapshot())}${values['log'] ? `\nsubscriptions: ${listening}` : ''}`,
      );
    await renderPropertyGrid(target, {
      store: counted,
      selector: values['selector'] ? 'layout' : undefined,
    });
    addButton(target, 'Update store externally', () =>
      store.update(['layout', 'x'], Math.round(Math.random() * 100)),
    );
    show = addPanel(target, 'Store');
    store.subscribe(draw);
    draw();
  },
};

export default example;
