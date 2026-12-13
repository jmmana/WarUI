import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F11',
  title: 'Locale-adaptive alphabetical index bar',
  expected:
    'The index bar uses the locale alphabet (Å Ä Ö after Z in Swedish). Each item lands in exactly one bucket; empty letters are disabled and a click fires war-index-jump.',
  controls: [
    choice('locale', 'locale', 'sv', ['en', 'sv', 'es', 'tr', 'ru', 'ja']),
    choice('source', 'source', 'locale', ['locale', 'data']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
  ],
  setup(element, values, log) {
    element.keyField = 'id';
    element.indexBar = { source: values.source as 'locale' };
    element.data = [
      'Anna',
      'Åke',
      'Örjan',
      'Zoe',
      'Ärlan',
      'Bo',
      '42 Club',
      'Ñandú',
      'Çağla',
    ].map((name, id) => ({ id, name }));
    element.addEventListener('war-index-jump', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
