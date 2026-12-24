import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<fieldset data-war-group="contact"><legend>Contact</legend>
${field('a03f19-phone', 'Phone', 'phone', 'type="tel"')}
${field('a03f19-email', 'Email', 'email', 'type="email"')}
</fieldset>`;

/** The group rules a reader can pick. */
const RULES: Record<string, (filled: number, total: number) => string | null> =
  {
    atLeastOne: (filled) => (filled ? null : 'Give a phone or an email.'),
    allOrNone: (filled, total) =>
      filled === 0 || filled === total ? null : 'Fill in both, or neither.',
    custom: (filled) => (filled === 1 ? null : 'Give exactly one of them.'),
  };

const example: Example = {
  featureId: 'FORM-A03-F19',
  title: 'Field groups',
  description:
    'groups { name: { fields, groups, validators, asyncValidators, validateOn, markMembers } } checks fields together. The message goes after the legend of <fieldset data-war-group="name">, linked with aria-describedby. Without fields, the members are those of the fieldset. getGroupState(name) gives errors, valid and pending.',
  expectedBehavior:
    'The group message shows at the legend and filling a field clears it. With markMembers the inputs are marked invalid too.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'rule',
      label: 'group rule',
      type: 'select',
      default: 'atLeastOne',
      options: Object.keys(RULES).map((value) => ({ value, label: value })),
    },
    { name: 'mark', label: 'markMembers', type: 'checkbox', default: false },
    {
      name: 'trigger',
      label: 'group validateOn',
      type: 'select',
      default: 'change',
      options: ['change', 'blur', 'submit'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: demoSources(
    fields,
    "form.groups = {\n  contact: {\n    markMembers: true,\n    validators: [(values) => (values.phone || values.email ? null : 'Give a phone or an email.')],\n  },\n};",
  ),
  async render(target, values) {
    const rule = RULES[String(values['rule'] ?? 'atLeastOne')]!;
    await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        groups: {
          contact: {
            markMembers: values['mark'] === true,
            validateOn: String(values['trigger'] ?? 'change') as 'change',
            validators: [
              (members: unknown) => {
                const list = Object.values(members as object);
                return rule(list.filter(Boolean).length, list.length);
              },
            ],
          },
        },
      },
      panel: (form) => ({
        errors: form.getErrors(),
        group: form.getGroupState?.('contact'),
      }),
    });
  },
};

export default example;
