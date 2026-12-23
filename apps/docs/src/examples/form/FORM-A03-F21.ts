import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const radio = (value: string, label: string) =>
  `<label><input type="radio" name="account" value="${value}" ${value === 'personal' ? 'checked' : ''}> ${label}</label>`;

const fields = `<fieldset><legend>Account type</legend>
${radio('personal', 'Personal')} ${radio('business', 'Business')}</fieldset>
<war-text-box name="vat" label="VAT number" hint="Two letters and 8 to 10 digits"></war-text-box>
${field('a03f21-name', 'Name', 'name')}`;

const isBusiness = ({ getValue }: { getValue: (path: string) => unknown }) =>
  getValue('account') === 'business';

const example: Example = {
  featureId: 'FORM-A03-F21',
  title: 'Rules that are on only sometimes',
  description:
    'A rule with when(context), and a validator with a when property, run only while it answers true; context has values, path and getValue. It is asked again at every change, so no list of sources is needed. A rule that goes off takes its error and aria-required with it and cancels its async check; getFieldState(path).activeRules says which are on. A when that throws leaves its rule on.',
  expectedBehavior:
    'Business makes the VAT number required, with its mark; Personal takes both the errors and the mark away.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'clear',
      label: 'clear the value when the rules go off',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "const when = ({ getValue }) => getValue('account') === 'business';\nform.fields = {\n  vat: { rules: { required: { when }, pattern: { regex: '[A-Z]{2}\\\\d{8,10}', when } } },\n};",
  ),
  async render(target, values) {
    await import('@warlockcode/warui/components/text-box/war-text-box');
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        fields: {
          vat: {
            rules: {
              required: { when: isBusiness },
              pattern: { regex: '[A-Z]{2}\\d{8,10}', when: isBusiness },
            },
          },
        },
      },
      panel: (element) => {
        const state = element.getFieldState('vat');
        return { activeRules: state.activeRules, error: state.error };
      },
    });
    form.addEventListener('war-form-change', (event) => {
      const { path } = (event as CustomEvent<{ path: string }>).detail;
      if (path === 'account' && values['clear'] === true)
        if (form.getValue('account') !== 'business') form.setValue('vat', '');
    });
  },
};

export default example;
