import { warTextBoxChangelog, warTextBoxResolveDeprecated } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F21', 'Changelog with semver guarantees and deprecation lifecycle', 'Deprecated aliases warn once with replacement and removal version.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const status = textBoxStatus(host);
    const resolved = warTextBoxResolveDeprecated({ maxlength: 5 }, (message) => { status.textContent = message; });
    Object.assign(field, resolved);
    textBoxTable(host, 'Changelog', ['Version', 'Category', 'Entry'], warTextBoxChangelog.map((e) => [e.version, e.category, e.text]));
  },
});
