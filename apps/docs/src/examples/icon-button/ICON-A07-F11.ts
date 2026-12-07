import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'pseudo-locale lengthens text, mirrors the layout and marks untranslated strings so clipping shows before real translations exist.',
    expectedBehavior: 'Text expands and untranslated strings are marked.',
    controls: [check('pseudo', 'Pseudo-locale', true)],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Save changes', [
        ['icon', 'save'],
        ['show-label', true],
        ['toggle', true],
        ['pseudo-locale', Boolean(v.pseudo)],
      ]) as HTMLElement & { describe(): string };
      const log = readout(doc, '');
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = btn.describe();
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Save changes'],
      ['icon', 'save'],
      ['show-label', true],
      ['pseudo-locale', true],
    ]),
);
