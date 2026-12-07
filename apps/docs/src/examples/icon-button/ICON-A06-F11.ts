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
import { applyIconButtonTheme } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'applyIconButtonTheme() themes any region, writing only changed tokens; nested regions override their parent and children inherit.',
    expectedBehavior: 'The component follows its region.',
    controls: [
      choice('outer', 'Outer region', 'light', ['light', 'dark']),
      choice('inner', 'Inner region', 'dark', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const outer = doc.createElement('div');
      const inner = doc.createElement('div');
      applyIconButtonTheme(outer, String(v.outer));
      applyIconButtonTheme(inner, String(v.inner));
      outer.style.padding = 'var(--war-space-md)';
      inner.style.padding = 'var(--war-space-md)';
      outer.append(
        row(doc, iconButton(doc, 'Outer', [['icon', 'heart']])),
        inner,
      );
      inner.append(row(doc, iconButton(doc, 'Inner', [['icon', 'heart']])));
      target.append(outer);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
    ]),
);
