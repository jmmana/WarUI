import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F13',
  title: 'Avatar content',
  description: 'avatar-name renders initials when there is no image.',
  expectedBehavior: 'The initials AL appear before the label.',
  label: 'Ada Lovelace',
  attributes: [['avatar-name', 'Ada Lovelace']],
});
