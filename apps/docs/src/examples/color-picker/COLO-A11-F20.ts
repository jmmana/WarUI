import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F20',
  title: 'Nested pickers inside dialogs and layered popovers',
  expected:
    'Each Escape closes one layer from the top, closing a parent closes its children first and clicks inside a parent only dismiss the child.',
  controls: [
    check('modal', 'modal child', true),
    check('trap', 'trapFocus', true),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.trapFocus = Boolean(v.trap);
    const child = e.ownerDocument.createElement('war-color-picker') as typeof e;
    child.displayMode = v.modal ? 'modal' : 'popover';
    child.panels = ['area', 'hue'];
    child.layerParent = e;
    e.after(child);
    e.show();
    child.show();
    const report = () => log(`layers open: ${e.layerStack.length}`);
    e.addEventListener('openChange', report);
    child.addEventListener('openChange', report);
    report();
  },
});
