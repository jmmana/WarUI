import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F10',
  'Test hooks and stable selectors',
  'data-testid on the controls and diagnostics() for assertions.',
  {
    attributes: [
      ['revealable', true],
      ['clearable', true],
      ['generator', 'password'],
    ],
    sample: 'demo-only-value',
    setup: ({ field, button, log }) => {
      button('List hooks', () =>
        log(
          [
            ...(field.shadowRoot?.querySelectorAll<HTMLElement>(
              '[data-testid]',
            ) ?? []),
          ]
            .map((node) => node.dataset.testid)
            .join(' '),
        ),
      );
    },
  },
);
