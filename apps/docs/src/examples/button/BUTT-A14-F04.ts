import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F04',
  title: 'Documented expected-behaviour state matrix',
  description:
    'Each state is shown on a real button with its data-war-state value.',
  expectedBehavior: 'Every button reports its state.',
  markup: `<war-button>Idle</war-button><war-button loading>Loading</war-button><war-button disabled>Disabled</war-button><war-button soft-disabled>Soft disabled</war-button><war-button toggle pressed>Pressed</war-button>`,
  setup(stage, log) {
    setTimeout(() => {
      log(
        buttonsIn(stage)
          .map(
            (b) =>
              `${b.textContent ?? ''}=${b.getAttribute('data-war-state') ?? ''}`,
          )
          .join(', '),
      );
    }, 80);
  },
});
