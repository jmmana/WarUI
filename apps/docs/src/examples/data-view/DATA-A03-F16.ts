import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F16',
  title: 'Image placeholders and fallbacks',
  expected:
    'A placeholder shows until the image loads. A broken image switches to the fallback once, with no retry loop.',
  controls: [
    choice('fallback', 'Fallback', 'initials template', [
      'image',
      'initials template',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['media-field', 'photo'],
    ['media-alt-field', 'name'],
    ['media-aspect-ratio', '1/1'],
    ...(values.fallback === 'image'
      ? ([
          ['media-fallback-src', 'data:image/gif;base64,R0lGODlhAQABAAAAACw='],
        ] as [string, string][])
      : []),
  ],
  setup(element, values) {
    element.mediaPlaceholderTemplate = () => html`<span>...</span>`;
    if (values.fallback !== 'image')
      element.mediaFallbackTemplate = (item) =>
        html`<span aria-label=${String(item.name)}
          >${String(item.name).slice(0, 2)}</span
        >`;
    element.data = ['Ana Perez', 'Luis Gomez', 'Mia Chen'].map((name, id) => ({
      id,
      name,
      photo: `https://invalid.example/missing-${id}.png`,
    }));
  },
});
