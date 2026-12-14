import { extraExample, mount, sampleMessages } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A10-F07',
  title: 'Display modes: inline, popup, side panel, full screen',
  description: 'One chat instance shown inline, in a popup with a launcher button, in a side panel or full screen.',
  expectedBehavior: 'The conversation and its scroll position survive every mode change.',
  tag: 'war-chat-launcher',
  attributes: [['mode', 'popup'], ['label', 'Help']] as const,
  controls: [
    {
      name: 'mode',
      label: 'mode',
      type: 'select',
      default: 'inline',
      options: ['inline', 'popup', 'panel', 'fullscreen'].map((value) => ({ value, label: value })),
    },
    { name: 'open', label: 'open', type: 'checkbox', default: true },
  ],
  async render(target, values) {
    await import('@warlockcode/warui');
    const launcher = mount(target, 'war-chat-launcher', { label: 'Help' }, { mode: String(values['mode'] ?? 'inline'), open: values['open'] !== false });
    mount(launcher, 'war-chat', { messages: sampleMessages });
  },
});
