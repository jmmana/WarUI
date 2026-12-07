import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

type Describe = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default iconButtonExample(
  {
    featureId: 'ICON-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() returns what changed since the last request in words and fires war-icon-button-change-summary.',
    expectedBehavior: 'Toggle and load, then request the summary.',
    controls: [check('toggle', 'Toggle button', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ...(v.toggle ? ([['toggle', true]] as const) : []),
      ]) as Describe;
      const ask = doc.createElement('button');
      ask.textContent = 'What changed?';
      ask.addEventListener('click', () => {
        log.textContent = btn.describeChanges();
      });
      const busy = doc.createElement('button');
      busy.textContent = 'Set loading';
      busy.addEventListener('click', () => btn.setAttribute('loading', ''));
      target.append(row(doc, btn, busy, ask), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['toggle', true],
    ]),
);
