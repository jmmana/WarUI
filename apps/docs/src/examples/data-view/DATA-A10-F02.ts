import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F02',
  title: 'Swappable locale packs and registration',
  expected:
    'setLocale loads and registers a pack when needed, then all messages update. An unregistered regional tag resolves to its language pack.',
  controls: [
    choice('tag', 'locale', 'fr-CA', ['fr-FR', 'fr-CA', 'de-DE', 'pt-AO']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.a11y = {
      label: 'Catalog',
      announcer: 'off',
      fallbackLocale: 'en-US',
      localeLoader: (tag) =>
        Promise.resolve({
          messages: {
            'pager.next': tag.startsWith('fr')
              ? 'Page suivante'
              : 'Nächste Seite',
          },
        }),
    };
    element.data = [{ id: 1, name: 'One' }];
    element.addEventListener('war-locale-pack-load', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Apply locale', () => {
      void element
        .setLocale(String(values.tag))
        .then(() =>
          log(`${element.resolvedLocale}: ${element.getMessage('pager.next')}`),
        );
    });
  },
});
