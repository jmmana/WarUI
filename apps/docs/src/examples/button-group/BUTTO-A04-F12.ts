import {
  buttonGroupExample,
  logEvents,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Day', [['value', 'day']]],
  ['Week', [['value', 'week']]],
  ['Month', [['value', 'month']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F12',
    title: 'Imperative API',
    description:
      'Exposes focus(), select() and reset() methods that are safe before mount and emit typed events in documented order.',
    expectedBehavior:
      'Buttons below invoke focus(), select("week") and reset(), logging war-change-request, war-change and war-button-group-interaction.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Schedule'],
        ['mode', 'single'],
        ['default-value', 'day'],
        ['interaction', true],
      ]) as HTMLElement & {
        focus: (opts?: { index?: number; value?: unknown }) => void;
        select: (val: unknown) => boolean;
        reset: () => boolean;
      };

      const bar = doc.createElement('div');
      bar.style.display = 'flex';
      bar.style.gap = '0.5rem';
      bar.style.marginBlockStart = '0.5rem';

      const actionBtn = (label: string, fn: () => void): HTMLButtonElement => {
        const el = doc.createElement('button');
        el.type = 'button';
        el.textContent = label;
        el.addEventListener('click', fn);
        return el;
      };

      bar.append(
        actionBtn('focus({ index: 1 })', () => group.focus({ index: 1 })),
        actionBtn('select("week")', () => group.select('week')),
        actionBtn('reset()', () => group.reset()),
      );

      logEvents(doc, target, group, [
        'war-change-request',
        'war-change',
        'war-button-group-interaction',
      ]);
      target.append(bar);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Schedule'],
      ['mode', 'single'],
      ['default-value', 'day'],
      ['interaction', true],
    ]),
);
