import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F14',
  'Virtualized Option List in Cells',
  'Large lists in a cell render only the visible rows.',
  {
    attributes: [['label', 'Virtualized Option List in Cells']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      element.options = Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`);
      element.virtual = true;
      element.show();
      void (element.updateComplete as Promise<unknown>).then(() => {
        const count = (element.renderRoot as ParentNode).querySelectorAll(
          '[role="option"]',
        ).length;
        check(
          target,
          'renders far fewer rows than options',
          count > 0 && count < 200,
          `${count} of 10000`,
        );
      });
    },
  },
);
