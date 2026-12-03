import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F06',
    title: 'Copy as an image',
    description:
      'Copies an image or canvas as PNG where the browser supports it. Otherwise the value text is copied as a fallback, or unsupported is reported.',
    expectedBehavior:
      'Paste into an image-capable app to get the drawing. Browsers without image clipboard support copy the alt text.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const canvas = doc.createElement('canvas');
      canvas.id = 'copy-a01-f06-canvas';
      canvas.width = 120;
      canvas.height = 60;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Blue rectangle');
      const context = canvas.getContext('2d');
      if (context) {
        context.fillStyle = '#2563eb';
        context.fillRect(0, 0, 120, 60);
      }
      target.append(canvas, doc.createElement('br'));
      copyButton(target, 'Copy image', [
        ['format', 'image'],
        ['image', '#copy-a01-f06-canvas'],
        ['value', 'Blue rectangle'],
      ]);
    },
  },
  (frame) =>
    '<canvas id="chart"></canvas>\n' +
    copyButtonSource(frame, 'Copy image', [
      ['format', 'image'],
      ['image', '#chart'],
      ['value', 'Chart: sales by month'],
    ]),
);
