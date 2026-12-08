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
  createIconButtonTestHelper,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F12',
    title: 'Testing utilities per framework',
    description:
      'A neutral helper performs an action and logs it; no internal selectors needed.',
    expectedBehavior: 'The helper performs the action and logs it.',
    controls: [
      choice('helper', 'Helper', 'click', [
        'click',
        'toggle',
        'disable',
        'focus',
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
      const helper = createIconButtonTestHelper(btn);
      const names = ['click', 'toggle', 'disable', 'focus'] as const;
      const name = names.find((n) => n === v.helper) ?? 'click';
      log.textContent = helper.run(name);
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
