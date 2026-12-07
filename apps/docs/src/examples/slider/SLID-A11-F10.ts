import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  check,
  choice,
  preformatted,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Exposes stable data-testid selectors on parts, a complete JSON state snapshot via getState(), and a bounded eventLog that can be stripped for production.',
    expectedBehavior:
      'Running actions updates the getState() snapshot and eventLog; disabling testHooks strips them.',
    controls: [
      choice('action', 'Action', 'step-up', ['step-up', 'set-75', 'reset']),
      check('testHooks', 'Test hooks enabled', true),
    ],
    render(target, { action, testHooks }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Hooked slider'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '20'],
        ['value', '20'],
        ['step', '5'],
        ['data-testid', 'demo-slider'],
        ['show-value', true],
      ]) as WarSlider;
      el.testHooks = Boolean(testHooks);

      const snapshotPre = preformatted(doc);
      const refresh = () => {
        snapshotPre.textContent = JSON.stringify(
          {
            thumbTestId: el.shadowRoot
              ?.querySelector('[part="thumb"]')
              ?.getAttribute('data-testid'),
            state: el.getState(),
            eventLog: el.eventLog,
          },
          null,
          2,
        );
      };

      const runBtn = actionButton(doc, 'Run action', () => {
        if (action === 'step-up') el.stepUp(2);
        else if (action === 'set-75') el.setValue(75);
        else el.reset();
        void el.updateComplete.then(refresh);
      });

      void el.updateComplete.then(refresh);
      target.append(stack(doc, el, row(doc, runBtn), snapshotPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Hooked slider'],
      ['min', '0'],
      ['max', '100'],
      ['default-value', '20'],
      ['value', '20'],
      ['data-testid', 'demo-slider'],
      ['test-hooks', frame.testHooks ? true : 'false'],
      ['show-value', true],
    ]),
);
