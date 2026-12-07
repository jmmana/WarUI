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
import { bindIconButton, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F04',
    title: 'Vue integration',
    description:
      'v-model style binding to a store; the loop guard prevents update loops.',
    expectedBehavior: 'The store and component stay in sync.',
    controls: [check('model', 'Use model', true)],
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
      const store = { active: false };
      const b = bindIconButton(btn, {
        onChange: (a) => {
          store.active = a;
          log.textContent = `store=${JSON.stringify(store)} updates=${b.updates}`;
        },
      });
      if (v.model) b.set({ active: true });
      store.active = btn.active;
      log.textContent = `store=${JSON.stringify(store)} updates=${b.updates}`;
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
