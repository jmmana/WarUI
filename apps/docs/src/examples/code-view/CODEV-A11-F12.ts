import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F12',
  title: 'Fallback for partial, invalid or non-SQL input',
  description:
    'When a statement cannot be formatted safely (unbalanced parentheses, unterminated string or comment, unknown construct for the dialect, text that is not SQL), that statement is returned exactly as written while the other statements are still formatted. `tryFormatSql` reports the reason, and nothing ever throws.',
  expectedBehavior:
    'Broken statements unchanged; valid ones formatted; reason shown.',
  controls: [],
  code: samples.broken,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
