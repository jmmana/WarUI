import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  when,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Start', 'start'],
  ['Center', 'center'],
  ['End', 'end'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F03',
    title: 'Angular integration',
    description:
      'The standalone Angular WarButtonGroup component binds signal inputs such as [value] and [mode], projects named slots via ng-content, and emits typed outputs like (change) and (changeRequest) without requiring Zone.js.',
    expectedBehavior:
      'Selecting a button updates the Angular signal model in two-way binding or logs output events in one-way binding.',
    controls: [
      choice('binding', 'Binding', 'two-way', ['two-way', 'one-way']),
    ],
    api: [
      {
        kind: 'component',
        name: '[value], (change), ng-content',
        description:
          'Standalone Angular signal inputs, typed outputs, and slot projection.',
      },
    ],
    async render(target, { binding }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const twoWay = binding === 'two-way';
      const group = valuedGroup(doc, items, [
        ['label', 'Alignment'],
        ['mode', 'single'],
        ['value', 'start'],
        ...when('controlled', twoWay),
      ]) as InstanceType<typeof m.WarButtonGroup>;

      let signalValue: unknown = 'start';
      const stateLine = doc.createElement('output');
      stateLine.style.display = 'block';
      stateLine.style.marginBlockStart = '0.5rem';
      const logLine = doc.createElement('output');
      logLine.style.display = 'block';
      logLine.style.marginBlockStart = '0.25rem';
      logLine.textContent = 'Events: none yet';

      const syncReadout = (): void => {
        stateLine.textContent = `binding: ${String(binding)} | signal model: ${JSON.stringify(signalValue)} | group.selectedValues: ${JSON.stringify(group.selectedValues)}`;
      };

      m.listenButtonGroup(group, 'war-change-request', (event) => {
        if (twoWay) {
          logLine.textContent = `(changeRequest) -> ${JSON.stringify(event.detail.value)}`;
          signalValue = event.detail.value;
          group.value = signalValue;
          syncReadout();
        }
      });
      m.listenButtonGroup(group, 'war-change', (event) => {
        logLine.textContent = `(change) -> ${JSON.stringify(event.detail.value)}`;
        if (!twoWay) {
          signalValue = event.detail.value;
        }
        syncReadout();
      });

      target.append(group, stateLine, logLine);
      await group.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Alignment'],
      ['mode', 'single'],
      ['value', 'start'],
    ]);
    return frame === 'angular'
      ? `<war-button-group-angular label="Alignment" mode="single" [controlled]="true" [value]="align()" (changeRequest)="align.set($event.detail.value)">\n  <war-button-angular value="start">Start</war-button-angular>\n  <war-button-angular value="center">Center</war-button-angular>\n  <war-button-angular value="end">End</war-button-angular>\n</war-button-group-angular>`
      : base;
  },
);
