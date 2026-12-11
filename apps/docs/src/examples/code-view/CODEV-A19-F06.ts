import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A19-F06',
  title: 'Core-only usage in Node and workers',
  description:
    "`tokenize`, `formatSql`, `tryFormatSql`, `formatJson`, `validate`, `splitStatements`, `detectLanguage` and `diffLines` are exported from `@warlockcode/warui-core/code-view` and run without a DOM, so servers, tests and command-line tools get the same results as the element.  **Scenario:** AskYourData's Node server formats and validates the generated SQL before storing it in the conversation history.",
  expectedBehavior: 'Server and browser outputs are byte-identical.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
