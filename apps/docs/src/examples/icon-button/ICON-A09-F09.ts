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
  iconButtonSizeForWidth,
  observeIconButtonSize,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F09',
    title: 'Resize and container responsiveness',
    description:
      'The container width picks the size; a zero-size container does no work.',
    expectedBehavior: 'The layout adapts without flicker.',
    controls: [number('width', 'Width (px)', 240, 0, 800)],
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
      const box = doc.createElement('div');
      box.style.width = `${Number(v.width)}px`;
      box.style.border = '1px dashed currentColor';
      box.style.padding = 'var(--war-space-sm)';
      box.append(btn);
      target.append(box);
      const size = iconButtonSizeForWidth(Number(v.width));
      log.textContent = `size=${size}`;
      observeIconButtonSize(box, (s) => {
        log.textContent = `observed size=${s}`;
      });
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
