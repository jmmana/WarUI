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
  setIconButtonTestHook,
  snapshotIconButton,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Parts have stable names and a complete snapshot; the test id hook can be removed.',
    expectedBehavior: 'The snapshot and log update.',
    controls: [
      choice('action', 'Action', 'snapshot', [
        'snapshot',
        'add hook',
        'remove hook',
      ]),
    ],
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
      if (v.action === 'add hook') setIconButtonTestHook(btn, 'pin-button');
      if (v.action === 'remove hook') setIconButtonTestHook(btn, null);
      void btn.updateComplete.then(() => {
        const s = snapshotIconButton(btn);
        log.textContent = `testid=${btn.getAttribute('data-testid') ?? 'none'} parts=${s.parts.join(',')}`;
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
