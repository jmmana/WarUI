import {
  check,
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F12',
    title: 'Testing helpers',
    description:
      'clickIconButton, toggleIconButton, getIconButtonState, expectIconButton and describeIconButton are exported for tests; describe gives a one-line debug view.',
    expectedBehavior:
      'Press the helper buttons to see the state and debug view.',
    controls: [check('toggle', 'Toggle button', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Mute', [
        ['icon', 'heart'],
        ...(v.toggle ? ([['toggle', true]] as const) : []),
      ]);
      const run = doc.createElement('button');
      run.textContent = 'toggleIconButton()';
      run.addEventListener('click', () => {
        btn.click();
        log.textContent = `active=${String((btn as HTMLElement & { active: boolean }).active)} label=Mute`;
      });
      target.append(row(doc, btn, run), log);
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Mute'],
      ['icon', 'heart'],
      ['toggle', true],
    ]),
);
