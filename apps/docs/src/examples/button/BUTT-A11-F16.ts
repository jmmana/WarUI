import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F16',
  title: 'Reduced Motion and Animation Cost Controls',
  description:
    'motion="reduce" skips ripple and transitions entirely instead of shortening them.',
  expectedBehavior:
    'The reduced button has no transition and reports motion=reduce.',
  markup: `<war-button ripple>Auto</war-button><war-button ripple motion="reduce">Reduced</war-button>`,
  setup(stage, log) {
    const [, reduced] = buttonsIn(stage);
    log(`reduced.motion = ${reduced?.getAttribute('motion') ?? ''}`);
  },
});
