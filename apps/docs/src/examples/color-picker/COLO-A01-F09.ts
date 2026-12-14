import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';
import { html } from 'lit';

export default colorpickerExample({
  id: 'COLO-A01-F09',
  title: 'Panel composition',
  expected:
    'Only selected panels render. Removing a panel preserves color. Empty panels fall back to area/hue; duplicates and unknown IDs warn. Listing alpha enables it even when showAlpha is false. Custom panels receive value and setValue.',
  controls: [
    ...(
      ['area', 'hue', 'alpha', 'preview', 'inputs', 'eyedropper'] as const
    ).map((p) => check(p, p, p !== 'eyedropper')),
    check('custom', 'Custom preview'),
  ],
  setup(e, v, log, button) {
    e.panels = (
      ['area', 'hue', 'alpha', 'preview', 'inputs', 'eyedropper'] as const
    ).filter((p) => v[p]);
    if (v.custom)
      e.panelSlots = {
        preview: (context) =>
          html`<button
            @click=${() => context.setValue({ h: 60, s: 70, v: 90 })}
          >
            Set preset (${context.value})
          </button>`,
      };
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
