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
    featureId: 'ICON-A05-F02',
    title: 'Keyboard map',
    description:
      'Enter and Space activate, Escape dismisses, Shift+F10 or the context-menu key opens secondary actions and Alt+Enter is the long-press path; WAR_ICON_BUTTON_KEYS lists them for help screens.',
    expectedBehavior:
      'Focus the button and try each key; the log shows the result.',
    controls: [check('secondary', 'Secondary actions', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['long-press', '600'],
        ...(v.secondary ? ([['secondary', true]] as const) : []),
      ]) as Describe;
      for (const name of ['secondary', 'longpress', 'click'])
        btn.addEventListener(`war-icon-button-${name}`, (e) => {
          log.textContent = `${name} ${JSON.stringify((e as CustomEvent).detail)}`;
        });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['secondary', true],
      ['long-press', '600'],
    ]),
);
