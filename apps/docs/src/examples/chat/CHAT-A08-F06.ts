import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A08-F06",
  title: "Generated image placeholder and reveal",
  description: "While an image is generated a shimmering placeholder with a progress bar holds its place; when ready the image is revealed. Reduced motion stops the shimmer.",
  expectedBehavior: "The placeholder shows progress and is replaced by the image at the end.",
  tag: "war-chat-image",
  attributes: [["generating",true]] as const,
  render(target, values) {
    void values;
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAHm3o9QAAAABJRU5ErkJggg==';
    const img = mount<HTMLElement & { progress: number; generating: boolean }>(target, 'war-chat-image', { src: png, alt: 'Generated image', generating: true, progress: 0 });
    const t = setInterval(() => {
      img.progress = Math.min(1, img.progress + 0.2);
      if (img.progress >= 1) { img.generating = false; clearInterval(t); }
    }, 500);
  },
});
