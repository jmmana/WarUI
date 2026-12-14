import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A08-F04",
  title: "Images in messages with lightbox",
  description: "A message image that opens in a modal lightbox with a close button; Escape closes it. Unsafe URLs are never rendered.",
  expectedBehavior: "Clicking the image opens the lightbox; Escape or the close button closes it.",
  tag: "war-chat-image",
  attributes: [["alt","A small test image"],["src","data:image/png;base64,iVBORw0KGgo="]] as const,
  render(target, values) {
    void values;
    const svg = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAHm3o9QAAAABJRU5ErkJggg==';
    mount(target, 'war-chat-image', { src: svg, alt: 'A small test image' });
  },
});
