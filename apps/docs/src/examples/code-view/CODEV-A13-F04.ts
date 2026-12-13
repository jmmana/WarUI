import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A13-F04',
  title: 'Colour-blind-safe palette',
  description:
    'The default palettes keep the categories readers rely on most (keyword, string, comment, number, identifier, error) distinguishable under protanopia, deuteranopia and tritanopia. Keywords are also heavier and comments italic, so no distinction depends on hue alone.',
  expectedBehavior:
    'Under every simulation the key categories still differ in colour or in style.',
  controls: [],
  code: samples.reference,
  attributes: [['label', 'Themed SQL']],
});
