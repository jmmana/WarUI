import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F20',
  title: 'Type safe polymorphic props',
  description: 'WarButtonPolymorphicProps rejects mixed button and link props.',
  expectedBehavior: 'TypeScript reports an error for type on a link.',
  label: 'Typed link',
  attributes: [['href', '#typed']],
});
