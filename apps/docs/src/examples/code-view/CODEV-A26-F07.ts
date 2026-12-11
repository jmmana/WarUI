import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A26-F07',
  title: 'Recipe: war-chat-code-block reuses war-code-view',
  description:
    '**v1 scope (epic #3690, decision 10).** The first releases ship SQL dialects (ANSI, T-SQL, PL/pgSQL, MySQL/MariaDB, SQLite, PL/SQL) and plain text only. Any sample, corpus entry, alias or example below that uses C#, Python, JSON, JavaScript/TypeScript, Bash, YAML, XML/HTML, Java, Go or Rust is **Deferred (not in v1)**; use SQL dialects and plain text instead.',
  expectedBehavior:
    'Blocks highlight while streaming; copy and tools behave as in CHAT-A04.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
