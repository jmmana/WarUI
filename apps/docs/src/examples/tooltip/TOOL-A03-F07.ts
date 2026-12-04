import { demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

const preview =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"%3E%3Crect width="240" height="120" fill="%23dbeafe"/%3E%3Cpath d="M20 90 80 35l40 38 30-26 70 43" fill="none" stroke="%232563eb" stroke-width="8"/%3E%3C/svg%3E';

export default contentExample({
  featureId: 'TOOL-A03-F07',
  title: 'Image and media previews',
  description:
    'Media loads lazily and always has an accessible text alternative.',
  expectedBehavior:
    'Hover the link to see the inline preview; its alt text is exposed to assistive technology.',
  controls: [],
  render(target) {
    const { button, tip } = demo(target);
    tip(button('Quarterly trend'), {
      image: preview,
      imageAlt: 'Line chart rising across four quarters',
      content: 'A preview of the quarterly trend.',
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Quarterly trend</button>',
  attributes: [
    ['image', preview],
    ['image-alt', 'Line chart rising across four quarters'],
    ['content', 'A preview of the quarterly trend.'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'image',
      type: 'URL',
      description:
        'Lazy media preview; HTTP(S), blob, and image data URLs are accepted.',
    },
    {
      kind: 'attribute',
      name: 'image-alt',
      type: 'string',
      description: 'Text alternative for the preview.',
    },
  ],
});
