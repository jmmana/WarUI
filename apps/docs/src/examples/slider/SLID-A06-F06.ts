import type {
  WarSlider,
  WarSliderDeviceConfirmDetail,
  WarSliderDeviceErrorDetail,
} from '@warlockcode/warui';
import {
  check,
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F06',
    title: 'Smart home and device controls',
    description:
      'Sends changes to an external device handler with a local pending marker, async confirmation, and automatic revert on error.',
    expectedBehavior:
      'Changing the value shows a pending indicator until the device confirms; simulated failures revert to the last confirmed value.',
    controls: [
      choice('latency', 'Device latency (ms)', '500', ['200', '500', '1000']),
      check('fail', 'Simulate device error', false),
    ],
    render(target, { latency, fail }) {
      const doc = target.ownerDocument;
      const ms = Number(latency);
      const shouldFail = Boolean(fail);

      const el = slider(doc, '', [
        ['label', 'Living room dimmer'],
        ['min', '0'],
        ['max', '100'],
        ['value', '40'],
        ['unit', '%'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, 'Confirmed at 40%');
      el.confirm = async (val) => {
        out.textContent = `Sending ${val}% to hub…`;
        await new Promise((resolve) => setTimeout(resolve, ms));
        return !shouldFail;
      };

      el.addEventListener('war-slider-device-confirm', (event) => {
        const detail = (event as CustomEvent<WarSliderDeviceConfirmDetail>)
          .detail;
        out.textContent = `Confirmed at ${detail.confirmedValue}%`;
      });
      el.addEventListener('war-slider-device-error', (event) => {
        const detail = (event as CustomEvent<WarSliderDeviceErrorDetail>)
          .detail;
        out.textContent = `Device failed; reverted to ${detail.revertedTo}%`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Living room dimmer'],
      ['min', '0'],
      ['max', '100'],
      ['value', '40'],
      ['pending', true],
      ['show-value', true],
    ]),
);
