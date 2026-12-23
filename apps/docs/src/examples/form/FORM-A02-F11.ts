import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<war-text-box name="company" label="Company" required></war-text-box>
<war-numeric-text-box name="employees" label="Employees"></war-numeric-text-box>
<war-checkbox name="terms" label="I accept the terms" required></war-checkbox>
<war-switch name="alerts">Email alerts</war-switch>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A02-F11',
  title: 'WarUI fields',
  description:
    'WarUI fields work like native ones: war-form matches them by name and shows messages through their own error text. Import only the fields you use.',
  expectedBehavior:
    'Saving empty shows each field its own error state and focuses the first; filled values appear below.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields),
  async render(target, values) {
    void values;
    await Promise.all([
      import('@warlockcode/warui/components/text-box/war-text-box'),
      import('@warlockcode/warui/components/numeric-text-box/war-numeric-text-box'),
      import('@warlockcode/warui/components/checkbox/war-checkbox'),
      import('@warlockcode/warui/components/switch/war-switch'),
    ]);
    await renderForm(target, { fields });
  },
};

export default example;
