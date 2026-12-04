import { button, progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F08',
  title: 'Paused and cancelled states',
  expectedBehavior:
    'Pause or cancel a download at 58%. Resume or restart from the same position using the control that appears.',
  attributes: [['value', '58']],
  controls: [],
  api: [
    {
      kind: 'Methods',
      name: 'pause(), resume(), cancel(), restart()',
      description: 'Change the visible state while keeping the last value.',
    },
  ],
  setup(bar, target) {
    button(target, 'Pause download', () => {
      void bar.pause();
    });
    button(target, 'Cancel download', () => {
      void bar.cancel();
    });
  },
  code: 'await bar.pause();\nawait bar.resume();\nawait bar.cancel();\nawait bar.restart();',
});
