import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  readout,
  row,
} from '../../lib/chip-example.js';

const detailTypes = {
  'war-change': 'WarChipChangeDetail',
  'war-click': 'WarChipClickDetail',
  'war-remove': 'WarChipRemoveDetail',
  'war-pin': 'WarChipPinDetail',
} as const;

export default chipExample(
  {
    featureId: 'CHIP-A08-F08',
    title: 'Typed API and events',
    description:
      'The package exports .d.ts definitions for every property, method, slot, and part along with WarChipEventMap and listenChip so CustomEvent<T> details are inferred by event name.',
    expectedBehavior:
      'Selecting an event shows its TypeScript CustomEvent<T> detail type and logs live payloads.',
    controls: [
      choice('event', 'Event', 'war-change', [
        'war-change',
        'war-click',
        'war-remove',
        'war-pin',
      ]),
    ],
    api: [
      {
        kind: 'type',
        name: 'WarChipEventMap, listenChip',
        description:
          'Typed event map and helper inferring CustomEvent<Detail> from event name.',
      },
    ],
    async render(target, { event }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const name = String(event) as keyof typeof detailTypes;
      const el = chip(doc, '', [
        ['label', 'Typed Chip'],
        ['variant', name === 'war-remove' ? 'input' : 'filter'],
        ['value', 'typed'],
        ['pinnable', true],
        ['clickable', true],
      ]) as InstanceType<typeof m.WarChip>;

      const typeLine = readout(
        doc,
        `Type: CustomEvent<${detailTypes[name]}> (interact with the chip below)`,
      );
      const log = logOf(doc, 4);

      m.listenChip(el, name, (ev) => {
        log.add(`CustomEvent<${detailTypes[name]}> ${JSON.stringify(ev.detail)}`);
      });

      target.append(row(doc, el), typeLine, log.element);
      await el.updateComplete;
      if (name === 'war-change' || name === 'war-click') el.click();
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Typed Chip'],
      ['variant', 'filter'],
      ['value', 'typed'],
    ]);
    return frame === 'html'
      ? `${base}\n// listenChip(chip, 'war-change', (e) => e.detail.selected); // boolean`
      : base;
  },
);
