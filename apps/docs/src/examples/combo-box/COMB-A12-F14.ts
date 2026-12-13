import { frameworkExample, headlessDemo } from '../../lib/combo-framework.js';
import { check } from '../../lib/element-example.js';

export default frameworkExample(
  'COMB-A12-F14',
  'Headless Hook / Composable with Prop Getters',
  'createWarComboBox returns state, actions and prop getters, so a custom UI behaves like the styled one. The inspector shows the ARIA attributes the getters produce.',
  {
    core: `const combo = createWarComboBox({ options, onChange });
input.setAttribute('role', combo.getInputProps().role);`,
    react: `const { getInputProps, getOptionProps, state } = useWarComboBox({ options });
<input {...getInputProps({ onKeyDown })} />`,
    vue: `const { getInputProps, state } = useWarComboBox({ options });`,
    angular: `<input [warComboInput]="combo" />`,
  },
  {
    controls: [
      check('skip', 'Forget to spread getOptionProps', false),
      check('merge', 'Merge a user onKeyDown handler', true),
    ],
    setup: (box, values) => {
      box.dataset.skip = values.skip === true ? 'yes' : '';
      box.dataset.merge = values.merge === false ? '' : 'yes';
    },
    panel: (doc, box) =>
      headlessDemo(doc, ['Apple', 'Banana', 'Cherry'], {
        skipOptionProps: box.dataset.skip === 'yes',
        userKeyHandler: box.dataset.merge === 'yes',
      }),
  },
);
