import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F02',
  title: 'Controlled mode with value and valueChange',
  description:
    'The host owns the value. The picker always shows the value property and only requests changes through value-change.',
  expectedBehavior:
    'Typing a date emits value-change but the input returns to the host value unless "Host accepts changes" is on. Setting the value from code updates the display without emitting. A null value is an empty controlled picker.',
  controls: [check('accept', 'Host accepts changes', false)],
  api: [
    {
      kind: 'Property',
      name: 'value',
      type: 'unknown',
      description:
        'Controlled value. undefined means uncontrolled; null means controlled-empty.',
    },
    {
      kind: 'Event',
      name: 'war-value-change',
      type: 'CustomEvent<{ value, previousValue, source }>',
      description: 'A request to change the value.',
    },
  ],
  attributes: [],
  script:
    "picker.value = new Date('2024-03-15T10:30:00Z');\npicker.addEventListener('war-value-change', (e) => {\n  picker.value = e.detail.value; // accept the change\n});",
  props: () => ({ value: new Date('2024-03-15T10:30:00Z') }),
  setup(h, v) {
    if (v.accept === true)
      h.el.addEventListener('war-value-change', (e) => {
        h.el.value = (e as CustomEvent<{ value: unknown }>).detail.value;
      });
    h.button('Host sets 2030-06-01 (no event)', () => {
      h.el.value = new Date('2030-06-01T08:00:00Z');
    });
    h.button('Host sets null (controlled-empty)', () => {
      h.el.value = null;
    });
  },
});
