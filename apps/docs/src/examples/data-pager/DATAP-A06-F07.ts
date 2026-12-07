import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { createDataPagerTheme } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F07',
    title: 'Brand theming kit',
    description:
      'createDataPagerTheme() builds tokens from a brand colour and checks contrast.',
    expectedBehavior: 'A full theme appears with contrast results.',
    controls: [
      choice('brand', 'Brand', 'navy', ['navy', 'teal', 'maroon']),
      {
        name: 'radius',
        label: 'Radius px',
        type: 'number',
        default: 6,
        min: 0,
        max: 20,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['numbered', true],
      ]);
      const rgb = {
        navy: '20, 40, 120',
        teal: '0, 110, 110',
        maroon: '120, 20, 40',
      };
      const channels = rgb[values.brand as keyof typeof rgb] ?? rgb.navy;
      const theme = createDataPagerTheme({
        color: ['rgb', '(', channels, ')'].join(''),
        radius: `${Number(values.radius)}px`,
      });
      for (const [name, value] of Object.entries(theme.tokens))
        pager.style.setProperty(name, value);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = `contrast ${theme.ratio ?? '?'}:1, ${theme.pass ? 'passes' : 'fails'}`;
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
    ]),
);
