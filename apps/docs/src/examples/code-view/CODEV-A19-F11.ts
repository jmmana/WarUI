import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A19-F11',
  title: 'TypeScript types',
  description:
    'Exported TypeScript types cover `CodeToken`, `TokenCategory`, `Diagnostic`, `ValidationResult`, `FormatSqlOptions`, `CodeViewSchema`, the `highlighter`, `validator` and `identifierInfo` signatures and every event detail.  **Scenario:** A developer writes a validator and the compiler checks its return type against `Diagnostic[]`.',
  expectedBehavior:
    'The snippet compiles; a deliberately wrong snippet fails with a clear type error.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
