import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A08-F08',
  title: 'Toggle with aria-pressed',
  description: 'pressed exposes the toggle state while the label stays stable.',
  expectedBehavior: 'Each activation flips aria-pressed.',
  label: 'Mute',
  attributes: [['pressed', 'false']],
  setup(element, log) {
    element.addEventListener('war-button-pressed-change', (event) =>
      log(
        `pressed: ${(event as CustomEvent<{ pressed: boolean }>).detail.pressed}`,
      ),
    );
  },
});
