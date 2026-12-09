import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F10',
    title: 'Custom templates and slots',
    description: 'The empty and tooltip slots replace the default content.',
    expectedBehavior: 'The custom content replaces the default.',
    controls: [choice('slot', 'Slot', 'empty', ['empty', 'tooltip'])],
    render(target, values) {
      const empty = values.slot === 'empty';
      const { pager } = dataPager(target, [
        ['total', empty ? '0' : '95'],
        empty ? ['empty-content', true] : ['tooltip', true],
      ]);
      const custom = target.ownerDocument.createElement('strong');
      custom.slot = String(values.slot);
      custom.textContent = empty
        ? 'No orders yet'
        : 'Hover tip: use the arrows';
      pager.append(custom);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '0'],
      ['empty-content', true],
    ]),
);
