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
    featureId: 'ICON-A05-F03',
    title: 'Focus management',
    description:
      'Focus stays on a button that becomes busy or disabled, and focus-fallback names where it goes if the button is removed.',
    expectedBehavior:
      'Focus the button, press Remove: focus moves to the fallback.',
    controls: [check('busy', 'Loading', false)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'close'],
        ['focus-fallback', '#a11y-fallback'],
        ...(v.busy ? ([['loading', true]] as const) : []),
      ]) as Describe;
      const fallback = doc.createElement('button');
      fallback.id = 'a11y-fallback';
      fallback.textContent = 'Fallback target';
      const remove = doc.createElement('button');
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        btn.focus();
        btn.remove();
      });
      target.append(row(doc, btn, remove, fallback), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'close'],
      ['focus-fallback', '#fallback'],
    ]),
);
