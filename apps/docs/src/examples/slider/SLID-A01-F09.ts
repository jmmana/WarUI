import {
  check,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F09',
    title: 'Controlled mode',
    description:
      'Lets the host own the value and accept or refuse change requests without update loops.',
    expectedBehavior:
      'When accepting updates, the host applies requested values; when refusing, the slider stays at the host value.',
    controls: [check('accept', 'Accept host updates', true)],
    render(target, { accept }) {
      const doc = target.ownerDocument;
      let hostValue = 40;
      const el = slider(doc, '', [
        ['label', 'Controlled level'],
        ['value', String(hostValue)],
        ['controlled', true],
        ['show-value', true],
      ]) as HTMLElement & { value: number };
      const status = readout(doc, `Host value: ${hostValue}`);
      el.addEventListener('war-slider-input', (event) => {
        const next = (event as CustomEvent<{ rawValue: number }>).detail.rawValue;
        if (accept) {
          hostValue = next;
          el.value = hostValue;
          status.textContent = `Host accepted: ${hostValue}`;
        } else {
          status.textContent = `Host refused ${next}; staying at ${hostValue}`;
        }
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Controlled level'],
      ['value', '40'],
      ['controlled', true],
      ['show-value', true],
    ]),
);
