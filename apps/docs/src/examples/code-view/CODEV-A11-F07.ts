import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F07',
  title: 'Dialect-aware formatting',
  description:
    "`dialect` makes the formatter aware of dialect syntax: T-SQL (`GO`, brackets, `TOP`, `OUTPUT`, `CROSS APPLY`), PostgreSQL (`::` casts, `$$` bodies, `RETURNING`, `ON CONFLICT`), MySQL (backtick-quoted identifiers, `DELIMITER`, `LIMIT x, y`), SQLite and Oracle (`/` terminators, `q'[...]'` strings). Unknown syntax in a dialect is never reformatted, only left as written.",
  expectedBehavior:
    'Each query formats correctly in its dialect; with the wrong dialect, unknown constructs are left as written.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['formatted', true],
    ['dialect', 'tsql'],
  ],
});
