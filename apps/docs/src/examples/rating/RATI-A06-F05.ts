import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

const resets =
  '.rati-host-reset button{padding:20px;margin:10px;box-sizing:content-box;}' +
  '.rati-host-reset span{margin:8px;padding:4px;}' +
  '.rati-host-reset svg{width:100px;}';

export default ratingExample(
  'RATI-A06-F05',
  'Shadow DOM style encapsulation',
  'Rating items and icons stay crisp and aligned despite host CSS resets.',
  [
    check('reset', 'Simulate host CSS resets', true),
    choice('value', 'Rating value', '3', ['0', '1', '2', '3', '4', '5']),
  ],
  [['default-value', '3']],
  {
    configure: (values) => [
      ['default-value', String(values.value)],
      ...(values.reset ? ([['data-reset', true]] as const) : []),
    ],
    wire: (element) => {
      const doc = element.ownerDocument;
      const target = element.parentElement;
      if (!target) return;
      const baseline = doc.createElement('war-rating');
      baseline.setAttribute(
        'default-value',
        element.getAttribute('default-value') ?? '3',
      );
      const label = doc.createElement('p');
      label.textContent = 'Baseline (no resets) below';
      if (element.hasAttribute('data-reset')) {
        const style = doc.createElement('style');
        style.textContent = resets;
        target.classList.add('rati-host-reset');
        target.append(style);
      }
      target.append(label, baseline);
    },
  },
);
