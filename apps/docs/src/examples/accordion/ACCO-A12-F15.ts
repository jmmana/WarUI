import { accordionVisualMatrix, applyVisualVariant } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F15',
  title: 'Visual regression gallery',
  expected:
    'The matrix lists every baseline for the filter; the first matching variant renders live above the count.',
  controls: [
    choice('theme', 'theme', 'light', ['light', 'dark', 'high-contrast']),
    choice('state', 'state', 'expanded', ['collapsed', 'expanded', 'focus-visible', 'disabled']),
    choice('dir', 'dir', 'ltr', ['ltr', 'rtl']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const matches = accordionVisualMatrix({
      theme: values.theme as 'light',
      state: values.state as 'expanded',
      dir: values.dir as 'ltr',
    });
    void accordion.updateComplete.then(() => {
      const [first] = matches;
      if (first) applyVisualVariant(accordion, first);
      log(`${matches.length} baselines: ${matches.map((m) => m.id).join(', ')}`);
    });
  },
});
