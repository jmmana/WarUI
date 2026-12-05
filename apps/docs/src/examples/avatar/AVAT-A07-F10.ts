import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F10',
    title: 'Localized abbreviations',
    description: 'Long identity labels remain readable when abbreviated by grapheme.',
    expectedBehavior: 'Change the control and observe the rendered avatar update immediately.',
    controls: [{ name: 'value', label: 'Localized abbreviations', type: 'select', default: 'en', options: ['en', 'fr', 'ja'] }],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['lang', String(values.value ?? 'en')]]);
      target.append(node);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['lang', 'en']]),
);
