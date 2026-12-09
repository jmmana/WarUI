import {
  buttonGroupExample,
  check,
  valuedGroup,
  valuedSource,
  when,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Day', 'day'],
  ['Week', 'week'],
  ['Month', 'month'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F02',
    title: 'React integration',
    description:
      'The generated WarButtonGroup React wrapper maps props to properties, exposes the underlying element via forwardRef, and delivers typed CustomEvents to onChange and onChangeRequest in controlled or uncontrolled mode.',
    expectedBehavior:
      'Clicking a button updates the React state panel in controlled mode or lets the group manage its own selection in uncontrolled mode.',
    controls: [check('controlled', 'Controlled mode', true)],
    api: [
      {
        kind: 'component',
        name: '<WarButtonGroup />, onChange',
        description:
          'Generated React wrapper with forwardRef and typed CustomEvent callbacks.',
      },
    ],
    async render(target, { controlled }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const isControlled = controlled === true;
      const group = valuedGroup(doc, items, [
        ['label', 'Time range'],
        ['mode', 'single'],
        ['value', 'day'],
        ...when('controlled', isControlled),
      ]) as InstanceType<typeof m.WarButtonGroup>;

      let reactValue: unknown = 'day';
      const stateLine = doc.createElement('output');
      stateLine.style.display = 'block';
      stateLine.style.marginBlockStart = '0.5rem';
      const logLine = doc.createElement('output');
      logLine.style.display = 'block';
      logLine.style.marginBlockStart = '0.25rem';
      logLine.textContent = 'Events: none yet';

      const syncReadout = (): void => {
        stateLine.textContent = `mode: ${isControlled ? 'controlled' : 'uncontrolled'} | React state: ${JSON.stringify(reactValue)} | group.selectedValues: ${JSON.stringify(group.selectedValues)}`;
      };

      m.listenButtonGroup(group, 'war-change-request', (event) => {
        logLine.textContent = `onChangeRequest -> value=${JSON.stringify(event.detail.value)}`;
        if (isControlled) {
          reactValue = event.detail.value;
          group.value = reactValue;
          syncReadout();
        }
      });
      m.listenButtonGroup(group, 'war-change', (event) => {
        logLine.textContent = `onChange -> value=${JSON.stringify(event.detail.value)}`;
        if (!isControlled) {
          reactValue = event.detail.value;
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
      ['label', 'Time range'],
      ['mode', 'single'],
      ['value', 'day'],
    ]);
    return frame === 'react'
      ? `// const [value, setValue] = useState('day');\n<WarButtonGroup label="Time range" mode="single" controlled value={value} onChangeRequest={(e) => setValue(e.detail.value)}>\n  <WarButton value="day">Day</WarButton>\n  <WarButton value="week">Week</WarButton>\n  <WarButton value="month">Month</WarButton>\n</WarButtonGroup>`
      : base;
  },
);
