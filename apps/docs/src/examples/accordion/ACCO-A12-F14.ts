import {
  getAccessibilityTree,
  serializeAccessibilityTree,
  toMatchAccessibilitySnapshot,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

const stored = `group ""
  heading "Shipping" [level=3]
    button "Shipping" [expanded=false controls=region]
  heading "Returns" [level=3]
    button "Returns" [expanded=false controls=region]`;

export default accordionExample({
  id: 'ACCO-A12-F14',
  title: 'Accessibility tree snapshots',
  expected:
    'The tree view updates live. Exposing icon text highlights a diff against the stored snapshot.',
  controls: [check('leak', 'break: expose icon text', false)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const show = () => {
      if (values.leak) {
        const icon = accordion.getItems()[0]?.shadowRoot?.querySelector('.indicator');
        icon?.removeAttribute('aria-hidden');
        if (icon) icon.textContent = 'chevron-down';
      }
      const match = toMatchAccessibilitySnapshot(accordion, stored);
      log(
        match.pass
          ? serializeAccessibilityTree(getAccessibilityTree(accordion))
          : match.diff.join('\n'),
      );
    };
    button('Show tree', () => show());
    void accordion.updateComplete.then(() =>
      Promise.all(accordion.getItems().map((i) => i.updateComplete)).then(show),
    );
  },
});
