import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F11',
'Contextual selection mode',
'The bar changes into a selection toolbar.',
{ setup: ({ bar, button, el }) => {

bar.append(el('button', 'Delete', { slot: 'selection-actions', type: 'button' }));
button('Select one more', () => { bar.selectionMode = true; bar.selectedCount++; });
bar.addEventListener('war-selection-clear', () => { bar.selectionMode = false; bar.selectedCount = 0; });
},
code: 'bar.append(el(\'button\', \'Delete\', { slot: \'selection-actions\', type: \'button\' }));\nbutton(\'Select one more\', () => { bar.selectionMode = true; bar.selectedCount++; });\nbar.addEventListener(\'war-selection-clear\', () => { bar.selectionMode = false; bar.selectedCount = 0; });' },
);
