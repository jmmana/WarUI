import { actions } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

const presets: Readonly<Record<string, readonly [string, boolean | string][]>> =
  {
    interactive: [['value', '3']],
    readonly: [
      ['readonly', true],
      ['value', '3'],
    ],
    disabled: [
      ['disabled', true],
      ['value', '3'],
    ],
    half: [
      ['allow-half', true],
      ['show-label', true],
      ['value', '2.5'],
    ],
  };

export default ratingExample(
  'RATI-A09-F07',
  'Accessibility audit across states and themes',
  'Every preset exposes a labelled slider with value, text and focusability; the full axe-core run happens in the browser test projects.',
  [
    {
      name: 'state',
      label: 'state',
      type: 'select',
      default: 'interactive',
      options: [
        { value: 'interactive', label: 'Interactive' },
        { value: 'readonly', label: 'Readonly' },
        { value: 'disabled', label: 'Disabled' },
        { value: 'half', label: 'allow-half + show-label' },
      ],
    },
  ],
  [['value', '3']],
  {
    configure: (values) =>
      presets[String(values.state)] ?? presets.interactive!,
    wire: (element, out) => {
      actions(element, [
        [
          'Run Accessibility Audit',
          () => {
            const base = element.shadowRoot?.querySelector('[role="slider"]');
            const problems = [
              !base && 'missing slider role',
              !base?.getAttribute('aria-label') && 'missing accessible name',
              !base?.hasAttribute('aria-valuenow') && 'missing value',
              !base?.getAttribute('aria-valuetext') && 'missing value text',
              base?.getAttribute('tabindex') === null && 'not focusable',
            ].filter(Boolean);
            out(
              problems.length
                ? `${problems.length} problems: ${problems.join(', ')}`
                : '0 violations: role, label, value and focus checks passed',
            );
          },
        ],
      ]);
      out('Click "Run Accessibility Audit"');
    },
  },
);
