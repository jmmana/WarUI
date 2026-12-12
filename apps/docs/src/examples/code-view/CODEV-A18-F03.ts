import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F03',
  title: 'Unclosed strings, comments and blocks',
  description:
    '**v1 scope (epic #3690, decision 10).** The first releases ship SQL dialects (ANSI, T-SQL, PL/pgSQL, MySQL/MariaDB, SQLite, PL/SQL) and plain text only. Any sample, corpus entry, alias or example below that uses C#, Python, JSON, JavaScript/TypeScript, Bash, YAML, XML/HTML, Java, Go or Rust is **Deferred (not in v1)**; use SQL dialects and plain text instead.',
  expectedBehavior:
    'Only the open construct is styled as provisional; earlier lines keep their colours.',
  controls: [],
  code: samples.broken,
  attributes: [],
  async configure(view) {
    view.code = '';
    for (const chunk of [
      'SELECT id, ',
      'name FROM cli',
      'entes WHERE ',
      "plan = 'pro'",
    ]) {
      view.append(chunk);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    view.endStream();
  },
});
