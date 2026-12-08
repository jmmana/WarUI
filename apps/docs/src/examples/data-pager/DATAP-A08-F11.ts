import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Only the pager module is needed; optional helpers load on demand and are tree-shaken.',
    expectedBehavior: 'The loaded features change with the choice.',
    controls: [
      choice('feature', 'Feature', 'none', ['none', 'theme', 'locale']),
    ],
    render(target, values) {
      dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const feature = String(values.feature);
      note.textContent = 'loaded: pager';
      if (feature !== 'none')
        void import('@warlockcode/warui').then((library) => {
          const helper =
            feature === 'theme'
              ? library.createDataPagerTheme
              : library.formatDataPagerNumber;
          note.textContent = `loaded: pager and ${helper.name}`;
        });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
