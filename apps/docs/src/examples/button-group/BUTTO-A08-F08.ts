import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  when,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Save', 'save'],
  ['Edit', 'edit'],
  ['Share', 'share'],
];

const detailTypes = {
  'war-change': 'WarButtonGroupChange',
  'war-select': 'WarButtonGroupSelectDetail',
  'war-action': 'WarButtonGroupAction',
  'war-blocked': 'WarButtonGroupBlockedDetail',
} as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F08',
    title: 'Typed API and events',
    description:
      'The package exports .d.ts definitions for every property, method, slot, and part along with WarButtonGroupEventMap and listenButtonGroup so CustomEvent<T> details are inferred by event name.',
    expectedBehavior:
      'Selecting an event shows its TypeScript CustomEvent<T> detail type and logs live typed payloads.',
    controls: [
      choice('event', 'Event', 'war-change', [
        'war-change',
        'war-select',
        'war-action',
        'war-blocked',
      ]),
    ],
    api: [
      {
        kind: 'type',
        name: 'WarButtonGroupEventMap, listenButtonGroup',
        description:
          'Typed event map and helper inferring CustomEvent<Detail> from event name.',
      },
    ],
    async render(target, { event }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const name = String(event) as keyof typeof detailTypes;
      const group = valuedGroup(doc, items, [
        ['label', 'Typed group'],
        ['mode', name === 'war-action' ? 'action' : 'single'],
        ...when('readonly', name === 'war-blocked'),
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const typeLine = doc.createElement('output');
      typeLine.style.display = 'block';
      typeLine.style.marginBlockStart = '0.5rem';
      typeLine.textContent = `Type: CustomEvent<${detailTypes[name]}> (interact with the buttons)`;

      const logLine = doc.createElement('output');
      logLine.style.display = 'block';
      logLine.style.marginBlockStart = '0.25rem';
      logLine.textContent = 'Payload: none yet';

      m.listenButtonGroup(group, name, (ev) => {
        const detail = ev.detail as unknown as Record<string, unknown>;
        const safe = Object.fromEntries(
          Object.entries(detail).filter(([k]) => k !== 'button'),
        );
        logLine.textContent = `CustomEvent<${detailTypes[name]}> ${JSON.stringify(safe)}`;
      });

      target.append(group, typeLine, logLine);
      await group.updateComplete;
      const firstButton = group.querySelector('war-button');
      firstButton?.click();
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Typed group'],
      ['mode', 'single'],
    ]);
    return frame === 'html'
      ? `${base}\n// listenButtonGroup(group, 'war-change', (e) => e.detail.values); // unknown[]`
      : base;
  },
);
