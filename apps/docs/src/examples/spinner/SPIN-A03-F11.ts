import {
  action,
  check,
  eventLog,
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F11',
    title: 'Cancel action in the overlay',
    description:
      'Adds an optional cancel button after `cancelDelay` milliseconds that raises `war-cancel` once so the host can abort the work. The spinner never cancels work by itself.',
    expectedBehavior:
      'The cancel button appears after the delay and logs `war-cancel` once when activated.',
    controls: [
      check('cancelable', 'Cancelable', true),
      num('cancelDelay', 'Cancel delay (ms)', 800, 0, 5000),
    ],
    render(target, { cancelable, cancelDelay }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['overlay', true],
        ['loading', true],
        ['label', 'Exporting report'],
        ['cancel-delay', String(cancelDelay)],
        ...(cancelable === true ? ([['cancelable', true]] as const) : []),
      ]);
      const log = eventLog(doc);
      spinner.addEventListener('war-cancel', (event) => {
        const detail = (event as CustomEvent<{ elapsed: number }>).detail;
        log.add(`war-cancel (elapsed: ${detail.elapsed} ms)`);
      });

      const wrapper = doc.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.gap = 'var(--war-space-sm)';
      wrapper.append(
        panel(
          doc,
          paragraph(doc, 'Monthly export'),
          paragraph(doc, 'Preparing CSV archive…'),
          spinner,
        ),
        action(doc, 'Restart export', () => {
          void spinner.hide().then(() => spinner.show());
        }),
        log.element,
      );
      target.append(wrapper);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['cancelable', true],
      ['cancel-delay', '800'],
    ]),
);
