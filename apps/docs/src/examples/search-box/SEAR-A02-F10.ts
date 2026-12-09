import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A02-F10',
  'Synonyms and aliases',
  'Synonyms: typing "tv" finds Television.',
  [
    ['label', 'Search'],
    ['suggestions', 'Television; Radio; Phone'],
    ['synonyms', 'tv=television; cell=phone'],
    ['value', 'tv'],
  ],
);
