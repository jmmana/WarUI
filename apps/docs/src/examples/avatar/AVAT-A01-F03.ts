import {
  avatar,
  avatarExample,
  avatarSource,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F03',
    title: 'Icon fallback',
    description:
      'When neither image nor name is available a generic icon shows. Replace it with text or the icon slot.',
    expectedBehavior:
      'The built-in person icon shows; entering an icon replaces it, and clearing it brings the built-in icon back.',
    controls: [
      { name: 'icon', label: 'Icon text', type: 'text', default: '' },
    ],
    render(target, { icon }) {
      const attributes: Array<[string, string]> = [];
      if (String(icon).trim()) attributes.push(['fallback-icon', String(icon)]);
      target.append(avatar(target.ownerDocument, '', attributes));
    },
  },
  (frame) => avatarSource(frame, '', [['fallback-icon', '?']]),
);
