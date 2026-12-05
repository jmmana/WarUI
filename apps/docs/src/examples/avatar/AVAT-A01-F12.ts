import {
  avatar,
  avatarExample,
  avatarSource,
  samplePicture,
  status,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F12',
    title: 'Animated and video avatars',
    description:
      'Play a short decorative motion on pointer hover or keyboard focus. Motion follows the selected preference and the operating system reduced-motion setting.',
    expectedBehavior:
      'Hover or focus the avatar to see a brief motion. Select reduce to disable it; auto respects the browser preference.',
    controls: [
      {
        name: 'motion',
        label: 'Motion preference',
        type: 'select',
        default: 'auto',
        options: ['auto', 'reduce', 'full'],
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const motion = String(values.motion ?? 'auto');
      const node = avatar(doc, '', [
        ['name', 'Ada Lovelace'],
        ['alt', 'Animated portrait of Ada Lovelace'],
        ['src', samplePicture('Ada')],
        ['motion', motion],
      ]);
      const line = status(doc, 'Hover or focus the avatar to preview motion.');
      const play = () => {
        const reduced =
          doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
            .matches ?? false;
        if (motion === 'reduce' || (motion === 'auto' && reduced)) {
          line.textContent = 'Motion is disabled by the selected preference.';
          return;
        }
        node.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.08)' },
            { transform: 'scale(1)' },
          ],
          { duration: 420, easing: 'ease-out' },
        );
        line.textContent = 'Short decorative motion played.';
      };
      node.addEventListener('pointerenter', play);
      node.addEventListener('focusin', play);
      target.append(node, line);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['alt', 'Animated portrait of Ada Lovelace'],
      ['motion', 'auto'],
    ]),
);

