import { warStepperApplyPlayground, warStepperCopySource, warStepperGenerateSource, type WarStepperSourceFlavor } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A14-F16', 'Live Config Playground with Source Generation', 'Edit real options and copy the source used by the preview.', {
  setup: ({ s, stage, doc, button }) => {
    const form = doc.createElement('form');
    const field = (name: string, values: string[]) => {
      const label = doc.createElement('label');
      label.append(`${name} `);
      const select = doc.createElement('select');
      for (const value of values) select.add(Object.assign(document.createElement('option'), { value: value, textContent: value }));
      label.append(select); form.append(label); return select;
    };
    const orientation = field('Orientation', ['horizontal', 'vertical']);
    const linear = field('Linear', ['false', 'true']);
    const count = field('Step count', ['3', '5', '10', '100']);
    const optional = field('Optional second step', ['false', 'true']);
    const flavor = field('Source flavor', ['typescript', 'html']);
    const label = doc.createElement('label'); label.append('Generated source ');
    const source = doc.createElement('textarea'); source.readOnly = true; source.rows = 18; label.append(source);
    const status = doc.createElement('p'); status.setAttribute('role', 'status');
    const update = () => {
      const config = { orientation: orientation.value as 'horizontal' | 'vertical', linear: linear.value === 'true', steps: Array.from({ length: Number(count.value) }, (_, index) => ({ id: `step-${index + 1}`, label: `Step ${index + 1}`, content: `Panel ${index + 1}`, optional: index === 1 && optional.value === 'true' })) };
      warStepperApplyPlayground(s, config); s.actions = false;
      source.value = warStepperGenerateSource(config, flavor.value as WarStepperSourceFlavor);
    };
    form.addEventListener('change', update);
    button('Copy source', async () => { status.textContent = await warStepperCopySource(source.value, doc.defaultView?.navigator.clipboard); });
    stage.append(form, label, status); update();
  },
  code: "import { warStepperGenerateSource } from '@warlockcode/warui';\nconst source = warStepperGenerateSource({ orientation: 'vertical', steps: [{ label: 'First' }, { label: 'Second' }] });",
});
