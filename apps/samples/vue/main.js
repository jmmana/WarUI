import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import { WarButton } from '@warlockcode/warui-vue';
import { createApp, h } from 'vue';
import { showSubmission } from '../form.js';

createApp({
  render: () =>
    h('form', { onSubmit: showSubmission }, [
      h(
        WarButton,
        { type: 'submit', name: 'action', value: 'save' },
        () => 'Save',
      ),
      h(WarButton, { loading: true }, () => 'Saving'),
      h(WarButton, { iconOnly: true, label: 'More options' }, () =>
        h('span', { 'aria-hidden': 'true' }, '⋯'),
      ),
      h('output', { 'aria-label': 'Submitted value' }),
    ]),
}).mount('#sample');
