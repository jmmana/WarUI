import {
  action,
  check,
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F02',
    title: 'Full-page overlay',
    description:
      'Covers the whole viewport above other layers for route changes and heavy operations, marks the page busy and blocks it until the work ends. `zIndex` sets the layering. The layer cannot be dismissed by the user; here a cancel button and a timer end it.',
    expectedBehavior:
      'The page is covered until loading ends; the demo ends it with the cancel button or after four seconds.',
    controls: [
      check('active', 'Active', false),
      check('backdrop', 'Blurred backdrop', true),
      num('zIndex', 'Layer (z-index)', 1000, 0, 100000),
    ],
    render(target, { active, backdrop, zIndex }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['fullscreen', true],
        ['label', 'Processing payment'],
        ['z-index', String(zIndex)],
        ['cancelable', true],
        ['cancel-label', 'Stop demo'],
        ...(backdrop === true ? ([['backdrop-blur', '4']] as const) : []),
      ]);
      let timer: ReturnType<typeof setTimeout> | undefined;
      const stop = (): void => {
        clearTimeout(timer);
        void spinner.hide();
      };
      const start = (): void => {
        void spinner.show();
        clearTimeout(timer);
        timer = setTimeout(stop, 4000);
      };
      spinner.addEventListener('war-cancel', stop);
      target.append(
        panel(
          doc,
          paragraph(doc, 'Checkout'),
          action(doc, 'Pay now', start),
          spinner,
        ),
      );
      if (active === true) start();
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['fullscreen', true],
      ['loading', true],
      ['z-index', '1000'],
      ['label', 'Processing payment'],
    ]),
);
