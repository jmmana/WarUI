import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F12',
    title: 'Vertical writing mode',
    description: 'Render avatar label and subtitle in horizontal or vertical writing modes.',
    expectedBehavior: 'Change the control and observe the rendered avatar update immediately.',
    controls: [{ name: 'value', label: 'Vertical writing mode', type: 'select', default: 'vertical-rl', options: ['horizontal-tb', 'vertical-rl', 'vertical-lr'] }],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['writing-mode', String(values.value ?? 'vertical-rl')]]);
      target.append(node);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['writing-mode', 'vertical-rl']]),
);
