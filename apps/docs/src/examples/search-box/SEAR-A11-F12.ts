import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A11-F12',
  'Visual regression and diagnostics',
  'Reference states and local configuration checks.',
  {
    attributes: [
      ['label', 'Search'],
      ['currency', 'euro'],
    ],
    actions: [
      [
        'Next reference state',
        async (box) => {
          const { searchBoxReferenceStates: states } =
            await import('@warlockcode/warui');
          const next = Number(box.dataset.state_index ?? -1) + 1;
          const state = states[next % states.length]!;
          box.dataset.state_index = String(next);
          box.dataset.shown = state.name;
          Object.assign(
            box,
            {
              value: '',
              loading: false,
              error: '',
              disabled: false,
              resultCount: undefined,
            },
            state.props,
          );
        },
      ],
    ],
    readout: (box) =>
      `state: ${box.dataset.shown ?? 'initial'}\ndiagnostics: ${box.diagnostics().join(' ') || 'no problems'}`,
  },
);
