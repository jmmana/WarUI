import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'All actions work from the keyboard; keyboardAlternatives lists each path.',
    expectedBehavior: 'All actions remain possible with the pointer disabled.',
    controls: [
      {
        name: 'nopointer',
        label: 'Disable pointer',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['jumper', true],
        ['progress', true],
      ]);
      pager.style.pointerEvents = values.nopointer ? 'none' : '';
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      void pager.updateComplete.then(() => {
        note.textContent = (
          pager.keyboardAlternatives as { control: string; keys: string }[]
        )
          .map((a) => `${a.control}: ${a.keys}`)
          .join('; ');
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['jumper', true],
      ['progress', true],
    ]),
);
