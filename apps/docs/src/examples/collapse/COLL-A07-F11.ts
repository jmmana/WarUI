import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F11',
  'Pseudo-locale and layout testing',
  'Text expands, untranslated strings are flagged and the layout can mirror; announcements stay plain.',
  {
    name: 'pseudo-locale',
    label: 'Pseudo mode',
    type: 'select',
    default: 'full',
    options: [
      { value: 'off', label: 'Off' },
      { value: 'expand', label: 'Expand text' },
      { value: 'mirror', label: 'Mirror layout' },
      { value: 'full', label: 'Expand and mirror' },
    ],
  },
  { label: '', locale: 'fr' },
);
