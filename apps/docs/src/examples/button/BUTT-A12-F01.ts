import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A12-F01',
  title: 'Framework-agnostic core contract',
  description:
    'Every adapter wraps the same custom element, so the same events and states appear in plain HTML.',
  expectedBehavior:
    'Clicking fires war-click once; toggling disabled blocks it.',
  markup: `<war-button>Plain HTML</war-button><war-button disabled>Disabled</war-button>`,
  setup(stage, log) {
    let clicks = 0;
    for (const button of buttonsIn(stage))
      button.addEventListener('war-click', () => {
        clicks += 1;
        log(`war-click received: ${clicks}`);
      });
  },
});
