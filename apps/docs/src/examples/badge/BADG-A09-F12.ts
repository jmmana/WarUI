import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F12',
  title: 'Visual regression and diagnostics',
  description:
    'referenceStates lists the states every screenshot and accessibility check should cover (use them in light and dark themes). diagnostics() returns the local timings, event log, warnings and state; warnings are kept only when diagnostics are on and nothing is ever sent anywhere.',
  expectedBehavior:
    'The gallery shows each reference state and the panel lists timings.',
  controls: [
    {
      name: 'state',
      label: 'Reference state',
      type: 'select',
      default: 'summarised',
      options: [
        { value: 'default', label: 'default' },
        { value: 'count', label: 'count' },
        { value: 'overflow', label: 'overflow' },
        { value: 'summarised', label: 'summarised' },
        { value: 'dot', label: 'dot' },
        { value: 'status', label: 'status' },
        { value: 'loading', label: 'loading' },
        { value: 'empty', label: 'empty' },
        { value: 'invalid', label: 'invalid' },
        { value: 'disabled', label: 'disabled' },
        { value: 'selected', label: 'selected' },
      ],
    },
    {
      name: 'theme',
      label: 'Theme',
      type: 'select',
      default: 'light',
      options: [
        { value: 'light', label: 'light' },
        { value: 'dark', label: 'dark' },
        { value: 'high-contrast', label: 'high-contrast' },
      ],
    },
  ],
  apiName: 'referenceStates, diagnostics()',
  label: '',
  attributes: (v) => [['theme', String(v.theme)]],
  setup: async (el, v) => {
    const Badge = el.constructor as typeof el.constructor & {
      referenceStates: readonly {
        id: string;
        props: Record<string, unknown>;
      }[];
    };
    const reference = Badge.referenceStates.find((item) => item.id === v.state);
    Object.assign(el, reference?.props ?? {});
    await el.updateComplete;
    const diag = el.diagnostics();
    el.dataset.report = `state: ${String(v.state)} (${el.health})\nrenders: ${diag.perf.renders}, budget: ${diag.perf.budgetMs} ms\nevents: ${diag.events.length}, warnings: ${diag.warnings.length}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['theme', 'dark']],
  sourceExtra:
    'WarBadge.referenceStates.forEach((state) => render(state.props));\nbadge.diagnostics();',
});
