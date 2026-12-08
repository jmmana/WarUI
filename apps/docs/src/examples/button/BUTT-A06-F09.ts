import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F09',
  title: 'Download links',
  description: 'download saves the resource with the given name.',
  expectedBehavior: 'The file downloads as hello.txt.',
  label: 'Download',
  attributes: [
    ['href', 'data:text/plain,hello'],
    ['download', 'hello.txt'],
  ],
});
