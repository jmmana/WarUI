import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F11',
    title: 'Hairline and device-pixel lines',
    description: 'Render a crisp one-device-pixel line on any density.',
    expectedBehavior:
      'The line is one device pixel thick, whatever the zoom or density.',
    controls: [check('hairline', 'Hairline', true)],
    render(target, { hairline }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', []);
      el.toggleAttribute('hairline', hairline === true);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['hairline', true]]),
);
