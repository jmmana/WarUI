import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F19',
  'State query methods',
  'Read value, query, active and selected options.',
  {
    options: plain,
    attributes: [['searchable', true]],
    actions: { read: (el) => undefined, 'search mi': (el) => el.search('mi') },
    state: (el) =>
      `query: ${String((el.getQuery as (...a: unknown[]) => unknown).call(el))} · active: ${JSON.stringify((el.getActiveOption as (...a: unknown[]) => unknown).call(el))} · selected: ${JSON.stringify((el.getSelectedOptions as (...a: unknown[]) => unknown).call(el))}`,
  },
);
