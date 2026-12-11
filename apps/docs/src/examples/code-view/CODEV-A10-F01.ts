import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F01',
  title: 'formatSql pure API',
  description:
    '`formatSql(text, options)` and `tryFormatSql(text, options)` live in `@warlockcode/warui-core/code-view` with no DOM dependency, so the same formatter runs in browsers, Node, workers and the server that prepares chat answers. `formatSql` returns a string and gives back the input unchanged when it cannot format safely; `tryFormatSql` returns `{ok, text, reason?}`.',
  expectedBehavior:
    "The output matches the owner's reference layout; invalid input returns `ok: false` with a reason and the text unchanged.",
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
