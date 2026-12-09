import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F02',
  title: 'Accessible Role and Name Queries',
  description:
    'Each configuration resolves to a button role and a stable accessible name that tests can query.',
  expectedBehavior: 'The log lists the accessible name for each button.',
  markup: `<war-button>Save</war-button><war-button aria-label="Close dialog" icon-only>x</war-button><war-button href="#home">Home</war-button>`,
  setup(stage, log) {
    for (const button of buttonsIn(stage)) {
      setTimeout(() => {
        const control = button.shadowRoot?.querySelector('[part=base]');
        log(
          `${control?.tagName.toLowerCase() ?? ''}: ${control?.getAttribute('aria-label') ?? button.textContent ?? ''}`,
        );
      }, 50);
    }
  },
});
