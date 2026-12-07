import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A01-F14',
    title: 'High-emphasis call-to-action',
    description:
      'CTA modifier increases size, typography weight, and optional reduced-motion-safe finite attention animation.',
    expectedBehavior:
      'Enabling cta increases prominence beside a standard button; attention plays a subtle animation unless reduced motion is active.',
    controls: [
      check('cta', 'CTA', true),
      check('attention', 'Attention animation', false),
      choice('variant', 'Variant', 'solid', ['solid', 'gradient']),
    ],
    render(target, { cta, attention, variant }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.alignItems = 'center';
      row.style.gap = 'var(--war-space-md)';

      const attrs: [string, string | true][] = [['variant', String(variant)]];
      if (cta) attrs.push(['cta', true]);
      if (attention) attrs.push(['attention', true]);

      row.append(
        button(doc, 'Get started', attrs),
        button(doc, 'Learn more', [['variant', 'outlined']]),
      );
      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, 'Get started', [
      ['variant', 'gradient'],
      ['cta', true],
    ]),
);
