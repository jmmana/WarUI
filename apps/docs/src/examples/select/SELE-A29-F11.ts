import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F11',
  'Strict CSP Mode Without Inline Styles',
  'Part styles are applied through the CSSOM, never a style attribute in markup.',
  {
    attributes: [['label', 'Strict CSP Mode Without Inline Styles']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      element.partStyles = { trigger: { 'border-radius': '2px' } };
      void (element.updateComplete as Promise<unknown>).then(() => {
        const trigger = (
          element.renderRoot as ParentNode
        ).querySelector<HTMLElement>('[part~="trigger"]');
        check(
          target,
          'the CSSOM value is applied',
          trigger?.style.getPropertyValue('border-radius') === '2px',
        );
      });
    },
  },
);
