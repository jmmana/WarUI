import type { WarSlider, WarSliderScheduleDetail } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F07',
    title: 'Time-limited and scheduled values',
    description:
      'Applies a temporary value boost for a configured duration and automatically returns to the baseline value when the timer expires.',
    expectedBehavior:
      'Starting the boost moves the slider to 26 °C with a countdown; cancelling or waiting until expiry restores 20 °C.',
    controls: [
      choice('time', 'Boost duration (ms)', '4000', ['2000', '4000', '8000']),
    ],
    render(target, { time }) {
      const doc = target.ownerDocument;
      const durationMs = Number(time);

      const el = slider(doc, '', [
        ['label', 'Heater target'],
        ['min', '15'],
        ['max', '30'],
        ['value', '20'],
        ['unit', '°C'],
        ['show-value', true],
      ]) as WarSlider;
      el.schedule = {
        value: 26,
        durationMs,
        returnTo: 20,
        label: 'Boost',
      };

      const out = readout(doc, 'Schedule idle at 20 °C');
      el.addEventListener('war-slider-schedule-start', (event) => {
        const detail = (event as CustomEvent<WarSliderScheduleDetail>).detail;
        out.textContent = `Boost active (${detail.remainingMs} ms remaining)`;
      });
      el.addEventListener('war-slider-schedule-end', (event) => {
        const detail = (event as CustomEvent<WarSliderScheduleDetail>).detail;
        out.textContent = `Schedule ended; returned to ${detail.value} °C`;
      });
      el.addEventListener('war-slider-schedule-cancel', (event) => {
        const detail = (event as CustomEvent<WarSliderScheduleDetail>).detail;
        out.textContent = `Schedule cancelled; returned to ${detail.value} °C`;
      });

      const startBtn = actionButton(doc, 'Start boost', () => {
        el.startSchedule();
      });
      const restartBtn = actionButton(doc, 'Restart', () => {
        el.restartSchedule();
      });
      const cancelBtn = actionButton(doc, 'Cancel', () => {
        el.cancelSchedule();
      });

      target.append(
        stack(doc, el, row(doc, startBtn, restartBtn, cancelBtn), out),
      );
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Heater target'],
      ['min', '15'],
      ['max', '30'],
      ['value', '20'],
      ['unit', '°C'],
      ['show-value', true],
    ]),
);
