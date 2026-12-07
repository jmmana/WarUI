import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F11',
    title: 'aria-disabled and aria-readonly',
    description:
      'disabled sets aria-disabled and leaves tab order; read-only sets aria-readonly and stays focusable but cannot change.',
    expectedBehavior: 'Compare Tab behaviour of the three buttons.',
    controls: [check('read-only', 'Include read-only', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(
        toggleButton(doc, 'Normal', []),
        toggleButton(doc, 'Disabled', [['disabled', true]]),
        ...(v['read-only']
          ? [toggleButton(doc, 'Read-only', [['read-only', true]])]
          : []),
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['read-only', true]]),
);
