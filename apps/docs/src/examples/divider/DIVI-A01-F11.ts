import {
  check,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F11',
    title: 'Hairline and device-pixel lines',
    description:
      'Renders crisp one-device-pixel lines on any density. Zoom does not blur them.',
    expectedBehavior:
      'With the toggle on, the line is one device pixel wide (1 CSS pixel at 1x, 0.5 at 2x, about 0.34 at 3x) and stays crisp when the page is zoomed. With it off the line uses the normal border width.',
    controls: [check('hairline', 'Hairline', true)],
    api: [
      {
        kind: 'Attribute',
        name: 'hairline',
        type: 'boolean',
        description:
          'Draws a one-device-pixel line, derived from the display resolution. Overrides thickness.',
      },
    ],
    render(target, { hairline }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, hairline === true ? [['hairline', true]] : []),
        ),
      );
    },
  },
  (frame) => dividerSource(frame, [['hairline', true]]),
);
