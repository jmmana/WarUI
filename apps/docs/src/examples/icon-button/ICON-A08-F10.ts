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
  createIconButtonContainer,
  defineScopedIconButton,
  scopedIconButtonTags,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F10',
    title: 'Portals and micro-frontends',
    description:
      'Two prefixes load independently; containers remove what they mounted.',
    expectedBehavior: 'Both versions work independently.',
    controls: [choice('prefix', 'Prefix', 'teama', ['teama', 'teamb'])],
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
      const tag = defineScopedIconButton(String(v.prefix));
      const box = doc.createElement('div');
      const c = createIconButtonContainer(box, tag);
      c.mount({ label: 'Scoped', icon: 'star' });
      target.append(box);
      log.textContent = `tags=${scopedIconButtonTags().join(', ')}`;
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
