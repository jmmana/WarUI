import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F12',
  title: 'UPDATE layout',
  description:
    '`UPDATE table alias` stays on one line; `SET` starts its own line and each assignment goes on its own line indented one level with a trailing comma; `FROM`, `JOIN` and `WHERE` follow the query rules. The same `SET` layout applies to `ON CONFLICT DO UPDATE SET` and `MERGE ...',
  expectedBehavior:
    'One assignment per line; `WHERE` at statement indentation.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
