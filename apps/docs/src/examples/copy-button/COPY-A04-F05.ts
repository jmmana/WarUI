import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F05',
    title: 'Confirm before copying',
    description:
      'Asks confirmation before copying sensitive data so accidental clicks are easy to cancel via button, Escape, or outside click.',
    expectedBehavior:
      'Click Copy to open the confirmation popover. Press Escape or Cancel to abort, or Confirm to copy the secret.',
    controls: [
      textControl(
        'prompt',
        'Confirmation prompt',
        'Copy production database token?',
      ),
    ],
    render(target, state) {
      const prompt = String(state.prompt).trim();
      copyButton(target, 'Copy production token', [
        ['value', 'pg_prod_token_49a21f'],
        ['confirm', prompt || true],
        ['sensitive', true],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy production token', [
      ['value', 'pg_prod_token_49a21f'],
      ['confirm', 'Copy production database token?'],
      ['sensitive', true],
    ]),
);
