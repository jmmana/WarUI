import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F08',
    title: 'Loading and busy states',
    description:
      'Shows a busy indicator while a server saves the value, locking the thumb with `aria-busy` and offering a retry action on failure.',
    expectedBehavior:
      'Changing the value enters a busy state while saving; in failure mode, an error message and Retry button appear.',
    controls: [
      choice('mode', 'Server response', 'delay', ['delay', 'fail', 'idle']),
    ],
    render(target, { mode }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Cloud sync limit'],
        ['min', '0'],
        ['max', '100'],
        ['step', '10'],
        ['value', '40'],
        ['show-value', true],
      ]);
      const status = readout(doc, 'Move the slider to trigger a save.');

      const simulateSave = () => {
        if (mode === 'idle') return;
        el.setAttribute('loading', '');
        el.removeAttribute('loading-error');
        status.textContent = 'Saving to server…';
        window.setTimeout(() => {
          el.removeAttribute('loading');
          if (mode === 'fail') {
            el.setAttribute('loading-error', 'Network error while saving.');
            status.textContent = 'Save failed. Click Retry to try again.';
          } else {
            status.textContent = 'Saved successfully.';
          }
        }, 700);
      };

      el.addEventListener('war-slider-change', simulateSave);
      el.addEventListener('war-slider-retry', () => {
        el.setAttribute('loading', '');
        el.removeAttribute('loading-error');
        status.textContent = 'Retrying save…';
        window.setTimeout(() => {
          el.removeAttribute('loading');
          status.textContent = 'Retry succeeded.';
        }, 500);
      });

      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Cloud sync limit'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['loading', true],
      ['show-value', true],
    ]),
);
