import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

const example = warNumericTextBoxExample(
  'NUME-A07-F09',
  'High contrast and forced colours',
  'The high-contrast theme and the system forced-colours mode keep borders, focus, invalid and disabled states visible. Turn forced colours on in the OS or browser tools to see the second.',
  [
    ['label', 'Amount'],
    ['theme', 'high-contrast'],
    ['show-spinners', true],
    ['value', '1250'],
  ],
);

export default {
  ...example,
  controls: [],
  async render(target: HTMLElement) {
    await example.render(target, { theme: 'auto' });
    const first = target.querySelector('war-numeric-text-box');
    if (!first) return;
    for (const state of ['disabled', 'invalid', 'readonly']) {
      const copy = first.cloneNode() as HTMLElement;
      copy.setAttribute('label', state);
      copy.setAttribute(state, '');
      target.append(copy);
    }
  },
};
