import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F11',
    title: 'Pseudo-localized text',
    description: 'Expand translated labels to reveal clipping and layout issues.',
    expectedBehavior: 'Change the control and observe the rendered avatar update immediately.',
    controls: [{ name: 'value', label: 'Pseudo-localized text', type: 'select', default: 'true', options: ['false', 'true'] }],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['pseudo-locale', String(values.value ?? 'true')]]);
      target.append(node);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['pseudo-locale', 'true']]),
);
