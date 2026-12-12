import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';
import { html } from 'lit';

export default colorpickerExample({
  id: 'COLO-A01-F07',
  title: 'Custom trigger and anchor',
  expected:
    'Supply a focusable control. triggerProps exposes ARIA and activation handlers; the render callback receives value/open. A separate anchor changes positioning while focus returns to the trigger.',
  controls: [
    choice('template', 'Trigger template', 'button', [
      'button',
      'chip',
      'link',
    ]),
    check('anchor', 'Separate anchor'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.trigger = 'custom';
    e.triggerSlot = (context) =>
      v.template === 'link'
        ? html`<a
            href="#picker"
            @click=${(event: Event) => event.preventDefault()}
            >Paint ${context.value}</a
          >`
        : html`<button type="button">
            ${v.template === 'chip' ? 'Color chip' : 'Choose paint'}:
            ${context.value}
          </button>`;
    if (v.anchor) e.anchorElement = e.parentElement ?? undefined;
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
