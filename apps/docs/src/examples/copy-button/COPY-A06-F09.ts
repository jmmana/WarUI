import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F09',
    title: 'Typography and number styling',
    description:
      'Controls font family, size scale (fontScale), weight and tabular figures (--war-copy-button-numeric) for labels and counters without overlapping icons.',
    expectedBehavior:
      'Change font, scale or tabular numerals: text updates cleanly and never overlaps the icon.',
    controls: [
      choice('font', 'Font family', 'system-ui, sans-serif', [
        'system-ui, sans-serif',
        'Georgia, serif',
        'ui-monospace, monospace',
      ]),
      choice('scale', 'Font scale', '1', ['0.85', '1', '1.25', '1.5']),
      toggle('tabular', 'Tabular figures', true),
    ],
    api: [
      {
        kind: 'cssprop',
        name: '--war-font-*',
        type: 'token',
        description: 'Base typography tokens inherited by WarCopyButton.',
      },
      {
        kind: 'function',
        name: 'fontScale(factor)',
        type: 'Record<string, string>',
        description: 'Scales --war-font-size-* rem tokens (0.5..3) while respecting user browser settings.',
      },
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy 123456', [
        ['value', '123456'],
        ['show-count', true],
        ['font-scale', String(state.scale)],
      ]);
      el.tokens = {
        '--war-copy-button-font-family': String(state.font),
        '--war-copy-button-numeric': state.tabular
          ? 'tabular-nums'
          : 'proportional-nums',
      };
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy 123456', [
      ['value', '123456'],
      ['show-count', true],
      ['font-scale', '1.25'],
    ]),
);
