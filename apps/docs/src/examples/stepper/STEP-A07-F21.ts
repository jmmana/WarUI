import { warStepperRenderSlotTemplate, warStepperSlotContracts, type WarStepperSlotName } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A07-F21', 'Template authoring playground', 'Edit a slot template and see typed warnings; errors fall back to the default.', {
  setup: ({ s, log, button, doc }) => {
    const slot = doc.createElement('select');
    for (const name of Object.keys(warStepperSlotContracts)) slot.add(Object.assign(document.createElement('option'), { value: name, textContent: name }));
    const editor = doc.createElement('textarea'); editor.value = 'Step {{index}}: {{label}}'; editor.setAttribute('aria-label', 'Slot template');
    s.before(slot, editor);
    const render = () => {
      const name = slot.value as WarStepperSlotName;
      const r = warStepperRenderSlotTemplate(name, editor.value, { id: 'cart', label: 'Cart', index: 1, status: 'active', active: true }, 'default', { devWarnings: true });
      log(`${r.fallback ? 'fallback' : 'ok'}: ${r.output} ${r.warnings.join('; ')}`);
    };
    editor.addEventListener('input', render);
    button('Render', render);
    button('Reset', () => { editor.value = 'Step {{index}}: {{label}}'; render(); });
  },
  code: "warStepperRenderSlotTemplate('label', 'Step {{index}}', ctx, 'default', { devWarnings: true });",
});
