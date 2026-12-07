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
    featureId: 'ICON-A08-F11',
    title: 'Lazy loading and bundlers',
    description:
      'Rare features load on first use through dynamic import; unused ones are tree-shaken.',
    expectedBehavior: 'The size changes with features.',
    controls: [
      choice('features', 'Features', 'basic', ['basic', 'tooltip', 'badge']),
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
      const sizes: Record<string, number> = { tooltip: 2100, badge: 1400 };
      const loader = createIconButtonLoader(
        Object.entries(sizes).map(([name, bytes]) => ({
          name,
          bytes,
          load: () => Promise.resolve(),
        })),
      );
      const wanted = String(v.features);
      void (
        wanted === 'basic' ? Promise.resolve('basic') : loader.use(wanted)
      ).then((state) => {
        log.textContent = `${wanted}: ${state}, extra bytes=${loader.bytes}`;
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
