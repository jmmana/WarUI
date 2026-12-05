import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F01',
    title: 'Design tokens',
    description:
      'Every visual detail reads a documented --war-copy-button-* token with base-token defaults. Tokens cascade from the page, a theme region or one element without extra specificity.',
    expectedBehavior:
      'Change any token value below: the WarCopyButton restyles immediately.',
    controls: [
      textControl('background', '--war-copy-button-background', '#0f766e'),
      textControl('foreground', '--war-copy-button-foreground', '#ffffff'),
      choice('radius', '--war-copy-button-radius', '0.5rem', [
        '0',
        '0.25rem',
        '0.5rem',
        '9999px',
      ]),
      choice('shadow', '--war-copy-button-shadow', 'none', [
        'none',
        '0 2px 8px rgba(0, 0, 0, 0.2)',
      ]),
    ],
    api: [
      {
        kind: 'cssprop',
        name: '--war-copy-button-*',
        type: 'token',
        description:
          'Tokens for colour, spacing, radius, border width, typography and elevation.',
      },
      {
        kind: 'property',
        name: 'tokens',
        type: 'Record<string, string>',
        description: 'Per-instance custom property map applied without inline style attributes.',
      },
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy token', [
        ['value', 'WARUI-2026-TOKEN'],
      ]);
      el.tokens = {
        '--war-copy-button-background': String(state.background),
        '--war-copy-button-foreground': String(state.foreground),
        '--war-copy-button-border': String(state.background),
        '--war-copy-button-radius': String(state.radius),
        '--war-copy-button-shadow': String(state.shadow),
      };
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy token', [['value', 'WARUI-2026-TOKEN']]),
);
