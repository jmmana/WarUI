import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F02',
    title: 'Fallback via selection',
    description:
      'Uses a selection-based fallback when the modern clipboard is unavailable and reports which method succeeded.',
    expectedBehavior:
      'Switch fallback mode between auto, selection, and none, then click Copy to inspect the reported method (clipboard vs legacy).',
    controls: [
      choice('fallback', 'Fallback mode', 'selection', [
        'auto',
        'selection',
        'none',
      ]),
    ],
    render(target, state) {
      const mode = String(state.fallback);
      copyButton(target, 'Copy with fallback', [
        ['value', 'FALLBACK-DEMO-2026'],
        ['fallback', mode],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy with fallback', [
      ['value', 'FALLBACK-DEMO-2026'],
      ['fallback', 'selection'],
    ]),
);
