import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F08',
    title: 'Locale switching at run time',
    description:
      'Changing locale updates texts, direction and formats without losing the page.',
    expectedBehavior: 'Texts, direction and formats change and the page stays.',
    controls: [],
    render(target) {
      const { pager } = dataPager(target, [
        ['total', '12000'],
        ['summary', true],
        ['page', '3'],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener('war-localechange', () => {
        note.textContent = `locale ${pager.locale}, still on page ${pager.page}`;
      });
      for (const locale of ['en', 'es', 'de', 'ar'])
        button(target, locale, () => {
          pager.locale = locale;
        });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '12000'],
      ['locale', 'es'],
    ]),
);
