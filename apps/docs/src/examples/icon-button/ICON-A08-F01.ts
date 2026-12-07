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
import {
  createIconButton,
  readIconButtonModel,
  renderIconButtonHtml,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F01',
    title: 'Plain JavaScript usage',
    description:
      'A standard custom element: set attributes or properties, listen to events, no build step.',
    expectedBehavior: 'The element reacts and logs events.',
    controls: [check('toggleAttr', 'Set toggle attribute', true)],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const plain = createIconButton(doc, { label: 'Plain', icon: 'star' });
      if (v.toggleAttr) plain.setAttribute('toggle', '');
      plain.addEventListener('war-icon-button-click', () => {
        log.textContent = JSON.stringify(readIconButtonModel(plain));
      });
      btn.replaceWith(plain);
      log.textContent = renderIconButtonHtml(readIconButtonModel(plain));
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
