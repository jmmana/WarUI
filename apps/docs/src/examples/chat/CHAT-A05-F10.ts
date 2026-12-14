import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A05-F10",
  title: "Voice dictation",
  description: "A microphone toggle over the browser speech recognition. Interim text is live; final text is sent to the host. Shows a message when unsupported.",
  expectedBehavior: "Where supported, speaking fills the field; elsewhere the control explains it is unavailable.",
  tag: "war-chat-voice",
  attributes: [] as const,
  render(target, values) {
    void values;
    const field = target.ownerDocument.createElement('input');
    field.setAttribute('aria-label', 'Message');
    const voice = mount(target, 'war-chat-voice');
    voice.addEventListener('war-chat-voice-final', (e) => {
      field.value += (e as CustomEvent<{ text: string }>).detail.text;
    });
    target.prepend(field);
  },
});
