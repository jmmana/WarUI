import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F03',
  title: 'Observable State Attributes for Assertions',
  description:
    'data-war-state reflects idle, loading, cooldown and disabled on the host element.',
  expectedBehavior:
    'The attribute follows the button through loading and cooldown.',
  markup: `<war-button cooldown-ms="1500">Submit</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, { onActivate: pending(600) });
    const read = () =>
      log(`data-war-state=${button?.getAttribute('data-war-state') ?? ''}`);
    button?.addEventListener('click', () => {
      for (const delay of [50, 800, 2400]) setTimeout(read, delay);
    });
    setTimeout(read, 50);
  },
});
