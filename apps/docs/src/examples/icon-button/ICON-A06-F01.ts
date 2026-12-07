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

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F01',
    title: 'Design tokens',
    description:
      'Every visual detail reads a --war-icon-button-* token; set it on the page, a theme or one element without extra specificity.',
    expectedBehavior: 'The WarIconButton restyles live.',
    controls: [
      {
        name: 'radius',
        label: 'Radius (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 32,
      },
      {
        name: 'padding',
        label: 'Padding (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 24,
      },
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Like', [['icon', 'heart']]);
      btn.style.setProperty(
        '--war-icon-button-radius',
        `${Number(v.radius)}px`,
      );
      btn.style.setProperty(
        '--war-icon-button-padding',
        `${Number(v.padding)}px`,
      );
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
    ]),
);
