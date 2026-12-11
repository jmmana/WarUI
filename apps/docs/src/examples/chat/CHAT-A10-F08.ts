import { extraExample, mount, button } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A10-F08',
  title: 'Compact transcript mode',
  description: 'A read-only, print-friendly presentation of a finished conversation: no composer, no actions, optional role labels.',
  expectedBehavior: 'The composer and actions are absent and the print preview shows the full conversation without clipping.',
  tag: 'war-chat-readonly-transcript',
  attributes: [['role-labels', true]] as const,
  controls: [
    { name: 'roleLabels', label: 'Role labels', type: 'checkbox', default: true },
    { name: 'expand', label: 'Expand reasoning', type: 'checkbox', default: false },
  ],
  async render(target, values) {
    await import('@warlockcode/warui');
    mount(target, 'war-chat-readonly-transcript', {
      roleLabels: values['roleLabels'] !== false,
      expandReasoning: values['expand'] === true,
      messages: [
        { id: 'u1', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'How do I reset my password?' }] },
        { id: 'a1', role: 'assistant', status: 'complete', parts: [
          { type: 'reasoning', text: 'The account page has a reset link.' },
          { type: 'text', text: 'Open Settings, then run:\n```sh\nauth reset --email you@example.org\n```' },
        ] },
      ],
    });
    button(target, 'Print preview', () => target.ownerDocument.defaultView?.print());
  },
});
