import { warTextBoxPasteRecipe, warTextBoxCompositionLog } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F08', 'Playwright recipe: IME, paste and autofill', 'Paste over maxLength is truncated; composition reports one value change.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const status = textBoxStatus(host);
    const paste = warTextBoxPasteRecipe('abc', '  defghi ', { maxLength: 6, trim: true });
    const ime = warTextBoxCompositionLog([{ type: 'start' }, { type: 'update' }, { type: 'end', data: 'x' }]);
    status.textContent = `paste -> ${paste.value} (truncated=${paste.truncated}); ime -> ${ime.join(', ')}`;
  },
});
