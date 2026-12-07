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
import { createIconButtonLoader, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F06',
    title: 'Lazy loading of features',
    description:
      'A rare feature loads once on first use; a failure falls back without breaking the button.',
    expectedBehavior: 'Features load when first used.',
    controls: [check('lazy', 'Lazy', true)],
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
      const loader = createIconButtonLoader(
        [{ name: 'tooltip', bytes: 2100, load: () => Promise.resolve() }],
        (name) => {
          log.textContent = `${name}: fallback`;
        },
      );
      if (!v.lazy) {
        void loader.use('tooltip').then((s) => {
          log.textContent = `eager: ${s}, bytes=${loader.bytes}`;
        });
      } else {
        btn.addEventListener('war-icon-button-click', () => {
          void loader.use('tooltip').then((s) => {
            log.textContent = `${s}, bytes=${loader.bytes}, calls=${loader.calls}`;
          });
        });
        log.textContent = 'nothing loaded yet; click the button';
      }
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
