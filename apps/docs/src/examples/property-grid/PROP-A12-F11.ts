import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  amount,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F11',
  title: 'ARIA linkage',
  description:
    'Every message is linked to its editor and announced once. Editors of your own use getMessageElementId.',
  expectedBehavior: 'The log shows aria-invalid and the linked ids of Email.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('strategy', 'strategy', 'both', [
      'describedby',
      'errormessage',
      'both',
    ]),
    choice('announce', 'announce', 'polite', ['polite', 'assertive', 'off']),
    amount('debounce', 'debounce (ms)', 500),
  ],
  sources: validationSources(
    "{ validation: { ariaErrorStrategy: 'both', announceErrors: 'polite' } }",
  ),
  async render(target, values) {
    const { grid, log } = await renderValidationGrid(target, {
      value: { email: 'nobody', name: 'Ana' },
      descriptors: {
        email: {
          validation: {
            pattern: '@',
            patternMessage: 'Enter a valid email address.',
          },
        },
      },
      options: {
        validation: {
          ariaErrorStrategy: values['strategy'] as 'both',
          announceErrors: values['announce'] as 'polite',
          announcementDebounceMs: Number(values['debounce']),
        },
      },
    });
    addButton(target, 'Inspect', () => {
      for (const editor of grid.shadowRoot!.querySelectorAll(
        '[part="editor"]',
      )) {
        const names = ['aria-invalid', 'aria-describedby', 'aria-errormessage'];
        log(
          names.map((name) => `${name}=${editor.getAttribute(name)}`).join(' '),
        );
      }
    });
  },
};

export default example;
