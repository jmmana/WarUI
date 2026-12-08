import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F20',
  title: 'Opt-In Local Performance Instrumentation',
  description:
    'perf-marks writes User Timing marks that stay in the local performance timeline.',
  expectedBehavior:
    'The log lists local war-btn marks and nothing is sent anywhere.',
  markup: `<war-button perf-marks>Measured</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    button?.addEventListener('click', () => {
      setTimeout(() => {
        log(
          'marks: ' +
            [
              ...new Set(
                performance
                  .getEntriesByType('mark')
                  .map((m) => m.name)
                  .filter((n) => n.startsWith('war-btn:')),
              ),
            ].join(', '),
        );
      }, 20);
    });
    setProps(button, { onActivate: () => undefined });
  },
});
