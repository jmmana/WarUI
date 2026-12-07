import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F05',
    title: 'Focus preservation on prop changes',
    description:
      'Keyboard focus stays on the button when pressed, size, label or badge change.',
    expectedBehavior: 'Focus the button, then change the size: focus stays.',
    controls: [choice('size', 'Size', 'md', ['sm', 'md', 'lg'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Bold', [
        ['size', String(v.size)],
        ['badge', '2'],
      ]);
      target.append(t);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['size', 'lg']]),
);
