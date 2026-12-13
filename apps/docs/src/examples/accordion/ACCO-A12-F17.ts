import { checkTargetSizes, simulateTouch } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F17',
  title: 'Mobile and touch coverage',
  expected:
    'A tap toggles once and logs one value-change. A swipe over 10px scrolls without toggling. Targets below 24px are reported as failing; default triggers meet 44px.',
  controls: [check('sizes', 'show target sizes', true)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = ['Shipping', 'Returns', 'Warranty'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    let changes = 0;
    accordion.on('value-change', () => {
      changes += 1;
    });
    const report = (gesture: string) => {
      const sizes = values.sizes
        ? checkTargetSizes(accordion)
            .map((s) => `${s.value} ${Math.round(s.height)}px ${s.level}`)
            .join('; ')
        : '';
      log(`${gesture}: ${changes} value-change event(s). ${sizes}`);
    };
    button('Simulate tap', () => void simulateTouch(accordion, 'shipping').then(report));
    button('Simulate swipe from trigger', () =>
      void simulateTouch(accordion, 'returns', { x: 0, y: 60 }).then(report),
    );
  },
});
