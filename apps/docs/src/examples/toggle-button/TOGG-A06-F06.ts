import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F06',
    title: 'Shadow DOM style isolation',
    description:
      'Aggressive page rules on button and * do not reach the internals of the toggle.',
    expectedBehavior:
      'Geometry and pressed state stay intact with host CSS on.',
    controls: [check('hostile', 'Apply hostile host CSS', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      const style = doc.createElement('style');
      style.textContent = v.hostile
        ? '.iso button, .iso * { padding: 40px !important; border-radius: 0 !important; }'
        : '';
      const box = doc.createElement('div');
      box.className = 'iso';
      box.append(toggleButton(doc, 'Isolated', [['default-pressed', true]]));
      target.append(style, box);
    },
  },
  (frame) => toggleButtonSource(frame, 'Isolated', [['default-pressed', true]]),
);
