import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F12',
    title: 'Keyboard shortcuts for paging',
    description:
      'Alt with arrow keys, Home and End page the data; typing fields are ignored.',
    expectedBehavior:
      'Press Alt+Right to go next, Alt+Home for the first page; nothing happens while typing in a field.',
    controls: [
      { name: 'on', label: 'Shortcuts on', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const field = target.ownerDocument.createElement('input');
      field.setAttribute('aria-label', 'Try typing here');
      field.placeholder = 'Shortcuts are ignored here';
      target.append(field);
      dataPager(target, [
        ['total', '95'],
        ...(values.on
          ? ([
              [
                'shortcuts',
                'alt+ArrowLeft:previous,alt+ArrowRight:next,alt+Home:first,alt+End:last',
              ],
            ] as const)
          : []),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['shortcuts', 'alt+ArrowRight:next'],
    ]),
);
