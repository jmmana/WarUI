import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F04',
  title: 'Toggle selected state',
  description: 'toggleable exposes aria-pressed and emits war-selected-change.',
  expectedBehavior: 'Each activation flips the selected state.',
  label: 'Bold',
  attributes: [['toggleable', true]],
  setup(element, log) {
    element.addEventListener('war-selected-change', (event) =>
      log(
        `selected: ${(event as CustomEvent<{ selected: boolean }>).detail.selected}`,
      ),
    );
  },
});
