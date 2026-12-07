import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F01',
  title: 'Size scale',
  description: 'Small, medium and large sizes.',
  attributes: [['size', 'sm']],
  setup(element, target) {
    for (const size of ['md', 'lg']) {
      const copy = element.cloneNode() as HTMLElement;
      copy.setAttribute('size', size);
      Object.assign(copy, { options: ['Apple', 'Cherry'] });
      target.append(copy);
    }
  },
});
