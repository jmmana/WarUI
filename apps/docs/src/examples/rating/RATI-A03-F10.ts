import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A03-F10',
  'Independent instances',
  'Each rating keeps its own value, hover and mode.',
  [],
  [['default-value', '0']],
  {
    configure: () => [['default-value', '0']],
    wire: (element, out) => {
      const doc = element.ownerDocument;
      const parent = element.parentElement;
      const log: string[] = [];
      const track = (rating: HTMLElement, name: string) =>
        rating.addEventListener('war-change', (event) => {
          log.push(`${name}: ${JSON.stringify((event as CustomEvent).detail)}`);
          out(log.slice(-4).join(' | '));
        });
      track(element, 'Item A');
      for (const name of ['Item B', 'Item C']) {
        const clone = doc.createElement('war-rating');
        clone.setAttribute('default-value', '0');
        track(clone, name);
        parent?.append(clone);
      }
    },
  },
);
