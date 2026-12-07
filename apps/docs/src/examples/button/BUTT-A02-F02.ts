import type { WarButtonCustomSize } from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F02',
    title: 'Custom size via object or CSS variables',
    description:
      'Supply an explicit size object (height, paddingInline, fontSize, iconSize, gap) or override --war-button-* CSS custom properties.',
    expectedBehavior:
      'Adjusting any slider updates the button immediately. Prop-object mode and CSS-variable mode produce visually identical results, and omitted keys inherit from md.',
    controls: [
      {
        name: 'height',
        label: 'Height (px)',
        type: 'number',
        default: 56,
        min: 16,
        max: 96,
      },
      {
        name: 'paddingInline',
        label: 'Padding inline (px)',
        type: 'number',
        default: 28,
        min: 4,
        max: 64,
      },
      {
        name: 'fontSize',
        label: 'Font size (px)',
        type: 'number',
        default: 20,
        min: 10,
        max: 32,
      },
      {
        name: 'iconSize',
        label: 'Icon size (px)',
        type: 'number',
        default: 24,
        min: 12,
        max: 40,
      },
      {
        name: 'gap',
        label: 'Gap (px)',
        type: 'number',
        default: 12,
        min: 2,
        max: 24,
      },
      choice('mode', 'Mode', 'prop-object', ['prop-object', 'css-variables']),
    ],
    render(target, { height, paddingInline, fontSize, iconSize, gap, mode }) {
      const doc = target.ownerDocument;
      const el = button(doc, 'Custom action', [
        ['start-icon', 'plus'],
      ]) as HTMLElement & {
        size: string | WarButtonCustomSize;
      };
      const h = `${Number(height)}px`;
      const pi = `${Number(paddingInline)}px`;
      const fs = `${Number(fontSize)}px`;
      const is = `${Number(iconSize)}px`;
      const g = `${Number(gap)}px`;

      if (mode === 'css-variables') {
        el.style.setProperty('--war-button-height', h);
        el.style.setProperty('--war-button-padding-inline', pi);
        el.style.setProperty('--war-button-font-size', fs);
        el.style.setProperty('--war-button-icon-size', is);
        el.style.setProperty('--war-button-gap', g);
      } else {
        el.size = {
          height: h,
          paddingInline: pi,
          fontSize: fs,
          iconSize: is,
          gap: g,
        };
      }

      target.append(el);
      const note = doc.createElement('p');
      note.style.marginTop = 'var(--war-space-sm)';
      note.style.fontSize = 'var(--war-font-size-xs)';
      note.textContent =
        Number(height) < 24
          ? 'Target-size note: heights below 24px require hitArea="aa" or "aaa" to meet WCAG 2.5.8.'
          : `mode=${String(mode)} (${h} height, ${pi} paddingInline, ${fs} fontSize)`;
      target.append(note);
    },
  },
  (frame) =>
    buttonSource(frame, 'Custom action', [
      [
        'style',
        '--war-button-height: 56px; --war-button-padding-inline: 28px; --war-button-font-size: 1.25rem;',
      ],
    ]),
);
