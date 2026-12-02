import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

const attrs = [
  ['text', 'Token'],
  ['variant', 'primary'],
  ['shape', 'rounded'],
] as const;

export default badgeExample(
  {
    featureId: 'BADG-A06-F01',
    title: 'Design tokens',
    description:
      'Every visual detail of the badge reads a --war-badge-* token (radius, border width, padding, gap, font family, size and weight, numeric style, shadow) that defaults to a base --war-* token. Set a token on the page, a theme region or one element: it cascades and never needs extra specificity. A value the browser cannot parse falls back to the property default, so keep values valid.',
    expectedBehavior:
      'Changing a token value restyles the badge live; clearing a token returns to the documented default.',
    controls: [
      choice('radius', 'Radius token', 'default', ['default', '0', '0.25rem', '1rem']),
      choice('border', 'Border width token', 'default', ['default', '0', '3px']),
      choice('padding', 'Padding token', 'default', ['default', '0.25rem', '1.5rem']),
      choice('weight', 'Weight token', 'default', ['default', '400', '800']),
    ],
    api: [
      { kind: 'css-property', name: '--war-badge-radius', description: 'Corner radius.' },
      { kind: 'css-property', name: '--war-badge-border-width', description: 'Border width.' },
      { kind: 'css-property', name: '--war-badge-padding-inline', description: 'Inline padding.' },
      { kind: 'css-property', name: '--war-badge-font-weight', description: 'Font weight.' },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const item = badge(doc, '', [...attrs]);
      const tokens: [string, unknown][] = [
        ['--war-badge-radius', values.radius],
        ['--war-badge-border-width', values.border],
        ['--war-badge-padding-inline', values.padding],
        ['--war-badge-font-weight', values.weight],
      ];
      for (const [name, value] of tokens)
        if (value !== 'default') item.style.setProperty(name, String(value));
      target.append(region(doc, undefined, item));
    },
  },
  (frame) =>
    `${badgeSource(frame, '', [...attrs])}\n/* page, theme or element */\nwar-badge { --war-badge-radius: 0.25rem; --war-badge-font-weight: 800; }`,
);
