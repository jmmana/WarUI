import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F09',
    title: '44px touch targets',
    description:
      'On coarse pointers every size reaches a 44 px target, even size sm and compact density.',
    expectedBehavior: 'Use touch emulation: the small button is still 44 px.',
    controls: [choice('size', 'Size', 'sm', ['sm', 'md'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(
        toggleButton(doc, 'Bold', [
          ['size', String(v.size)],
          ['density', 'compact'],
        ]),
      );
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Bold', [
      ['size', 'sm'],
      ['density', 'compact'],
    ]),
);
