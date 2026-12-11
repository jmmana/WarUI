import { warTextBoxFilterReaderMatrix } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A09-F20', 'Screen-reader matrix: VoiceOver and TalkBack', 'Swipe order and speech per mobile platform.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const rows = [...warTextBoxFilterReaderMatrix({ platform: 'iOS' }), ...warTextBoxFilterReaderMatrix({ platform: 'Android' }), ...warTextBoxFilterReaderMatrix({ platform: 'macOS' })];
    textBoxTable(host, 'Apple and Android screen readers', ['Scenario', 'Reader', 'Platform', 'Mode', 'Speech', 'Status'], rows.map((r) => [r.scenario, r.reader, r.platform, r.mode, r.speech, r.status]));
  },
});
