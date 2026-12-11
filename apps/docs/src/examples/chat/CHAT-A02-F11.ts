import { extraExample, mount, status } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A02-F11',
  title: 'Motion preference and master switch',
  description: 'One property controls all motion: auto follows prefers-reduced-motion, full and reduced force a level, none disables every animation.',
  expectedBehavior: 'With reduced there is no translation, scaling, shimmer sweep or caret blink; with none nothing animates.',
  tag: 'war-chat-activity',
  attributes: [['motion', 'auto']] as const,
  controls: [
    {
      name: 'motion',
      label: 'motion',
      type: 'select',
      default: 'auto',
      options: ['auto', 'full', 'reduced', 'none'].map((value) => ({ value, label: value })),
    },
  ],
  async render(target, values) {
    await import('@warlockcode/warui');
    const motion = String(values['motion'] ?? 'auto');
    const el = mount<HTMLElement & { activity: string }>(target, 'war-chat-activity', { activity: 'Searching the web' }, { motion, shimmer: true });
    mount(target, 'war-chat-typing-indicator', {}, { motion });
    const out = status(target);
    const steps = ['Searching the web', 'Reading 4 sources', 'Writing'];
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      el.activity = steps[i % steps.length]!;
      out.textContent = `motion=${motion}, resolved=${el.getAttribute('data-motion') ?? ''}`;
    }, 1500);
    target.addEventListener('war-example-dispose', () => clearInterval(timer));
  },
});
