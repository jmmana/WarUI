import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import { WarButton } from '@warlockcode/warui-react';
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { showSubmission } from '../form.js';

createRoot(document.querySelector('#sample')).render(
  h(
    'form',
    { onSubmit: showSubmission },
    h(WarButton, { type: 'submit', name: 'action', value: 'save' }, 'Save'),
    h(WarButton, { loading: true }, 'Saving'),
    h(
      WarButton,
      { iconOnly: true, label: 'More options' },
      h('span', { 'aria-hidden': true }, '⋯'),
    ),
    h('output', { 'aria-label': 'Submitted value' }),
  ),
);
