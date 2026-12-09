import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F11',
  'Action bar / command group slot integration (WarButtonGroup / toolbar composition)',
  'The split button composes with a button group in an action bar.',
  {
    setup: ({ d, stage, button, el }) => {
      const group = el('div', '', {
        role: 'group',
        'aria-label': 'Document actions',
        style: 'display:flex;gap:.25rem;align-items:center;inline-size:100%',
      });
      stage.append(group);
      const history = el('war-button-group', '', { label: 'History' });
      history.append(el('war-button', 'Undo'), el('war-button', 'Redo'));
      group.append(history, d);
      d.controlSize = 'sm';
      d.appearance = 'outline';
      button('Full width', () => {
        d.fullWidth = !d.fullWidth;
      });
    },
    code: "const group = el('div', '', { role: 'group', 'aria-label': 'Document actions', style: 'display:flex;gap:.25rem;align-items:center;inline-size:100%' });\nstage.append(group);\nconst history = el('war-button-group', '', { label: 'History' });\nhistory.append(el('war-button', 'Undo'), el('war-button', 'Redo'));\ngroup.append(history, d);\nd.controlSize = 'sm';\nd.appearance = 'outline';\nbutton('Full width', () => { d.fullWidth = !d.fullWidth; });",
  },
);
