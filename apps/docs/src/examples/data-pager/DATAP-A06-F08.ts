import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { dataPagerColorScale } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'palette changes the current page and border colours using theme tokens.',
    expectedBehavior: 'The visual changes colours.',
    controls: [
      choice('palette', 'Palette', 'categorical', [
        'categorical',
        'default',
        'sequential',
        'diverging',
      ]),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['palette', String(values.palette)],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = dataPagerColorScale(String(values.palette), 3).join(
        ', ',
      );
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['palette', 'categorical'],
    ]),
);
