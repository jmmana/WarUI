import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F03',
    title: 'Angular integration',
    description:
      'The standalone Angular WarChip component binds signal inputs such as [label] and [selected], projects named slots via ng-content, and emits typed outputs like (change) without requiring Zone.js.',
    expectedBehavior:
      'Toggling the chip updates the Angular component model in two-way binding or logs output events in one-way binding.',
    controls: [
      choice('binding', 'Binding', 'two-way', ['two-way', 'one-way']),
    ],
    api: [
      {
        kind: 'component',
        name: '[selected], (change), ng-content',
        description:
          'Standalone Angular signal inputs, typed outputs, and slot projection.',
      },
    ],
    async render(target, { binding }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Angular Signal'],
        ['variant', 'filter'],
        ['value', 'ng-signal'],
      ]) as InstanceType<typeof m.WarChip>;
      let modelSelected = false;
      const stateLine = readout(doc);
      const log = logOf(doc, 4);

      const syncReadout = (): void => {
        stateLine.textContent = `binding: ${String(binding)} | signal model: ${String(modelSelected)} | chip.selected: ${String(el.selected)}`;
      };

      m.listenChip(el, 'war-change', (event) => {
        log.add(`(change) -> ${JSON.stringify(event.detail)}`);
        if (binding === 'two-way') {
          modelSelected = event.detail.selected;
          el.selected = modelSelected;
        }
        syncReadout();
      });

      target.append(row(doc, el), stateLine, log.element);
      await el.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Angular Signal'],
      ['variant', 'filter'],
      ['value', 'ng-signal'],
    ]);
    return frame === 'angular'
      ? `<war-chip-angular label="Angular Signal" variant="filter" [selected]="isSelected()" (change)="isSelected.set($event.detail.selected)"></war-chip-angular>`
      : base;
  },
);
