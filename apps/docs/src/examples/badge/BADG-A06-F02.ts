import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

const variants = ['primary', 'success', 'warning', 'danger'];

export default badgeExample(
  {
    featureId: 'BADG-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'The theme attribute switches the colour tokens of one badge in pure CSS, so there is no flicker. Auto (the default) follows the nearest data-war-theme region and then the system colour scheme. Both themes are tuned for AA contrast; forced-colours and print output use system colours.',
    expectedBehavior:
      'Choosing a theme switches the badge colours immediately; auto follows the system.',
    controls: [choice('theme', 'Theme', 'auto', ['light', 'dark', 'auto'])],
    api: [
      { kind: 'attribute', name: 'theme', type: 'light | dark | auto', description: 'Colour theme of the badge.' },
    ],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      target.append(
        region(
          doc,
          String(theme),
          ...variants.map((variant) =>
            badge(doc, '', [
              ['text', variant],
              ['variant', variant],
              ['theme', String(theme)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'success'],
      ['variant', 'success'],
      ['theme', 'dark'],
    ]),
);
