import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F12',
    title: 'Inverse / on-dark rendering',
    description:
      'Remaps every variant and focus ring for dark or brand-colored banners inside a light theme.',
    expectedBehavior:
      'Enabling inverse makes solid, outlined, and ghost buttons clearly legible over dark banner surfaces.',
    controls: [
      check('inverse', 'Inverse', true),
      {
        name: 'bannerColor',
        label: 'Banner color',
        type: 'text',
        default: '#111827',
      },
      choice('variant', 'Variant', 'outlined', variants),
    ],
    render(target, { inverse, bannerColor, variant }) {
      const doc = target.ownerDocument;
      const banner = doc.createElement('div');
      banner.style.display = 'flex';
      banner.style.gap = 'var(--war-space-sm)';
      banner.style.padding = 'var(--war-space-lg)';
      banner.style.borderRadius = 'var(--war-radius-md)';
      banner.style.background = String(bannerColor || '#111827');
      if (inverse) banner.setAttribute('data-war-inverse', '');

      for (const v of ['solid', String(variant), 'ghost']) {
        banner.append(button(doc, v, [['variant', v]]));
      }
      target.append(banner);
    },
  },
  (frame) =>
    buttonSource(frame, 'Get started', [
      ['variant', 'outlined'],
      ['inverse', true],
    ]),
);
