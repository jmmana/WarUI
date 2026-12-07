import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A01-F03',
  title: 'Controlled mode',
  description:
    'The display follows the value property; the app accepts each change.',
  setup(element) {
    Object.assign(element, { value: 'apple' });
    element.addEventListener('war-change', (event) => {
      Object.assign(element, {
        value: (event as CustomEvent<{ value: unknown }>).detail.value,
      });
    });
  },
});
