import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F05',
    title: 'Focus ring and focus preservation',
    description:
      'A clear focus ring shows for keyboard focus only, and focus stays on the button when its props change.',
    expectedBehavior:
      'Tab to the button and change its size: the ring and focus stay.',
    controls: [choice('size', 'Size', 'md', ['sm', 'md', 'lg'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(toggleButton(doc, 'Bold', [['size', String(v.size)]]));
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['size', 'lg']]),
);
