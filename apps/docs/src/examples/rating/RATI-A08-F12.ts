import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F12',
  'Global configuration provider',
  'Inheriting ratings update immediately while explicit local overrides stay honored.',
  [
    choice('theme', 'global theme', 'light', ['light', 'dark']),
    choice('density', 'global density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  [['default-value', '3']],
  {
    configure: () => [['default-value', '3']],
    wire: (element, out, values) => {
      const doc = element.ownerDocument;
      const provider = doc.createElement('war-ui-config');
      provider.setAttribute('theme', String(values.theme));
      provider.setAttribute('density', String(values.density));
      const local = doc.createElement('war-rating');
      local.setAttribute('theme', 'light');
      local.setAttribute('default-value', '2');
      element.replaceWith(provider);
      provider.append(element, local);
      out(
        `inherited: ${String(values.theme)} / ${String(values.density)} | local override: light`,
      );
    },
  },
);
