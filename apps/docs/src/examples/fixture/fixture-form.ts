import type { Example } from '../../lib/examples.js';

type FixtureInput = HTMLElement & {
  label: string;
  active: boolean;
  value: string;
};

export default {
  featureId: 'fixture-form',
  title: 'Form-associated fixture',
  description:
    'Change the input label, active state, and value on a WarUI custom element.',
  expectedBehavior:
    'The input reflects the controls. Reset restores the original label, value, and active state.',
  status: 'experimental',
  element: 'war-fixture',
  controls: [
    {
      name: 'label',
      label: 'Input label',
      type: 'text',
      default: 'Fixture value',
    },
    { name: 'value', label: 'Initial value', type: 'text', default: 'WarUI' },
    { name: 'active', label: 'Active', type: 'checkbox', default: false },
  ],
  async render(target, values) {
    await import('../../../../../packages/components/fixtures/war-fixture.js');
    const fixture = document.createElement('war-fixture') as FixtureInput;
    fixture.label = String(values.label ?? '');
    fixture.value = String(values.value ?? '');
    fixture.active = values.active === true;
    target.replaceChildren(fixture);
  },
  sources: {
    html: '<war-fixture label="Fixture value" value="WarUI"></war-fixture>',
    react: '<WarFixture label="Fixture value" value="WarUI" />',
    angular:
      '<war-fixture-angular label="Fixture value" value="WarUI"></war-fixture-angular>',
    vue: '<WarFixture label="Fixture value" model-value="WarUI" />',
    blazor: '<WarFixture Label="Fixture value" Value="WarUI" />',
  },
} satisfies Example;
