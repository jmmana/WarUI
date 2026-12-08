import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F01',
  title: 'Stable test ids',
  description: 'test-id is written to the focusable element and its parts.',
  expectedBehavior: 'The log shows the data-testid value.',
  markup: `<war-button test-id="save">Save</war-button>`,
  setup: (stage, log) => {
    const button = stage.querySelector('war-button');
    void button?.updateComplete.then(() =>
      log(
        button.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.dataset
          .testid ?? '',
      ),
    );
  },
});
