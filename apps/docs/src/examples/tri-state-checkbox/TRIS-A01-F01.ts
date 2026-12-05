import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F01',
    title: 'Three-state model',
    description: 'Set each state and compare the glyph and state readout.',
    expectedBehavior: 'Set each state and compare the glyph and state readout.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'state, getState, setState',
        description: 'Set each state and compare the glyph and state readout.',
      },
    ],
  },
  (control, target, _values, refresh) => {
    for (const state of ['unchecked', 'indeterminate', 'checked'] as const) {
      action(target, state, () => {
        control.setState(state);
        refresh();
      });
    }
  },
);
