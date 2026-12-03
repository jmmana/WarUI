import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F07',
    title: 'Icon pairs for toggle state',
    description:
      'With toggle, a click flips active, shows active-icon (or the filled pair) and sets aria-pressed. Disabled buttons and canceled clicks do not toggle.',
    expectedBehavior:
      'Clicking swaps heart and filled heart and the readout shows the pressed state.',
    controls: [check('disabled', 'Disabled')],
    render(target, { disabled }) {
      const doc = target.ownerDocument;
      const button = iconButton(doc, 'Like', [
        ['icon', 'heart'],
        ['toggle', true],
        ['animation', 'pulse'],
        ...(disabled
          ? ([['disabled', true]] as [string, string | true][])
          : []),
      ]);
      const log = readout(doc, 'Pressed: false');
      button.addEventListener('war-icon-button-toggle', (event) => {
        log.textContent = `Pressed: ${String((event as CustomEvent<{ active: boolean }>).detail.active)}`;
      });
      target.append(row(doc, button), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
      ['active-icon', 'heart-filled'],
      ['toggle', true],
    ]),
);
