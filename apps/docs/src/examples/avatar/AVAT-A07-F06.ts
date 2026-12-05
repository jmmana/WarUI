import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F06',
    title: 'Bidirectional mixed text',
    description: 'Mixed Arabic and Latin labels retain readable bidirectional ordering.',
    expectedBehavior: 'Change the control and observe the rendered avatar update immediately.',
    controls: [{ name: 'value', label: 'Bidirectional mixed text', type: 'select', default: 'auto', options: ['auto', 'ltr', 'rtl'] }],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['dir', String(values.value ?? 'auto')]]);
      target.append(node);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['dir', 'auto']]),
);
