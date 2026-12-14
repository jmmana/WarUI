import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F21',
  title: 'Forced-colors and high-contrast states',
  description:
    'In Windows High Contrast, error uses a double border and warning a dashed one, so state never depends on colour.',
  attributes: [['status', 'warning']],
  setup(element, target) {
    const copy = element.cloneNode() as HTMLElement;
    copy.removeAttribute('status');
    copy.setAttribute('error', 'Invalid');
    Object.assign(copy, { options: ['Apple', 'Cherry'], error: 'Invalid' });
    target.append(copy);
  },
});
