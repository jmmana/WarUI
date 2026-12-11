import { extraExample, mount, button } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A02-F04',
  title: 'Rotating status text with shimmer',
  description: 'A one-line activity text with a shimmer sweep; a new text slides in while the old one slides out.',
  expectedBehavior: 'Each activity replaces the previous one with a vertical slide.',
  tag: 'war-chat-activity',
  attributes: [['activity', 'Searching the web'], ['shimmer', true]] as const,
  controls: [{ name: 'shimmer', label: 'Shimmer', type: 'checkbox', default: true }],
  render(target, values) {
    const el = mount<HTMLElement & { activity: string }>(target, 'war-chat-activity', { activity: 'Searching the web' }, { shimmer: values['shimmer'] !== false });
    const steps = ['Searching the web', 'Reading 4 sources', 'Comparing results', 'Writing'];
    let i = 0;
    button(target, 'Play', () => {
      i = (i + 1) % steps.length;
      el.activity = steps[i]!;
    });
  },
});
