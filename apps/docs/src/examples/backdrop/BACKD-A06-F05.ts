import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F05',
    title: 'Exposed parts',
    description:
      'The layer, dim, content, status, spinner, progress, buttons and more are named parts; WAR_BACKDROP_PARTS lists the stable set so pages can style them with ::part().',
    expectedBehavior: 'The progress bar and message are restyled from outside.',
    controls: [check('style', 'Style from outside', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
      ]);
      void doc;
      const sheet = doc.createElement('style');
      sheet.textContent = v.style
        ? 'war-backdrop::part(message){font-weight:700;letter-spacing:.05em}war-backdrop::part(progress-fill){border-radius:0}'
        : '';
      target.append(sheet);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
    ]),
);
