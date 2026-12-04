import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F10',
  'Cross-browser verification',
  'Selection, keyboard navigation and events behave the same in Chromium, Firefox and WebKit.',
  [],
  [['allow-half', true]],
  {
    configure: () => [['allow-half', true]],
    wire: (element, out) => {
      const view = element.ownerDocument.defaultView;
      const caps = [
        `adoptedStyleSheets: ${'adoptedStyleSheets' in Document.prototype}`,
        `pointer events: ${view ? 'PointerEvent' in view : false}`,
        `touch: ${view ? 'ontouchstart' in view : false}`,
        `ElementInternals: ${typeof element.attachInternals === 'function'}`,
      ].join(' | ');
      element.addEventListener('war-change', (event) =>
        out(
          `${caps} | war-change ${JSON.stringify((event as CustomEvent).detail)}`,
        ),
      );
      out(caps);
    },
  },
);
