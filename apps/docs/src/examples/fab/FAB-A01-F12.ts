import { check, fab, fabExample, fabSource } from '../../lib/fab-example.js';

const avatar =
  'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 8 8%27%3E%3Crect width=%278%27 height=%278%27 fill=%27%23888%27/%3E%3C/svg%3E';

export default fabExample(
  {
    featureId: 'FAB-A01-F12',
    title: 'Custom content slot',
    description:
      'The default slot takes custom markup such as an avatar or image that replaces the icon. It is clipped to the shape and the layout stays stable.',
    expectedBehavior:
      'The image fills the circular button; removing the content restores the icon.',
    controls: [check('content', 'Custom content', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = fab(doc, '', [
        ['label', 'Profile'],
        ['icon', '+'],
      ]);
      if (values.content) {
        const image = doc.createElement('img');
        image.alt = '';
        image.src = avatar;
        element.append(image);
      }
      target.append(element);
    },
  },
  (frame) =>
    fabSource(frame, '<img alt="" src="avatar.png">', [['label', 'Profile']]),
);
