import { cardExample, check } from '../../lib/card-example.js';

const AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' fill='%2370a'/></svg>";

export default cardExample({
  featureId: 'CARD-A04-F05',
  title: 'Icon-only and avatar leading content',
  expectedBehavior:
    'The avatar or icon sits before the title block, centred on it. Without an image the avatar shows initials.',
  controls: [
    check('avatar', 'Avatar image', true),
    check('icon', 'Icon (when no avatar)', false),
    check('broken', 'Broken avatar URL', false),
  ],
  attributes: { heading: 'Ada Lovelace', subtitle: 'Analyst' },
  markup: '<p>Available Monday to Thursday.</p>',
  apply(card, values) {
    if (values.avatar) {
      card.setAttribute('avatar', values.broken ? 'missing.png' : AVATAR);
      card.setAttribute('avatar-label', 'Ada Lovelace');
    }
    if (values.icon) card.setAttribute('icon', '\u2605');
  },
});
