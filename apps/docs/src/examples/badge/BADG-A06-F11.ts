import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

const themes = ['light', 'dark', 'high-contrast'];

export default badgeExample(
  {
    featureId: 'BADG-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'Put data-war-theme on any region (a card, a dialog) and every badge with theme="auto" inside follows its nearest region, including badges inside shadow trees. Only the region attribute is written; nothing global changes. The badge exposes resolvedTheme for scripts.',
    expectedBehavior: 'Each badge follows its own region; the nearest region wins.',
    controls: [
      choice('outer', 'Outer region', 'dark', themes),
      choice('inner', 'Inner region', 'light', themes),
    ],
    api: [
      { kind: 'attribute', name: 'data-war-theme', type: 'light | dark | high-contrast', description: 'Theme region.' },
      { kind: 'property', name: 'resolvedTheme', description: 'Theme the badge renders in.' },
    ],
    render(target, { outer, inner }) {
      const doc = target.ownerDocument;
      const make = (text: string): HTMLElement =>
        badge(doc, '', [['text', text], ['variant', 'primary']]);
      const innerRegion = region(doc, String(inner), make(`inner: ${String(inner)}`));
      const outerRegion = region(doc, String(outer), make(`outer: ${String(outer)}`), innerRegion);
      target.append(outerRegion);
    },
  },
  (frame) =>
    `<div data-war-theme="dark">\n  ${badgeSource(frame, 'in a dark panel', [['variant', 'primary']])}\n</div>`,
);
