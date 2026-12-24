import { dataviewExample } from '../../lib/data-view-example.js';
import { createSelect, setTable } from '../../lib/data-view-state-demo.js';

const KEY = 'war-data-view-state:demo-f14';
/** A view saved by version 1, when the customer column was called `cust`. */
const OLD = {
  version: 1,
  state: { v: 1, sort: [{ field: 'cust', direction: 'desc' }], layout: { columns: [{ field: 'cust', width: '18rem' }] } },
};

export default dataviewExample({
  id: 'DATA-A12-F14',
  title: 'State Versioning and Migration',
  expected:
    'With the rename preset, the saved sort and width of the old "cust" column apply to "customer". Without it, "reset" drops the old view and "keep-compatible" applies what still fits.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, [
      { id: 1, customer: 'Acme', region: 'North' },
      { id: 2, customer: 'Zeta', region: 'South' },
    ]);
    const migrate = createSelect(element, 'Migrate', ['rename cust', 'none', 'throws']);
    const fallback = createSelect(element, 'On incompatible', ['reset', 'keep-compatible']);
    const rename = (old: unknown) =>
      JSON.parse(JSON.stringify(old).replaceAll('"cust"', '"customer"')) as never;
    for (const name of ['state-migrated', 'persist-error'])
      element.addEventListener(`war-${name}`, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    button('Load the version 1 view', () => {
      localStorage.setItem(KEY, JSON.stringify(OLD));
      const view = element.cloneNode() as typeof element;
      setTable(view, element.data as Record<string, unknown>[]);
      view.stateOptions = {
        persistence: {
          key: 'demo-f14',
          version: 2,
          columns: true,
          onIncompatible: fallback.value as 'reset' | 'keep-compatible',
          ...(migrate.value === 'none'
            ? {}
            : {
                migrate:
                  migrate.value === 'throws'
                    ? () => {
                        throw new Error('the migration failed');
                      }
                    : rename,
              }),
        },
      };
      for (const name of ['state-migrated', 'persist-error'])
        view.addEventListener(`war-${name}`, (event) =>
          log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
      element.replaceWith(view);
      element = view;
    });
    button('Clear persisted', () => void element.clearPersistedState());
  },
});
