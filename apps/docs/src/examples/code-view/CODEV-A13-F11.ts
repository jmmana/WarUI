import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A13-F11',
  title: 'Localized strings in Spanish and English',
  description:
    'Every UI string (Copy, Copied, Format, Show original, Show all N lines, Syntax looks valid, Not checked, Download, Wrap lines, Search) goes through the localize controller. Spanish and English ship with the component and the host can override any string.',
  expectedBehavior:
    'Every visible string and every accessible name changes language.',
  controls: [],
  code: samples.reference,
  attributes: [['label', 'Themed SQL']],
});
