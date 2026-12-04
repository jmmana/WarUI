import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F09',
  'Print and high-DPI fidelity',
  'Renders cleanly in print preview with clear rating state and zero errors.',
  [check('preview', 'Print Preview mode', false)],
  [
    ['default-value', '4'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['default-value', '4'],
      ['allow-half', true],
      ['show-label', true],
      ...(values.preview ? ([['data-preview', true]] as const) : []),
    ],
    wire: (element, out) => {
      const target = element.parentElement;
      if (element.hasAttribute('data-preview') && target) {
        target.style.border = '1px dashed var(--war-color-border, GrayText)';
        target.style.padding = 'var(--war-space-md, 16px)';
        element.style.setProperty('--war-rati-inactive-color', 'CanvasText');
        out('Print preview: filled icons are solid, empty icons are outlines');
        const button = element.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = 'Print';
        button.addEventListener('click', () => element.ownerDocument.defaultView?.print());
        target.append(button);
      }
    },
  },
);
