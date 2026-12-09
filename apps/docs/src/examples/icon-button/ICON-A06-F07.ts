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
import { createIconButtonTheme } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F07',
    title: 'Brand theming kit',
    description:
      'createIconButtonTheme() turns a brand colour, radius and font into tokens, checks contrast per state and returns css to paste.',
    expectedBehavior: 'A full theme appears with contrast results.',
    controls: [
      {
        name: 'brand',
        label: 'Brand colour',
        type: 'text',
        default: String.fromCharCode(35) + '1a4fd0',
      },
      {
        name: 'radius',
        label: 'Radius (px)',
        type: 'number',
        default: 12,
        min: 0,
        max: 32,
      },
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const theme = createIconButtonTheme({
        color: String(v.brand),
        radius: `${Number(v.radius)}px`,
      });
      const btn = iconButton(doc, 'Like', [['icon', 'heart']]);
      for (const [k, val] of Object.entries(theme.tokens))
        btn.style.setProperty(k, val);
      const log = readout(
        doc,
        theme.contrast
          .map(
            (c) =>
              `${c.state}: ${c.ratio ?? 'n/a'} ${c.pass ? 'pass' : 'fail'}`,
          )
          .join(' | '),
      );
      const pre = doc.createElement('pre');
      pre.textContent = theme.css;
      target.append(row(doc, btn), log, pre);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
    ]),
);
