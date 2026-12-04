import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F01',
    title: 'Right-to-left mirroring',
    description: 'Switch text direction to verify mirrored avatar and group layout with inherited direction.',
    expectedBehavior: 'Change the control and observe the rendered avatar update immediately.',
    controls: [{ name: 'value', label: 'Right-to-left mirroring', type: 'select', default: 'rtl', options: ['ltr', 'rtl', 'auto'] }],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['dir', String(values.value ?? 'rtl')]]);
      target.append(node);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['dir', 'rtl']]),
);
