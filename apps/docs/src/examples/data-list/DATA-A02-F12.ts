import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F12',
  title: 'Card tile template with media region',
  expected:
    'Cards show media with the chosen aspect ratio and a fallback when the image fails.',
  controls: [
    {
      name: 'ratio',
      label: 'Media aspect ratio',
      type: 'number',
      default: 1.78,
    },
    check('broken', 'Broken image', true),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(6);
    list.layout = 'grid';
    list.mediaAspectRatio = Number(values.ratio);
    list.mediaFallback = html`<span>No image</span>`;
    list.itemSlots = {
      media: () =>
        values.broken
          ? 'https://invalid.example.test/x.png'
          : 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      title: 'name',
      subtitle: 'email',
    };
  },
});
