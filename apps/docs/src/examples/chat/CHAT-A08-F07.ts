import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A08-F07",
  title: "Audio parts",
  description: "A voice message part with a play and pause button, progress and an accessible time display.",
  expectedBehavior: "The button toggles playback; the time shows elapsed and total.",
  tag: "war-chat-audio",
  attributes: [["src","/audio/sample.mp3"],["label","Voice note"],["duration","12"]] as const,
  render(target, values) {
    void values;
    mount(target, 'war-chat-audio', { src: '/audio/sample.mp3', label: 'Voice note', duration: 12 });
  },
});
