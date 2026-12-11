/** P2 specs for the non-SQL languages: C#, Python, JSON and the shared language modules (CODEV-A07, A08, A09, A25). */
import {
  computeFolds,
  embeddedSqlOverlays,
  formatJson,
  getLanguage,
  jsonPathAt,
  loadLanguage,
  registerLanguagePack,
  runLanguageConformance,
  stripReplPrompts,
  tokenize,
  unregisterLanguage,
  validate,
  validateJson,
  type CodeToken,
} from '../../../../packages/core/src/code-view/index.js';
import {
  expectTokens,
  tick,
  type CodeViewEl,
  type CodeViewSpec,
  type Expect,
} from './code-view-specs.js';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const lang = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  language: string,
  code: string,
  expects: readonly Expect[],
  check?: CodeViewSpec['check'],
  props: Record<string, unknown> = {},
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior,
  code,
  language,
  props,
  ...(language === 'csharp' || language === 'python' || language.startsWith('json')
    ? { expects }
    : {}),
  check: async (el) => {
    const f: string[] = [];
    if (!(language === 'csharp' || language === 'python' || language.startsWith('json'))) {
      await loadLanguage(language);
      await wait(5);
      await tick(el);
      f.push(...expectTokens(el, code, language, undefined, expects));
    }
    if (check) f.push(...(await check(el)));
    return f;
  },
});

const toks = (code: string, language: string) =>
  tokenize(code, { language }).map((t) => ({
    text: code.slice(t.start, t.end),
    cat: t.category,
    mods: t.modifiers,
    t,
  }));
const find = (code: string, language: string, text: string, cat?: string, mod?: string) =>
  toks(code, language).find(
    (k) =>
      k.text === text &&
      (!cat || k.cat === cat) &&
      (!mod || k.mods.includes(mod)),
  );
const inside = (code: string, language: string, from: number, to: number): CodeToken[] =>
  tokenize(code, { language }).filter((t) => t.end > from && t.start < to);

const cs = {
  methods: `public async Task<Customer?> FindAsync(int id)
{
    var record = await _db.QuerySingleOrDefaultAsync<Customer>(Sql.Find, new { id });
    return record;
}
public string Record => "kept as a property name";`,
  strings: `var plain = "line\\n\\"quoted\\"";
var chr = 'x';
var query = @"SELECT c.Name
FROM Customers c
WHERE c.Note = ""vip""
ORDER BY c.Name";
var raw = """
    {"a": 1}
    """;
var after = 1;`,
  interp: `var msg = $"Total: {order.Total:C2} for {customer.Name.ToUpper()} {(ok ? "yes" : "no")}";
var braces = $"{{literal}} {count}";`,
  numbers: `var price = 19.99m;
var mask = 0b1010_1010;
var big = 0xFF_FFul;
var rate = 1.5e-3f;
var bad = 0b102;
var worse = 12abc;
var next = 1;`,
  comments: `/// <summary>Finds a customer by id.</summary>
/// <param name="id">The customer id.</param>
public Customer Find(int id) // trailing note
{
    /* block comment */
    return Load(id);
}`,
  generics: `public Task<IReadOnlyList<Customer?>> ListAsync(Dictionary<string, int[]> filter, (int Id, string Name) pair)
{
    if (filter.Count < 3 && pair.Id > 2) return Task.FromResult<IReadOnlyList<Customer?>>(null!);
}`,
  decls: `namespace Shop.Data;

public record Customer(int Id, string Name);
public interface IRepo { Customer Get(int id); }
public enum Kind { Retail, Wholesale }
public class Repo : IRepo
{
    private readonly Customer _c = new Customer(1, "a");
}`,
  members: `public class Repo
{
    public int Count { get; set; }
    public async Task<int> CountAsync(string sql) => await _db.ExecuteScalarAsync<int>(sql);
    public void Run()
    {
        int Twice(int x) => x * 2;
        Func<int, int> f = n => Twice(n);
    }
}`,
  attrs: `[ApiController]
[Route("api/[controller]")]
public class CustomersController : ControllerBase
{
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(Customer), 200)]
    public IActionResult Get([FromRoute] int id) => Ok(items[0]);
}`,
  pre: `#nullable enable
#region Queries
#if DEBUG
var level = "debug";
#else
var level = "release";
#endif
#pragma warning disable CS0618
#endregion`,
  linq: `var top = from c in customers
          where c.Total > 100
          orderby c.Name descending
          select new { c.Name, c.Total };
var select = 1;
var again = customers.Where(c => c.Total > 100).Select(c => c.Name);`,
  patterns: `var message = status switch
{
    Status.Ok => "ready",
    { Code: 404 } => "missing",
    int n and > 5 and not 9 => "big",
    _ => "unknown",
};
if (x is not null and { Length: > 2 }) Run();`,
  sql: `var one = await db.QueryAsync<Order>(@"SELECT o.Id, o.Total
FROM Orders o
WHERE o.CustomerId = @id");
var two = await db.QueryAsync("DELETE FROM Orders WHERE Id = @id");
var three = "not sql at all";`,
  unicode: `public class Factura
{
    public int Año { get; set; }
    public string NúmeroFactura { get; set; }
    public string @class { get; set; }
    public string \\u0041bc { get; set; }
}`,
};

const py = {
  soft: `import pandas as pd
type = "kept as a name"
match command.split():
    case ["go", direction]:
        pass
async def load(rows):
    await run(rows)
print(type)`,
  strings: `a = 'single'
b = "double\\n"
c = r"raw\\d"
d = b"bytes"
e = rb'\\x00'
sql = """
SELECT id, name
FROM customers
WHERE name = 'ana'
"""
after = 1`,
  fstr: `line = f"{row['cliente']:<20} {row['total']:>10,.2f} {{literal}} {n!r} {value:{width}.{prec}f}"
plain = "no {holes} here"`,
  numbers: `rows = 1_000_000
small = 3.5e-4
mask = 0xFF
bad = 0b12
worse = 1__0
cplx = 2j`,
  docs: `"""Module docstring."""
import pandas as pd

class Repo:
    """Class docstring."""

    def run(self, sql):
        """Run a query."""
        query = """
        SELECT 1
        """
        return query`,
  deco: `@app.get("/results/{id}")
@cache(ttl=30)
async def results(id: int):
    return a @ b`,
  defs: `def fetch(sql):
    return run(sql)

async def fetch_all(rows):
    return [await fetch(r) for r in rows]

class Repo(Base):
    def count(self):
        return len(self.rows)

square = lambda x: x * x`,
  builtins: `rows = [1, 2, 3]
total = sum(rows) / len(rows)
if total is None or total == True:
    raise ValueError("empty")
print(total)
def len_of(x): return len(x)`,
  hints: `def run(sql: str, params: dict[str, Any] | None = None) -> list[Row]:
    count: int = 0
    return []`,
  cont: `cursor.execute(
    "SELECT id, name "
    "FROM customers "
    "WHERE id = %s",
    (customer_id,),
)
total = 1 + \\
    2`,
  sql: `rows = pd.read_sql("SELECT id, name FROM customers WHERE id = %s", conn, params=[1])
other = cur.execute("""
    UPDATE orders SET total = :total WHERE id = %(id)s
""")
note = "just a sentence"`,
  repl: `>>> from sqlfmt import format_sql
>>> sql = format_sql("select a from t")
>>> for line in sql.splitlines():
...     print(line)
SELECT
    a
FROM t
>>> 2 + 2
4`,
  selfs: `class Result:
    def __init__(self, rows):
        self.rows = rows
    @classmethod
    def empty(cls):
        return cls([])

if __name__ == "__main__":
    print(__name__)`,
};

const jsonSamples = {
  payload: `{
  "query": "SELECT 1",
  "rows": [{"id": 1, "total": 19.99, "paid": true, "note": null}],
  "count": 1
}`,
  jsonc: `{
  // compiler options
  "compilerOptions": {
    "strict": true, /* on */
    "target": "ES2022",
  },
}`,
  mistakes: `{'a': 1, b: 2, "c": [1 2], "d": "open`,
  escapes: `{"path": "C:\\\\data\\\\x.csv", "quote": "say \\"hi\\"", "uni": "\\u00e1", "bad": "\\q and \\u12"}`,
};

const unitOk = (code: string, language: string) =>
  tokenize(code, { language }).every((t) => t.end >= t.start);

export const languageSpecs: CodeViewSpec[] = [
  lang(
    'CODEV-A07-F01',
    'C# keywords and contextual keywords',
    "`language=\"csharp\"` (aliases `cs`, `c#`) colours C# keywords. `var` and `await` read as keywords while a property named `Record` stays an identifier.  **Scenario:** AskYourData shows the C# repository method that runs the generated SQL.",
    'Keywords are coloured; contextual words keep their identifier meaning.',
    'csharp',
    cs.methods,
    [
      ['public', 'keyword'],
      ['async', 'keyword'],
      ['var', 'keyword'],
      ['await', 'keyword-control'],
      ['return', 'keyword-control'],
      ['record', 'identifier'],
      ['Record', 'identifier'],
    ],
    () => {
      const f: string[] = [];
      for (const a of ['cs', 'c#'])
        if (getLanguage(a)?.id !== 'csharp') f.push(`alias ${a}`);
      return f;
    },
  ),
  lang(
    'CODEV-A07-F02',
    'String literals of every kind',
    'Regular, verbatim (`@"..."`), character and raw (`"""`) strings. A multi-line verbatim string stays string-coloured from the opening `@"` to the closing quote, doubled quotes included.  **Scenario:** A Dapper query written as a verbatim string.',
    'Each literal is string tokens; escapes are marked; the code after a literal is normal again.',
    'csharp',
    cs.strings,
    [
      ['\\n', 'string', 'escape'],
      ['""', 'string', 'escape'],
      ['var', 'keyword'],
    ],
    () => {
      const f: string[] = [];
      const code = cs.strings;
      const from = code.indexOf('@"');
      const to = code.indexOf('ORDER BY c.Name"') + 'ORDER BY c.Name"'.length;
      const bad = inside(code, 'csharp', from, to).filter((t) => t.category !== 'string');
      if (bad.length) f.push('verbatim string leaks code tokens');
      if (find(code, 'csharp', 'FROM', 'keyword-dml')) f.push('SQL coloured without the option');
      if (!find(code, 'csharp', "'", 'string', 'char') && !toks(code, 'csharp').some((k) => k.mods.includes('char')))
        f.push('character literal');
      const raw = code.indexOf('"""');
      const rawEnd = code.indexOf('"""', raw + 3) + 3;
      if (inside(code, 'csharp', raw, rawEnd).some((t) => t.category !== 'string'))
        f.push('raw string leaks tokens');
      if (!find(code, 'csharp', 'after', 'identifier')) f.push('text after the raw string');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F03',
    'Interpolation holes as code',
    '`$"Total: {order.Total:C2} for {customer.Name}"` colours the members like code while the literal text stays string-coloured; `{{` and `}}` are escapes and the format after `:` is its own part.  **Scenario:** A report line built from an order and a customer.',
    'Holes are tokenized as code; text and format stay string.',
    'csharp',
    cs.interp,
    [['{{', 'string', 'escape']],
    () => {
      const f: string[] = [];
      const c = cs.interp;
      if (!find(c, 'csharp', 'order', 'identifier', 'interpolation')) f.push('hole code');
      if (!find(c, 'csharp', 'ToUpper', 'function', 'call')) f.push('call in hole');
      if (!find(c, 'csharp', ':C2', 'string', 'format')) f.push('format');
      if (!find(c, 'csharp', 'Total: ', 'string')) f.push('literal text');
      if (!find(c, 'csharp', '"yes"', undefined) && !toks(c, 'csharp').some((k) => k.text === 'yes')) f.push('nested string');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F04',
    'Characters and numeric literals',
    '`19.99m` and `0b1010_1010` are numbers, suffix included, so the reader does not mistake `m` for a variable. Malformed literals are marked `invalid` without breaking the rest of the line.  **Scenario:** A pricing snippet.',
    'Valid literals are one number token; invalid ones carry the invalid modifier.',
    'csharp',
    cs.numbers,
    [
      ['19.99m', 'number'],
      ['0b1010_1010', 'number'],
      ['0xFF_FFul', 'number'],
      ['1.5e-3f', 'number'],
    ],
    () => {
      const f: string[] = [];
      if (!find(cs.numbers, 'csharp', '0b102', 'number', 'invalid')) f.push('0b102 not invalid');
      if (!find(cs.numbers, 'csharp', '12abc', 'number', 'invalid')) f.push('12abc not invalid');
      if (!find(cs.numbers, 'csharp', 'next', 'identifier')) f.push('line after invalid literal');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F05',
    'Comments and XML doc comments',
    'A `///` block reads as documentation: its lines carry `doc` and each XML tag is a separate `tag` part, clearly apart from regular line and block comments.  **Scenario:** A repository method with a `<summary>` block.',
    'Doc lines use the doc modifier and tags stand out; regular comments do not.',
    'csharp',
    cs.comments,
    [
      ['<summary>', 'comment', 'tag'],
      ['<param name="id">', 'comment', 'tag'],
      ['// trailing note', 'comment'],
      ['/* block comment */', 'comment'],
    ],
    () => {
      const f: string[] = [];
      if (!find(cs.comments, 'csharp', 'Finds a customer by id.', 'comment', 'doc')) f.push('doc text');
      if (find(cs.comments, 'csharp', '// trailing note', 'comment', 'doc')) f.push('plain comment marked doc');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F06',
    'Types, generics and nullable annotations',
    '`Task<IReadOnlyList<Customer?>>` shows each type clearly and never colours the angle brackets as comparisons, while `<` and `>` in method bodies stay operators.  **Scenario:** A repository signature.',
    'Generic brackets are punctuation, types are types, comparisons are operators.',
    'csharp',
    cs.generics,
    [
      ['Task', 'type'],
      ['IReadOnlyList', 'type'],
      ['Dictionary', 'type'],
      ['string', 'type', 'builtin'],
      ['?', 'operator', 'nullable'],
    ],
    () => {
      const f: string[] = [];
      const gen = toks(cs.generics, 'csharp').filter((k) => k.text === '<' && k.cat === 'punctuation');
      if (gen.length < 4) f.push(`generic brackets ${gen.length}`);
      const ops = toks(cs.generics, 'csharp').filter((k) => (k.text === '<' || k.text === '>') && k.cat === 'operator');
      if (ops.length !== 2) f.push(`comparison operators ${ops.length}`);
      return f;
    },
  ),
  lang(
    'CODEV-A07-F07',
    'Type declarations',
    'Declared names carry the `declaration` modifier: records, interfaces, enums and classes, plus the positional properties of a record and a file-scoped namespace. References elsewhere are plain types.  **Scenario:** The DTO records that map a query result.',
    'Declarations are emphasised, references are not.',
    'csharp',
    cs.decls,
    [
      ['Customer', 'type', 'declaration'],
      ['IRepo', 'type', 'declaration'],
      ['Kind', 'type', 'declaration'],
      ['Shop', 'qualifier', 'namespace'],
    ],
    () => {
      const f: string[] = [];
      if (!find(cs.decls, 'csharp', 'Name', 'identifier', 'declaration')) f.push('record property');
      const refs = toks(cs.decls, 'csharp').filter((k) => k.text === 'Customer' && !k.mods.includes('declaration'));
      if (!refs.length) f.push('reference without declaration');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F08',
    'Members, local functions and lambdas',
    '`public async Task<int> CountAsync(string sql) => await _db.ExecuteScalarAsync<int>(sql);` reads with the declaration and the call told apart, the lambda arrow visible and accessor keywords only inside properties.  **Scenario:** A class showing each member kind.',
    'Declarations and calls differ by modifier; `get` and `set` are keywords only as accessors.',
    'csharp',
    cs.members,
    [
      ['CountAsync', 'function', 'declaration'],
      ['ExecuteScalarAsync', 'function', 'call'],
      ['Twice', 'function', 'declaration'],
      ['=>', 'operator'],
      ['get', 'keyword', 'accessor'],
    ],
    () => (find(cs.members, 'csharp', 'Twice', 'function', 'call') ? [] : ['local function call']),
  ),
  lang(
    'CODEV-A07-F09',
    'Attributes',
    'Attribute names are `attribute` tokens and their arguments tokenize normally, while `items[0]` stays an indexer.  **Scenario:** An API controller shown next to the SQL it runs.',
    'Attributes are separate; an indexer is not an attribute.',
    'csharp',
    cs.attrs,
    [
      ['ApiController', 'type', 'attribute'],
      ['HttpGet', 'type', 'attribute'],
      ['FromRoute', 'type', 'attribute'],
    ],
    () => {
      const f: string[] = [];
      const idx = toks(cs.attrs, 'csharp').find((k) => k.text === 'items');
      if (!idx || idx.mods.includes('attribute')) f.push('items');
      if (!find(cs.attrs, 'csharp', '200', 'number')) f.push('argument');
      if (!find(cs.attrs, 'csharp', '0', 'number')) f.push('indexer');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F10',
    'Preprocessor directives',
    'Directive lines use the `preprocessor` modifier; region names read as comments and code in both `#if` branches is highlighted normally.  **Scenario:** Generated code with `#nullable enable` and named regions.',
    'Directives look like structure, not code.',
    'csharp',
    cs.pre,
    [
      ['#region', 'keyword', 'preprocessor'],
      ['#if', 'keyword', 'preprocessor'],
      ['DEBUG', 'constant', 'preprocessor'],
      ['#pragma', 'keyword', 'preprocessor'],
    ],
    () => {
      const f: string[] = [];
      if (!find(cs.pre, 'csharp', ' Queries', 'comment', 'preprocessor')) f.push('region name');
      if (toks(cs.pre, 'csharp').filter((k) => k.text === 'var' && k.cat === 'keyword').length !== 2)
        f.push('code in both branches');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F11',
    'LINQ query syntax',
    'Query keywords (`from`, `where`, `orderby`, `select`) are highlighted only inside a query expression; a variable named `select` elsewhere stays an identifier.  **Scenario:** The docs show a LINQ query next to the SQL AskYourData generated.',
    'Query keywords carry the linq modifier only in queries.',
    'csharp',
    cs.linq,
    [
      ['from', 'keyword', 'linq'],
      ['orderby', 'keyword', 'linq'],
      ['descending', 'keyword', 'linq'],
    ],
    () => {
      const f: string[] = [];
      const sel = toks(cs.linq, 'csharp').filter((k) => k.text === 'select' && k.cat === 'keyword');
      if (sel.length !== 1 || !sel[0]!.mods.includes('linq')) f.push('select keyword count');
      if (!find(cs.linq, 'csharp', 'select', 'identifier')) {
        // The variable declaration is `var select = 1;`
        const v = toks(cs.linq, 'csharp').filter((k) => k.text === 'select' && k.cat === 'identifier');
        if (!v.length) f.push('variable named select');
      }
      if (!find(cs.linq, 'csharp', 'Where', 'function', 'call')) f.push('method syntax');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F12',
    'Pattern matching and switch expressions',
    'Pattern combinators (`and`, `or`, `not`) are keyword operators, property names inside property patterns are `property`, and the arm arrow is an operator.  **Scenario:** A switch expression that maps a validation status to a message.',
    'Combinators, property names and arrows have their own meaning.',
    'csharp',
    cs.patterns,
    [
      ['switch', 'keyword-control'],
      ['and', 'keyword', 'operator'],
      ['not', 'keyword', 'operator'],
      ['Code', 'identifier', 'property'],
      ['=>', 'operator'],
    ],
    () => (find(cs.patterns, 'csharp', '_', 'constant', 'discard') ? [] : ['discard']),
  ),
  lang(
    'CODEV-A07-F13',
    'SQL inside C# strings',
    'With `embedded-sql` the strings that start like a statement show SQL colours (keywords, tables and parameters), verbatim multi-line strings included; other strings stay plain.  **Scenario:** A Dapper repository with SQL strings.',
    'Recognised strings get SQL colours; the text never changes.',
    'csharp',
    cs.sql,
    [],
    async (el) => {
      const f: string[] = [];
      const code = cs.sql;
      const o = embeddedSqlOverlays(code, 'csharp');
      if (!o.some((x) => code.slice(x.start, x.end) === 'FROM' && x.category === 'keyword-dml')) f.push('FROM');
      if (!o.some((x) => code.slice(x.start, x.end) === 'DELETE')) f.push('DELETE');
      if (o.some((x) => code.slice(x.start, x.end) === 'not' || x.start > code.indexOf('"not sql')))
        f.push('plain string coloured');
      if (!o.some((x) => code.slice(x.start, x.end) === '@id' && (x.category === 'parameter' || x.category === 'variable'))) f.push('parameter');
      const root = el.shadowRoot!;
      el['embeddedSql'] = true;
      await tick(el);
      if (![...root.querySelectorAll('.t-keyword-dml')].some((n) => n.textContent === 'FROM')) f.push('not drawn');
      el['embeddedSql'] = false;
      await tick(el);
      if ([...root.querySelectorAll('.t-keyword-dml')].some((n) => n.textContent === 'FROM')) f.push('toggle off');
      return f;
    },
  ),
  lang(
    'CODEV-A07-F14',
    'Escaped and Unicode identifiers',
    'Identifiers such as `Año` and `NúmeroFactura` are one token, `@class` is an identifier and never a keyword, and `\\u0041bc` escapes stay inside the identifier.  **Scenario:** DTOs generated from a Spanish schema.',
    'Each identifier is one token; `@class` is not a keyword.',
    'csharp',
    cs.unicode,
    [['Año', 'identifier'], ['NúmeroFactura', 'identifier'], ['@class', 'identifier', 'verbatim']],
    () => (find(cs.unicode, 'csharp', '\\u0041bc', 'identifier') ? [] : ['unicode escape identifier']),
  ),

  // ------------------------------------------------------------------ Python
  lang(
    'CODEV-A08-F01',
    'Python keywords and soft keywords',
    '`language="python"` (alias `py`) colours keywords; a variable named `type` and a `match` statement coexist: only statement keywords are coloured.  **Scenario:** A pandas snippet that loads the AskYourData result.',
    'Hard keywords always, soft keywords only in statement position.',
    'python',
    py.soft,
    [
      ['import', 'keyword'],
      ['match', 'keyword-control'],
      ['case', 'keyword-control'],
      ['async', 'keyword'],
      ['def', 'keyword'],
      ['await', 'keyword-control'],
    ],
    () => {
      const f: string[] = [];
      if (getLanguage('py')?.id !== 'python') f.push('alias py');
      const t = toks(py.soft, 'python').filter((k) => k.text === 'type');
      if (t.some((k) => k.cat === 'keyword')) f.push('type coloured as keyword');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F02',
    'String literals and prefixes',
    'Single, double, raw, bytes and triple-quoted strings. A triple-quoted SQL string spanning lines stays string-coloured until the closing quotes; prefixes are part of the literal and escapes are marked.  **Scenario:** A SQLAlchemy snippet.',
    'Each literal ends at its closing delimiter; escapes are marked, raw strings have none.',
    'python',
    py.strings,
    [
      ['double', 'string'],
      ['\\n', 'string', 'escape'],
      ['b', 'string', 'prefix'],
    ],
    () => {
      const f: string[] = [];
      const c = py.strings;
      const from = c.indexOf('"""');
      const to = c.indexOf('"""', from + 3) + 3;
      if (inside(c, 'python', from, to).some((t) => t.category !== 'string')) f.push('triple string leaks');
      if (find(c, 'python', '\\d', 'string', 'escape')) f.push('raw string escapes');
      if (!find(c, 'python', 'after', 'identifier')) f.push('line after the string');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F03',
    'f-strings with nested expressions',
    '`f"{row[\'cliente\']:<20} {row[\'total\']:>10,.2f}"` shows the dictionary access as code and the alignment as a format part; `{{` is an escape, `!r` a conversion and nested specs such as `{width}` are holes.  **Scenario:** A report line.',
    'Holes are code, formats are string, plain strings with braces are untouched.',
    'python',
    py.fstr,
    [
      ['row', 'identifier'],
      ['{{', 'string', 'escape'],
      ['!r', 'string', 'conversion'],
    ],
    () => {
      const f: string[] = [];
      const c = py.fstr;
      if (!find(c, 'python', ':<20', 'string', 'format')) f.push('format');
      if (!find(c, 'python', 'width', 'identifier', 'interpolation')) f.push('nested hole');
      if (!find(c, 'python', "'", 'string', 'interpolation')) f.push('nested quotes');
      const plain = c.indexOf('"no {holes}');
      if (inside(c, 'python', plain, plain + 20).some((t) => t.modifiers.includes('interpolation')))
        f.push('plain string has holes');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F04',
    'Numeric literals',
    '`1_000_000` rows and `3.5e-4` thresholds are one number each; malformed ones such as `0b12` or `1__0` are marked invalid without breaking the line.  **Scenario:** A data snippet.',
    'Valid literals are one number token; invalid ones are marked.',
    'python',
    py.numbers,
    [
      ['1_000_000', 'number'],
      ['3.5e-4', 'number'],
      ['0xFF', 'number'],
      ['2j', 'number'],
    ],
    () => {
      const f: string[] = [];
      for (const bad of ['0b12', '1__0']) if (!find(py.numbers, 'python', bad, 'number', 'invalid')) f.push(bad);
      if (!find(py.numbers, 'python', 'cplx', 'identifier')) f.push('after invalid');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F05',
    'Comments and docstrings',
    'Module, class and function docstrings use the doc style; a triple-quoted SQL string in the body stays a string and `#` comments are comments.  **Scenario:** A documented helper.',
    'Only docstrings carry the doc modifier.',
    'python',
    py.docs,
    [['Module docstring.', 'comment', 'doc'], ['Class docstring.', 'comment', 'doc'], ['Run a query.', 'comment', 'doc']],
    () => {
      const f: string[] = [];
      const c = py.docs;
      const sql = c.indexOf('SELECT 1');
      if (inside(c, 'python', sql, sql + 8).some((t) => t.modifiers.includes('doc'))) f.push('SQL string is doc');
      if (!inside(c, 'python', sql, sql + 8).some((t) => t.category === 'string')) f.push('SQL string');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F06',
    'Decorators',
    'Decorators (`@app.get(...)`, `@cache(ttl=30)`) use their own style above the function while `a @ b` stays the matrix operator.  **Scenario:** A FastAPI endpoint.',
    'Decorators are marked; matrix multiplication is an operator.',
    'python',
    py.deco,
    [
      ['@app.get', 'function', 'decorator'],
      ['@cache', 'function', 'decorator'],
      ['@', 'operator'],
    ],
  ),
  lang(
    'CODEV-A08-F07',
    'Definitions: functions, classes and lambdas',
    'Function and class names carry `declaration`; calls are distinguished from declarations and `lambda` is a keyword.  **Scenario:** A small data-access module.',
    'Declared names stand out from calls.',
    'python',
    py.defs,
    [
      ['fetch', 'function', 'declaration'],
      ['fetch_all', 'function', 'declaration'],
      ['Repo', 'type', 'declaration'],
      ['lambda', 'keyword'],
    ],
    () => (find(py.defs, 'python', 'fetch', 'function', 'call') ? [] : ['call']),
  ),
  lang(
    'CODEV-A08-F08',
    'Built-in functions and constants',
    '`len` and `sum` read as built-ins, `None`/`True` as constants and `ValueError` as a built-in exception, while a project function that merely contains `len` in its name is a normal call.  **Scenario:** A notebook-style snippet.',
    'Built-ins and constants have their own categories.',
    'python',
    py.builtins,
    [
      ['sum', 'function', 'builtin'],
      ['len', 'function', 'builtin'],
      ['None', 'constant'],
      ['True', 'constant'],
      ['ValueError', 'type', 'builtin'],
    ],
    () => (find(py.builtins, 'python', 'len_of', 'function', 'declaration') ? [] : ['len_of']),
  ),
  lang(
    'CODEV-A08-F09',
    'Type hints and annotations',
    '`def run(sql: str, params: dict[str, Any] | None = None) -> list[Row]:` reads clearly: annotation names are types and the `|` in a union is an operator.  **Scenario:** A typed repository function.',
    'Annotations use the type category, unions use an operator.',
    'python',
    py.hints,
    [
      ['str', 'type', 'builtin'],
      ['Any', 'type', 'class'],
      ['Row', 'type', 'class'],
      ['|', 'operator'],
    ],
    () => (find(py.hints, 'python', 'int', 'type', 'builtin') ? [] : ['variable annotation']),
  ),
  lang(
    'CODEV-A08-F10',
    'Line continuation and bracket nesting',
    'A `cursor.execute(` call over eight lines and a backslash continuation tokenize in context and are not reported as indentation problems.  **Scenario:** A long call with adjacent string literals.',
    'Continuation lines are tokenized normally; no false indentation errors.',
    'python',
    py.cont,
    [['execute', 'function', 'call']],
    () => {
      const f: string[] = [];
      const r = validate(py.cont, { language: 'python' });
      if (r.diagnostics.length) f.push(`diagnostics ${r.diagnostics.map((d) => d.code).join()}`);
      if (!find(py.cont, 'python', '2', 'number')) f.push('continued line');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F11',
    'SQL inside Python strings',
    'With `embedded-sql` the SQL inside Python strings is coloured, including `%s`, `%(id)s` and `:name` parameters; ordinary strings stay plain.  **Scenario:** A notebook cell runs the SQL generated by AskYourData with `pd.read_sql`.',
    'Recognised SQL strings are coloured as SQL; parameters of every style are found.',
    'python',
    py.sql,
    [],
    async (el) => {
      const f: string[] = [];
      const c = py.sql;
      const o = embeddedSqlOverlays(c, 'python');
      const slice = (x: { start: number; end: number }) => c.slice(x.start, x.end);
      if (!o.some((x) => slice(x) === 'SELECT' && x.category === 'keyword-dml')) f.push('SELECT');
      if (!o.some((x) => slice(x) === '%s' && x.category === 'parameter')) f.push('%s');
      if (!o.some((x) => slice(x) === '%(id)s' && x.category === 'parameter')) f.push('%(id)s');
      if (!o.some((x) => slice(x) === ':total')) f.push(':total');
      if (o.some((x) => x.start > c.indexOf('just a sentence') - 2)) f.push('plain string coloured');
      el['embeddedSql'] = true;
      await tick(el);
      if (![...el.shadowRoot!.querySelectorAll('.t-keyword-dml')].some((n) => n.textContent === 'SELECT')) f.push('not drawn');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F12',
    'Interactive session prompts',
    'REPL transcripts: `>>>` and `...` prompts and output lines are dimmed (`prompt` and `output`), and copying with `strip-prompts` yields only the code.  **Scenario:** The docs show a REPL session that calls `format_sql` through a binding.',
    'Prompts and output are marked; copy without them gives the typed code.',
    'python',
    py.repl,
    [
      ['>>> ', 'comment', 'prompt'],
      ['... ', 'comment', 'prompt'],
      ['SELECT', 'comment', 'output'],
    ],
    async (el) => {
      const f: string[] = [];
      const stripped = stripReplPrompts(py.repl);
      if (stripped.includes('>>>') || stripped.includes('SELECT\n')) f.push('strip');
      if (!stripped.startsWith('from sqlfmt import format_sql\nsql = ')) f.push('start');
      if (!stripped.includes('for line in sql.splitlines():\n    print(line)')) f.push('continuation');
      el['stripPrompts'] = true;
      await tick(el);
      const copied = el['copyText']?.('code') ?? (await el['getCopyText']?.());
      if (typeof copied === 'string' && copied.includes('>>>')) f.push('copy keeps prompts');
      return f;
    },
  ),
  lang(
    'CODEV-A08-F13',
    'self, cls and dunder names',
    '`self` and `cls` are de-emphasised variables and dunder names are recognised: `__init__` as a special method and `__name__` as a special variable.  **Scenario:** A class that wraps query results.',
    'self/cls are marked; dunders are recognised.',
    'python',
    py.selfs,
    [
      ['self', 'variable', 'self'],
      ['cls', 'variable', 'self'],
      ['__init__', 'function', 'declaration'],
      ['__name__', 'variable', 'dunder'],
    ],
  ),

  // ------------------------------------------------------------------ JSON
  lang(
    'CODEV-A09-F01',
    'JSON tokenizer',
    '`language="json"` separates keys from values: keys are `property`, strings, numbers, `true/false/null` and punctuation each have their own category.  **Scenario:** AskYourData shows the payload returned by its query endpoint.',
    'Keys, strings, numbers, constants and punctuation are distinct.',
    'json',
    jsonSamples.payload,
    [
      ['"query"', 'identifier', 'property'],
      ['SELECT 1', 'string'],
      ['19.99', 'number'],
      ['true', 'constant'],
      ['null', 'constant'],
      ['{', 'punctuation'],
    ],
    () => (find(jsonSamples.payload, 'json', '"query"', 'string') ? ['key is a value string'] : []),
  ),
  lang(
    'CODEV-A09-F02',
    'JSON with comments and trailing commas',
    'A `tsconfig.json`-style file with comments and trailing commas: with `json` it reports problems, with `jsonc` it is clean; the colours are identical.  **Scenario:** A configuration file shown in the docs.',
    'Same colours in both modes; only the diagnostics differ.',
    'jsonc',
    jsonSamples.jsonc,
    [
      ['// compiler options', 'comment'],
      ['/* on */', 'comment'],
      ['"strict"', 'identifier', 'property'],
    ],
    () => {
      const f: string[] = [];
      if (validateJson(jsonSamples.jsonc, { jsonc: true }).length) f.push('jsonc has problems');
      const codes = validateJson(jsonSamples.jsonc).map((d) => d.code);
      if (!codes.includes('JSON006') || !codes.includes('JSON002')) f.push(`json codes ${codes.join()}`);
      const a = JSON.stringify(tokenize(jsonSamples.jsonc, { language: 'json' }));
      const b = JSON.stringify(tokenize(jsonSamples.jsonc, { language: 'jsonc' }));
      if (a !== b) f.push('colours differ');
      return f;
    },
  ),
  lang(
    'CODEV-A09-F03',
    'Lossless JSON pretty-print and minify',
    '`formatJson(text, {indent})` reflows JSON with 2, 4 or tab indent, or minifies with `0`, copying numbers and strings exactly as written, so a 19-digit identifier never changes.  **Scenario:** A user pastes a minified result row and formats it.',
    'Output reflows; every number and string is byte-identical.',
    'json',
    '{"id":1234567890123456789,"total":0.1000000000000000055511,"rows":[{"a":1},{"b":[]}],"s":"x\\u00e1"}',
    [['1234567890123456789', 'number']],
    () => {
      const f: string[] = [];
      const src = '{"id":1234567890123456789,"total":0.1000000000000000055511,"rows":[{"a":1},{"b":[]}],"s":"x\\u00e1"}';
      for (const indent of [2, 4, 'tab', 0] as const) {
        const r = formatJson(src, { indent });
        if (!r.ok) {
          f.push(`indent ${indent} failed`);
          continue;
        }
        const strip = (s: string) => s.replace(/\s+/g, '');
        if (strip(r.text) !== strip(src)) f.push(`indent ${indent} changed content`);
        if (indent === 0 && r.text !== src) f.push('minify');
        if (indent === 2 && !r.text.includes('\n  "id": 1234567890123456789')) f.push('2 spaces');
        if (indent === 'tab' && !r.text.includes('\n\t"id"')) f.push('tab');
      }
      if (formatJson('{"a":', { indent: 2 }).ok) f.push('invalid input formatted');
      return f;
    },
  ),
  lang(
    'CODEV-A09-F04',
    'JSON Lines (NDJSON)',
    '`language="jsonl"` (alias `ndjson`) treats every line as its own document: a broken line is flagged and the rest stay highlighted.  **Scenario:** A log of executed queries exported as NDJSON.',
    'Only the broken line is marked.',
    'jsonl',
    '{"q":"select 1","ms":4}\n{"q":"select 2","ms":9}\n{"q":"select 3",\n{"q":"select 4","ms":1}',
    [['"q"', 'identifier', 'property'], ['4', 'number']],
    () => {
      const f: string[] = [];
      if (getLanguage('ndjson')?.id !== 'jsonl') f.push('alias');
      const r = validate('{"q":"select 1","ms":4}\n{"q":"select 2","ms":9}\n{"q":"select 3",\n{"q":"select 4","ms":1}', { language: 'jsonl' });
      if (r.diagnostics.length !== 1 || r.diagnostics[0]!.line !== 3) f.push(`diagnostics ${JSON.stringify(r.diagnostics.map((d) => d.line))}`);
      return f;
    },
  ),
  lang(
    'CODEV-A09-F05',
    'Invalid JSON tolerance',
    'Typical model mistakes (single quotes, missing commas, unquoted keys, truncated output) keep sensible colours around the mistake: the rest of the keys and values still show, and the mistake is marked `invalid` and reported with a code.  **Scenario:** A model returns JSON with a missing closing quote.',
    'Colours stay sensible; each mistake is marked and reported.',
    'json',
    jsonSamples.mistakes,
    [['1', 'number'], ['2', 'number']],
    () => {
      const f: string[] = [];
      const c = jsonSamples.mistakes;
      if (!find(c, 'json', "'a'", 'string', 'invalid') && !toks(c, 'json').some((k) => k.mods.includes('single-quote')))
        f.push('single quotes');
      if (!find(c, 'json', 'b', 'identifier', 'invalid')) f.push('unquoted key');
      if (!toks(c, 'json').some((k) => k.mods.includes('unterminated'))) f.push('truncated string');
      const codes = validateJson(c).map((d) => d.code);
      for (const need of ['JSON007', 'JSON008', 'JSON009', 'JSON003'])
        if (!codes.includes(need)) f.push(`missing ${need}`);
      return f;
    },
  ),
  lang(
    'CODEV-A09-F06',
    'Escape sequences in JSON strings',
    'Valid escapes (`\\\\`, `\\"`, `\\u00e1`) are highlighted inside the string and invalid ones such as `\\q` or `\\u12` are marked.  **Scenario:** An error payload with a Windows path and escaped quotes.',
    'Valid escapes are highlighted, invalid ones are marked.',
    'json',
    jsonSamples.escapes,
    [['\\u00e1', 'string', 'escape'], ['\\"', 'string', 'escape']],
    () => {
      const f: string[] = [];
      const c = jsonSamples.escapes;
      if (!find(c, 'json', '\\q', 'string', 'invalid')) f.push('\\q');
      if (!find(c, 'json', '\\u12', 'string', 'invalid')) f.push('\\u12');
      if (find(c, 'json', '\\\\', 'string', 'invalid')) f.push('valid escape marked invalid');
      return f;
    },
  ),
  lang(
    'CODEV-A09-F07',
    'Long string values elided with expand',
    '`elide-at` shortens JSON string values longer than the threshold with an expand control; expanding shows the full value, emits `war-code-view-expand-change` and copying always yields the full text.  **Scenario:** A payload with a 40,000-character text column.',
    'Long values are shortened with a toggle; copy keeps the full text.',
    'json',
    `{"id": 1, "text": "${'lorem ipsum '.repeat(40)}", "short": "ok"}`,
    [],
    async (el) => {
      const f: string[] = [];
      const root = el.shadowRoot!;
      const full = el['code'] as string;
      const events: string[] = [];
      el.addEventListener('war-code-view-expand-change', (e) =>
        events.push(JSON.stringify((e as CustomEvent).detail)),
      );
      const btn = root.querySelector<HTMLElement>('.elide-toggle');
      if (!btn) return ['no elide control'];
      const shown = root.querySelector('.line .text')?.textContent ?? '';
      if (shown.length >= full.length) f.push('not shortened');
      if (!/more characters|characters more/.test(btn.textContent ?? '') && !btn.getAttribute('aria-label')) f.push('label');
      btn.click();
      await tick(el);
      if (!(root.querySelector('.line .text')?.textContent ?? '').includes('lorem ipsum '.repeat(40).trim())) f.push('expand');
      if (!events.length) f.push('event');
      if (el['copyText']() !== full) f.push('copy text changed');
      return f;
    },
    { elideAt: 120 },
  ),
  lang(
    'CODEV-A09-F08',
    'Folding of objects and arrays',
    'Objects and arrays fold from their gutter toggle or with `fold(range)` / `foldAll()`; the placeholder shows how many lines are hidden and copying still yields every line.  **Scenario:** A nested schema description folded to its top-level tables.',
    'Folding hides children and shows counts; copy is unchanged.',
    'json',
    `{\n  "customers": {\n    "id": "int",\n    "name": "text"\n  },\n  "orders": {\n    "id": "int",\n    "total": "decimal"\n  }\n}`,
    [],
    async (el) => {
      const f: string[] = [];
      const root = el.shadowRoot!;
      const code = el['code'] as string;
      const folds = computeFolds(code, 'json', 'block');
      if (folds.length !== 3) f.push(`fold ranges ${folds.length}`);
      el['foldAll']?.(1);
      await tick(el);
      const lines = [...root.querySelectorAll('.line')].length;
      if (lines >= code.split('\n').length) f.push('nothing hidden');
      if (!root.querySelector('.fold-placeholder')) f.push('placeholder');
      el['unfoldAll']?.();
      await tick(el);
      if ([...root.querySelectorAll('.line')].length !== code.split('\n').length) f.push('unfold');
      return f;
    },
    { folding: 'block' },
  ),
  lang(
    'CODEV-A09-F09',
    'Copy JSON path of the value under the cursor',
    '`jsonPathAt(text, offset, syntax)` gives the JSONPath (`$.rows[0].total`) or JavaScript accessor (`rows[0].total`) of the value at a position; the viewer shows it for the focused token and the action emits `war-code-view-action`.  **Scenario:** A developer copies the path of a nested field to use in a pandas expression.',
    'The path of the value under the cursor is shown and copyable.',
    'json',
    '{"rows": [{"id": 1, "total": 19.99}], "meta": {"a b": true}}',
    [],
    async (el) => {
      const f: string[] = [];
      const c = '{"rows": [{"id": 1, "total": 19.99}], "meta": {"a b": true}}';
      const at = c.indexOf('19.99');
      if (jsonPathAt(c, at) !== '$.rows[0].total') f.push(`jsonpath ${jsonPathAt(c, at)}`);
      if (jsonPathAt(c, at, 'js') !== 'rows[0].total') f.push('js accessor');
      if (jsonPathAt(c, c.indexOf('true')) !== '$.meta["a b"]') f.push(`bracket key ${jsonPathAt(c, c.indexOf('true'))}`);
      if (jsonPathAt(c, c.indexOf('"id"')) !== '$.rows[0].id') f.push('key path');
      const events: unknown[] = [];
      el.addEventListener('war-code-view-action', (e) => events.push((e as CustomEvent).detail));
      const path = el['pathAt']?.(1, c.indexOf('19.99') + 1);
      if (path !== '$.rows[0].total') f.push(`component path ${path}`);
      return f;
    },
    { jsonPath: true },
  ),

  // ------------------------------------------------------------------ A17 checks
  lang(
    'CODEV-A17-F13',
    'JSON parse errors with exact position',
    '`validate(text, {language: "json"})` reports one marker at the exact error position with codes `JSON001`..`JSON099`; `jsonc` accepts comments and trailing commas.  **Scenario:** A tool result in the chat contains a trailing comma and the viewer points at it.',
    'One marker at the exact error position; the jsonc variant accepts comments.',
    'json',
    '{\n  "rows": [1, 2,],\n  "ok": true\n}',
    [],
    async (el) => {
      const f: string[] = [];
      const r = validate('{\n  "rows": [1, 2,],\n  "ok": true\n}', { language: 'json' });
      const d = r.diagnostics;
      if (d.length !== 1 || d[0]!.line !== 2 || d[0]!.column !== 16 || d[0]!.code !== 'JSON002')
        f.push(`marker ${JSON.stringify(d.map((x) => [x.code, x.line, x.column]))}`);
      if (validate('{"a": 1, // c\n}', { language: 'jsonc' }).diagnostics.length) f.push('jsonc');
      if (!validate('{"a": 1, // c\n}', { language: 'json' }).diagnostics.some((x) => x.code === 'JSON006')) f.push('comment in json');
      el['validateNow']?.();
      await wait(10);
      await tick(el);
      if (!el.shadowRoot!.querySelector('.d-error')) f.push('not drawn');
      return f;
    },
  ),
  lang(
    'CODEV-A17-F14',
    'Python basic checks',
    '`validate(text, {language: "python"})` marks a missing colon after `for row in rows`, an unexpected or missing indent, unmatched brackets (`PY002`) and unterminated strings with codes `PY001`..`PY099`.  **Scenario:** A generated pandas snippet misses a colon.',
    'Markers appear at the missing colon or the inconsistent indent.',
    'python',
    'rows = load()\nfor row in rows\n    print(row)\nif rows:\nprint("empty")',
    [],
    () => {
      const f: string[] = [];
      const code = 'rows = load()\nfor row in rows\n    print(row)\nif rows:\nprint("empty")';
      const r = validate(code, { language: 'python' });
      const by = (c: string) => r.diagnostics.filter((d) => d.code === c);
      if (by('PY001')[0]?.line !== 2) f.push('missing colon');
      if (by('PY003')[0]?.line !== 5) f.push('expected indented block');
      if (validate('def f(x):\n    return [x,\n        x]\n', { language: 'python' }).diagnostics.length) f.push('false positive');
      if (!validate('x = (1,\n', { language: 'python' }).diagnostics.some((d) => d.code === 'PY002')) f.push('bracket');
      if (!validate("x = 'abc\n", { language: 'python' }).diagnostics.some((d) => d.code === 'PY005')) f.push('string');
      return f;
    },
  ),
  lang(
    'CODEV-A17-F15',
    'C# basic checks',
    '`validate(text, {language: "csharp"})` marks unbalanced braces (`CS001`), unterminated strings (`CS003`) and a likely missing semicolon (`CS002`, a warning).  **Scenario:** A generated Dapper snippet misses a semicolon after the query string.',
    'Markers appear at the unbalanced brace or the likely missing semicolon.',
    'csharp',
    'public void Run()\n{\n    var q = "select 1"\n    db.Execute(q);\n',
    [],
    () => {
      const f: string[] = [];
      const code = 'public void Run()\n{\n    var q = "select 1"\n    db.Execute(q);\n';
      const r = validate(code, { language: 'csharp' });
      const semi = r.diagnostics.find((d) => d.code === 'CS002');
      if (!semi || semi.line !== 3 || semi.severity !== 'warning') f.push('semicolon');
      if (!r.diagnostics.some((d) => d.code === 'CS001' && d.line === 2)) f.push('brace');
      const ok = validate('public void Run()\n{\n    var q = "select 1";\n    db.Execute(q);\n}\n', { language: 'csharp' });
      if (ok.diagnostics.length) f.push('false positive');
      return f;
    },
  ),

  // ------------------------------------------------------------------ A25 shared languages
  lang(
    'CODEV-A25-F01',
    'JavaScript',
    '`language="javascript"` loads its tokenizer on first use and maps tokens to the shared categories: template literals with holes, regular expressions, classes and async code.  **Scenario:** A chat answer shows a fetch call that sends the generated SQL to an API.',
    'Tokens get the shared categories; the language module loads only when used.',
    'javascript',
    "const re = /ab+c/gi;\nconst url = `/api/${table}?q=${encodeURIComponent(sql)}`;\nclass Api extends Base {\n  async run(sql) {\n    return await fetch(url, { method: 'POST', body: sql });\n  }\n}",
    [
      ['const', 'keyword'],
      ['class', 'keyword'],
      ['return', 'keyword-control'],
      ['/ab+c/gi', 'string', 'regex'],
      ['Api', 'type', 'declaration'],
      ['run', 'function'],
    ],
    () => {
      const f: string[] = [];
      if (!find("`a ${x + 1} b`", 'javascript', 'x', 'identifier', 'interpolation')) f.push('template hole');
      return f;
    },
  ),
  lang(
    'CODEV-A25-F02',
    'TypeScript',
    '`language="typescript"` adds types, generics, interfaces and decorators to the JavaScript tokens.  **Scenario:** Docs show the typed validator signature.',
    'Tokens get the shared categories; the language module loads only when used.',
    'typescript',
    "interface Result<T> { rows: T[]; ms: number }\n@Injectable()\nexport class Repo {\n  async run<T>(sql: string): Promise<Result<T>> {\n    return { rows: [], ms: 0 };\n  }\n}",
    [
      ['interface', 'keyword'],
      ['Result', 'type', 'declaration'],
      ['string', 'type', 'builtin'],
      ['number', 'type', 'builtin'],
      ['Promise', 'type'],
      ['@Injectable', 'type', 'attribute'],
    ],
  ),
  lang(
    'CODEV-A25-F03',
    'Bash and shell',
    '`language="bash"` colours commands, options, variables, strings and here-documents (the body stays string-coloured until the delimiter).  **Scenario:** A recipe shows the shell command that runs a database migration.',
    'Tokens get the shared categories; the language module loads only when used.',
    'bash',
    '#!/bin/bash\nset -e\nDB="${DATABASE_URL:-postgres://localhost/app}"\nif [ -f migrate.sql ]; then\n  psql "$DB" --quiet <<SQL | tee out.log\nselect 1;\nSQL\nfi',
    [
      ['set', 'function', 'builtin'],
      ['-e', 'parameter', 'option'],
      ['if', 'keyword-control'],
      ['--quiet', 'parameter', 'option'],
      ['select 1;', 'string', 'heredoc'],
      ['$DB', 'variable', 'interpolation'],
    ],
  ),
  lang(
    'CODEV-A25-F04',
    'YAML',
    '`language="yaml"` colours keys, anchors and aliases, tags, scalars and block scalars (every indented line after `|` is a string).  **Scenario:** A CI configuration that runs the SQL tests.',
    'Tokens get the shared categories; the language module loads only when used.',
    'yaml',
    'name: sql-tests\non:\n  push: { branches: [main] }\njobs:\n  test: &base\n    runs-on: ubuntu-latest\n    steps:\n      - run: |\n          npm ci\n          npm test\n  lint: *base\nretries: 3 # twice\nenabled: true',
    [
      ['name', 'identifier', 'property'],
      ['&base', 'variable', 'anchor'],
      ['*base', 'variable', 'alias'],
      ['3', 'number'],
      ['true', 'constant'],
      ['# twice', 'comment'],
      ['          npm test', 'string', 'block'],
    ],
  ),
  lang(
    'CODEV-A25-F05',
    'XML and HTML',
    '`language="xml"` (alias `html`) colours tags, attributes, entities, comments and CDATA; the content of `<script>` is shown as text, never run or injected.  **Scenario:** A model returns an HTML snippet and it is shown safely as code.',
    'Tokens get the shared categories; the language module loads only when used.',
    'xml',
    '<!DOCTYPE html>\n<div class="card" id=main>\n  Tom &amp; Jerry <!-- note -->\n  <script>\n    alert("<b>x</b>");\n  </script>\n</div>',
    [
      ['div', 'keyword', 'tag'],
      ['class', 'identifier', 'attribute'],
      ['"card"', 'string'],
      ['&amp;', 'constant', 'entity'],
      ['<!-- note -->', 'comment'],
    ],
    () => {
      const f: string[] = [];
      const c = '<script>\n  alert("<b>x</b>");\n</script>';
      if (find(c, 'xml', 'b', 'keyword', 'tag')) f.push('script content tokenized as markup');
      return f;
    },
  ),
  lang(
    'CODEV-A25-F06',
    'Java',
    '`language="java"` loads on first use; text blocks span lines, annotations and generics follow the shared categories.  **Scenario:** A JDBC sample runs the generated SQL.',
    'Tokens get the shared categories; the language module loads only when used.',
    'java',
    '@Repository\npublic class Orders {\n  private static final String SQL = """\n      SELECT id FROM orders\n      """;\n  public List<Order> all(Connection c) throws SQLException {\n    try (var st = c.prepareStatement(SQL)) { return List.of(); }\n  }\n}',
    [
      ['@Repository', 'type', 'attribute'],
      ['class', 'keyword'],
      ['Orders', 'type', 'declaration'],
      ['throws', 'keyword'],
      ['try', 'keyword-control'],
      ['List', 'type'],
    ],
    () => {
      const f: string[] = [];
      const c = '  String s = """\n    SELECT id\n    """;\n  int after = 1;';
      const from = c.indexOf('"""');
      const to = c.indexOf('"""', from + 3) + 3;
      if (inside(c, 'java', from, to).some((t) => t.category !== 'string')) f.push('text block leaks');
      return f;
    },
  ),
  lang(
    'CODEV-A25-F07',
    'Go',
    '`language="go"` loads on first use; raw strings span lines and `func` names are declarations.  **Scenario:** A Go sample shows `database/sql` usage.',
    'Tokens get the shared categories; the language module loads only when used.',
    'go',
    'package store\n\nfunc Count(db *sql.DB) (int, error) {\n\tvar n int\n\terr := db.QueryRow(`SELECT count(*)\nFROM orders`).Scan(&n)\n\treturn n, err\n}',
    [
      ['package', 'keyword'],
      ['func', 'keyword'],
      ['Count', 'function', 'declaration'],
      ['int', 'type', 'builtin'],
      ['return', 'keyword-control'],
    ],
    () => {
      const f: string[] = [];
      const c = 'x := `a\nfunc b`\ny := 1';
      if (find(c, 'go', 'func', 'keyword')) f.push('raw string keyword');
      if (!find(c, 'go', 'y', 'identifier')) f.push('after raw');
      return f;
    },
  ),
  lang(
    'CODEV-A25-F08',
    'Rust',
    '`language="rust"` loads on first use; lifetimes, macros, attributes, raw strings and nested block comments follow the shared categories.  **Scenario:** A Rust sample shows `sqlx` query macros.',
    'Tokens get the shared categories; the language module loads only when used.',
    'rust',
    '#[derive(Debug)]\nstruct Row<\'a> { name: &\'a str }\n/* outer /* inner */ still comment */\nasync fn count(pool: &PgPool) -> Result<i64, sqlx::Error> {\n    let n = sqlx::query_scalar!("SELECT count(*) FROM orders").fetch_one(pool).await?;\n    Ok(n)\n}',
    [
      ['fn', 'keyword'],
      ['async', 'keyword'],
      ['count', 'function', 'declaration'],
      ["'a", 'qualifier', 'lifetime'],
      ['i64', 'type', 'builtin'],
      ['derive', 'type', 'attribute'],
    ],
    () => (find('/* a /* b */ c */ x', 'rust', '/* a /* b */ c */', 'comment') ? [] : ['nested comment']),
  ),
  lang(
    'CODEV-A25-F09',
    'Language conformance kit',
    '`runLanguageConformance(definition, corpus)` runs the checks every language has to pass (well-formed tokens, resumable state, determinism, long lines, corpus expectations) and lists passing and failing checks with reasons.  **Scenario:** A contributor adds Kotlin and the kit tells them what is missing.',
    'The report lists passing and failing checks with reasons.',
    'text',
    'fun main() { println("hi") }',
    [],
    () => {
      const f: string[] = [];
      const good = runLanguageConformance(getLanguage('python')!, [
        { code: 'def f(): pass', expect: [['def', 'keyword']] },
      ]);
      if (good.failed) f.push(`python fails ${good.checks.filter((c) => !c.ok).map((c) => c.name).join()}`);
      const bad = runLanguageConformance(
        {
          id: 'kotlin',
          label: 'Kotlin',
          aliases: [],
          family: 'other',
          tokenizeLine: (line) => ({
            tokens: [{ start: 0, end: line.length + 3, category: 'keyword', modifiers: [] }],
            state: '',
          }),
        },
        [{ code: 'fun main() {}', expect: [['fun', 'keyword']] }],
      );
      if (bad.failed === 0 || !bad.checks.some((c) => !c.ok && c.reason)) f.push('failure not reported');
      return f;
    },
  ),
  lang(
    'CODEV-A25-F10',
    'Third-party language packs policy',
    '`registerLanguagePack({definition, pack})` accepts a tokenizer from outside only when its id is well formed, it does not replace a built-in language and it passes the conformance kit; the viewer then uses it.  **Scenario:** A company ships an internal DSL highlighter as its own package.',
    'The pack is available after registration; unsafe packs are refused with reasons.',
    'text',
    'TOTAL revenue BY region',
    [],
    async (el) => {
      const f: string[] = [];
      const pack = {
        definition: {
          id: 'acme-dsl',
          label: 'Acme DSL',
          aliases: ['acme'],
          family: 'other' as const,
          tokenizeLine: (line: string) => ({
            tokens: [...line.matchAll(/\b[A-Z]+\b/g)].map((m) => ({
              start: m.index!,
              end: m.index! + m[0].length,
              category: 'keyword' as const,
              modifiers: [] as string[],
            })),
            state: '',
          }),
        },
        pack: { name: '@acme/code-view-dsl', version: '1.0.0' },
      };
      if (!registerLanguagePack(pack).ok) f.push('rejected a good pack');
      el['language'] = 'acme';
      await tick(el);
      if (![...el.shadowRoot!.querySelectorAll('.t-keyword')].some((n) => n.textContent === 'TOTAL')) f.push('not used');
      if (registerLanguagePack({ definition: { ...pack.definition, id: 'sql' } }).ok) f.push('replaced sql');
      if (registerLanguagePack({ definition: { ...pack.definition, id: 'Bad Id!' } }).ok) f.push('bad id');
      unregisterLanguage('acme-dsl');
      return f;
    },
  ),
];

void unitOk;

// ---------------------------------------------------------------------- view features
import {
  TokenStore,
  measureTokenMemory,
  memorySampleLines,
  resolveLanguage,
  splitLines,
  tokenMemoryBudget,
  tokenizeLines,
  tryFormatSql,
  handleTokenizeMessage,
} from '../../../../packages/core/src/code-view/index.js';
import {
  drawCodeImage,
  type Ctx2D,
} from '../../../../packages/components/src/components/code-view/code-view-image.js';

const view = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  code: string,
  check: CodeViewSpec['check'],
  props: Record<string, unknown> = {},
  language = 'sql',
): CodeViewSpec => ({ id, title, description, expectedBehavior, code, language, props, check });

const q = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) =>
  el.shadowRoot!.querySelector<T>(sel);
const qa = (el: CodeViewEl, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
const css = (el: CodeViewEl): string =>
  ([] as unknown[])
    .concat((el.constructor as unknown as { styles: unknown }).styles)
    .map((st) => (st as { cssText?: string }).cssText ?? '')
    .join('');

const proc = `CREATE PROCEDURE dbo.close_orders @day DATE AS
BEGIN
SET NOCOUNT ON;
IF @day IS NULL
BEGIN
SELECT 1 AS missing
END
ELSE
BEGIN TRY
UPDATE orders SET closed = 1 WHERE day = @day
END TRY
BEGIN CATCH
THROW
END CATCH
END`;

const pg = `CREATE FUNCTION total(n int) RETURNS int AS $$ DECLARE r int; BEGIN IF n > 1 THEN SELECT 1 INTO r; ELSE SELECT 2 INTO r; END IF; RETURN r; END; $$ LANGUAGE plpgsql;`;

const bigSql = Array.from({ length: 14 }, (_, i) => `select ${i} as n${i} from t${i} where a = ${i};`).join('\n');

export const viewFeatureSpecs: CodeViewSpec[] = [
  view(
    'CODEV-A10-F17',
    'Procedural blocks',
    'With `procedural` in the format options, T-SQL `BEGIN ... END`, `IF ... ELSE`, `WHILE`, `BEGIN TRY ... END CATCH`, PL/pgSQL bodies inside `$$` and PL/SQL blocks are indented by block and the SQL statements inside follow the expanded rules. It is off by default: procedural bodies are left as written.  **Scenario:** A model writes a stored procedure without indentation.',
    'Blocks are indented, statements inside are formatted, the tokens never change.',
    proc,
    async (el) => {
      const f: string[] = [];
      const on = tryFormatSql(proc, { procedural: true, dialect: 'tsql' });
      if (!on.ok) return ['procedural format failed'];
      const lines = on.text.split('\n');
      const indentOf = (needle: string) => {
        const l = lines.find((x) => x.trim().startsWith(needle));
        return l ? /^ */.exec(l)![0].length : -1;
      };
      if (indentOf('BEGIN') !== 0 && !on.text.split('\n').some((l) => /^BEGIN$/.test(l))) f.push('outer block');
      if (indentOf('SET NOCOUNT ON') !== 4) f.push(`body indent ${indentOf('SET NOCOUNT ON')}`);
      if (!lines.some((l) => /^ {8}SELECT$/.test(l))) f.push('nested statement');
      if (!lines.some((l) => /^ {4}BEGIN TRY$/.test(l))) f.push('try block');
      if (!lines.some((l) => /^ {8}THROW$/.test(l))) f.push('catch body');
      const norm = (t: string) =>
        tokenize(t, { language: 'tsql' })
          .map((k) => t.slice(k.start, k.end).toLowerCase())
          .filter((x) => x.trim());
      if (norm(on.text).join(' ') !== norm(proc).join(' ')) f.push('tokens changed');
      const again = tryFormatSql(on.text, { procedural: true, dialect: 'tsql' });
      if (!again.ok || again.text !== on.text) f.push('not idempotent');
      const pgr = tryFormatSql(pg, { procedural: true, dialect: 'plpgsql' });
      if (!pgr.ok || !/\$\$\n {4}DECLARE/.test(pgr.text) || !/^ {12}SELECT/m.test(pgr.text)) f.push('dollar body');
      const off = tryFormatSql(proc, { dialect: 'tsql' });
      if (off.ok && /^ {8}SELECT$/m.test(off.text) && /^ {4}BEGIN TRY$/m.test(off.text)) f.push('on by default');
      el['formatOptions'] = { procedural: true, dialect: 'tsql' };
      el['formatted'] = true;
      await tick(el);
      if (!el['copyText']('formatted').includes('    BEGIN TRY')) f.push('component format');
      return f;
    },
    { formatToggle: true, language: 'tsql' },
    'tsql',
  ),
  view(
    'CODEV-A15-F12',
    'Copy as image',
    '`copyImage()` (or `copy-source="image"`) draws the visible code to a canvas with the colours the viewer shows right now and copies a PNG, or downloads it when the clipboard cannot take images. The module loads on first use and makes no network request.  **Scenario:** A user shares a formatted query as an image.',
    'Tokens are drawn in their category colours; the drawing module is lazy.',
    'SELECT id, name\nFROM clientes\nWHERE id = 7',
    async (el) => {
      const f: string[] = [];
      const calls: string[] = [];
      let fill = '';
      const ctx: Ctx2D = {
        set fillStyle(v: string) {
          fill = v;
        },
        get fillStyle() {
          return fill;
        },
        font: '',
        textBaseline: '',
        fillRect: () => calls.push('rect'),
        fillText: (t: string) => calls.push(`${fill}|${t}`),
        measureText: (t: string) => ({ width: t.length * 8 }),
        scale: () => undefined,
      };
      const code = el['code'] as string;
      const lines = splitLines(code);
      const lt = tokenizeLines(lines, resolveLanguage('sql'));
      let size = [0, 0];
      const theme = { background: 'bg', text: 'plain', lineNumber: 'ln', categories: { 'keyword-dml': 'kw', number: 'num' } };
      const out = drawCodeImage(
        ctx,
        lines.map((text, i) => ({ text, tokens: lt.lines[i]! })),
        theme,
        { lineNumbers: true, padding: 10, scale: 2 },
        (w, h) => (size = [w, h]),
      );
      if (out.width !== size[0] || out.height !== size[1] || out.height < 3 * 21) f.push('size');
      if (!calls.includes('kw|SELECT')) f.push('keyword colour');
      if (!calls.includes('num|7')) f.push('number colour');
      if (!calls.includes('ln|2')) f.push('line number');
      if (!calls.includes('rect')) f.push('background');
      const events: unknown[] = [];
      el.addEventListener('war-code-view-copy', (e) => events.push((e as CustomEvent).detail));
      const result = await el['copyImage']();
      if (!['copied', 'downloaded', 'unavailable'].includes(result)) f.push(`result ${String(result)}`);
      if (!events.length) f.push('copy event');
      return f;
    },
    { lineNumbers: true },
  ),
  view(
    'CODEV-A16-F05',
    'Focus mode',
    '`lineMarks` with kind `focus` dims every other line to `--war-code-view-dim-opacity`; hovering or focusing the block restores full opacity so the rest of the code stays readable.  **Scenario:** A docs page draws attention to the WHERE clause.',
    'Only the focused lines stand out; hover or focus restores the rest.',
    'SELECT c.nombre,\n       SUM(v.total) AS total\nFROM clientes c\nJOIN ventas v ON v.cliente_id = c.id\nWHERE v.fecha >= \'2026-01-01\'\n  AND c.activo = 1\nGROUP BY c.nombre',
    (el) => {
      const f: string[] = [];
      if (qa(el, '.line[data-mark="focus"]').length !== 2) f.push('focused lines');
      if (!q(el, '.base[data-focus]')) f.push('dim flag');
      const c = css(el);
      if (!c.includes('--war-code-view-dim-opacity')) f.push('dim variable');
      if (!/data-focus\][^{]*:hover[^{]*\.line/.test(c) && !/data-focus\]:hover/.test(c)) f.push('hover restores');
      return f;
    },
    { lineMarks: 'focus:5-6' },
  ),
  view(
    'CODEV-A16-F09',
    'Folding regions',
    '`folding` (`statement`, `block` or `indent`) adds gutter toggles; a folded region leaves one line with a placeholder that counts the hidden lines. `fold(range)`, `foldAll()` and `unfoldAll()` work from code and copying always yields every line.  **Scenario:** A reviewer folds the CTEs of a long query.',
    'Folded lines are hidden and counted; unfolding restores them; copy is unchanged.',
    'WITH a AS (\n  SELECT 1 AS x\n  FROM t\n), b AS (\n  SELECT 2 AS y\n  FROM u\n)\nSELECT *\nFROM a, b;',
    async (el) => {
      const f: string[] = [];
      const code = el['code'] as string;
      const total = code.split('\n').length;
      if (qa(el, '.fold-toggle').length < 2) f.push('gutter toggles');
      if (!el['fold'](1)) f.push('fold(1)');
      await tick(el);
      const ph = q(el, '.fold-placeholder');
      if (!ph || !/2/.test(ph.textContent ?? '')) f.push(`placeholder ${ph?.textContent?.trim()}`);
      if (qa(el, '.line').length !== total - 2) f.push(`lines ${qa(el, '.line').length}`);
      if (el['copyText']() !== code) f.push('copy changed');
      ph?.click();
      await tick(el);
      if (qa(el, '.line').length !== total) f.push('unfold by click');
      el['foldAll']();
      await tick(el);
      if (qa(el, '.line').length >= total - 2) f.push('foldAll');
      el['unfoldAll']();
      await tick(el);
      if (qa(el, '.line').length !== total) f.push('unfoldAll');
      for (const mode of ['statement', 'block', 'indent'] as const)
        if (!computeFolds(code, 'sql', mode).length) f.push(`mode ${mode}`);
      return f;
    },
    { folding: 'block' },
  ),
  view(
    'CODEV-A16-F12',
    'Line click and line anchors',
    '`war-code-view-line-click` reports `{line, anchor}` when a line number is clicked. `lineAnchor(n)` produces `L12` (prefix from `line-anchor-prefix`) and `parseLineAnchor("#L12-L14")` gives the range; the component never changes the page URL.  **Scenario:** A docs site links to a specific line of an example.',
    'A click reports the line and its anchor; the page URL is untouched.',
    'select 1;\nselect 2;\nselect 3;\nselect 4;',
    async (el) => {
      const f: string[] = [];
      const events: Array<Record<string, unknown>> = [];
      el.addEventListener('war-code-view-line-click', (e) => events.push((e as CustomEvent).detail as Record<string, unknown>));
      const hash = location.hash;
      q(el, '.line[data-line="3"] .ln')!.click();
      await tick(el);
      if (events.length !== 1 || events[0]!['line'] !== 3 || events[0]!['anchor'] !== 'Q3') f.push(`event ${JSON.stringify(events)}`);
      if (location.hash !== hash) f.push('URL changed');
      if (el['lineAnchor'](12) !== 'Q12') f.push('lineAnchor');
      const r = el['parseLineAnchor']('#Q2-Q4');
      if (!r || r[0] !== 2 || r[1] !== 4) f.push('range');
      if (el['parseLineAnchor']('#Q99') !== null) f.push('out of range');
      if (el['parseLineAnchor']('#L2') !== null) f.push('other prefix');
      return f;
    },
    { lineNumbers: true, lineAnchorPrefix: 'Q' },
  ),
  view(
    'CODEV-A16-F13',
    'Gutter slot and custom gutter markers',
    '`gutterMarkers` (`[{line, icon, label}]`) draws a marker per line with a text alternative, and the slot `gutter-marker-<line>` lets the host put its own content there.  **Scenario:** AskYourData marks the line where a full table scan was detected.',
    'Markers have an accessible name and a slot for custom content.',
    'select * from ventas\nwhere total > 10\norder by fecha',
    (el) => {
      const f: string[] = [];
      const m = q(el, '.line[data-line="2"] .gutter-marker');
      if (!m) return ['marker'];
      if (m.getAttribute('role') !== 'img' || m.getAttribute('aria-label') !== 'Full table scan') f.push('text alternative');
      if (!m.textContent?.includes('!')) f.push('icon');
      if (!q(el, '.line[data-line="2"] slot[name="gutter-marker-2"]')) f.push('slot');
      if (qa(el, '.gutter-marker').length !== 1) f.push('only one line');
      return f;
    },
    { gutterMarkers: [{ line: 2, icon: '!', label: 'Full table scan' }] },
  ),
  view(
    'CODEV-A16-F14',
    'Expand to full screen',
    '`expandable` adds an Expand action that opens the code in a modal dialog at full size with the same language and options; closing returns focus to the trigger and `war-code-view-expand-change` reports both transitions.  **Scenario:** A user expands a 400-line script from a chat bubble.',
    'The dialog shows the same code; focus returns to the trigger.',
    Array.from({ length: 30 }, (_, i) => `select ${i} from t;`).join('\n'),
    async (el) => {
      const f: string[] = [];
      const events: boolean[] = [];
      el.addEventListener('war-code-view-expand-change', (e) => {
        const d = (e as CustomEvent).detail as { kind?: string; expanded?: boolean };
        if (d.kind === 'view') events.push(d.expanded === true);
      });
      const btn = q(el, '.expand-button')!;
      if (!btn) return ['expand button'];
      btn.focus();
      btn.click();
      await tick(el);
      await wait(5);
      const dlg = q(el, 'dialog.full');
      if (!dlg) return ['dialog'];
      const inner = dlg.querySelector('war-code-view') as CodeViewEl | null;
      if (!inner || inner['code'] !== el['code'] || inner['language'] !== el['language']) f.push('same code');
      el['collapse']();
      await tick(el);
      await wait(5);
      if (q(el, 'dialog.full')) f.push('closed');
      if (events.join() !== 'true,false') f.push(`events ${events.join()}`);
      if (el.shadowRoot!.activeElement !== q(el, '.expand-button')) f.push('focus returns');
      return f;
    },
    { expandable: true },
  ),
  view(
    'CODEV-A17-F24',
    'Quick actions hook on diagnostics',
    '`diagnosticActions(diagnostic)` returns actions such as "Ask the assistant to fix"; they appear in the problems list and emit `war-code-view-action` with the diagnostic. The component never edits the code.  **Scenario:** AskYourData offers a fix on a syntax error and sends it back to its model.',
    'Actions appear next to each problem and report the diagnostic; the text is untouched.',
    "SELECT id, FROM clientes WHERE name = 'ana'",
    async (el) => {
      const f: string[] = [];
      const code = el['code'] as string;
      el['diagnosticActions'] = (d: { severity: string }) =>
        d.severity === 'error' ? [{ id: 'fix', label: 'Ask the assistant to fix' }] : [];
      await tick(el);
      q(el, '.status')!.click();
      await tick(el);
      const btn = q(el, '.problem-action');
      if (!btn) return ['action button'];
      if (!/assistant/.test(btn.textContent ?? '')) f.push('label');
      const events: Array<Record<string, unknown>> = [];
      el.addEventListener('war-code-view-action', (e) => events.push((e as CustomEvent).detail as Record<string, unknown>));
      btn.click();
      if (events[0]?.['id'] !== 'fix') f.push('action id');
      const d = events[0]?.['diagnostic'] as { line?: number; message?: string } | undefined;
      if (d?.line !== 1 || !d.message) f.push('diagnostic detail');
      if (el['code'] !== code) f.push('code edited');
      return f;
    },
    { diagnostics: [{ line: 1, column: 11, severity: 'error', message: 'A column is missing before FROM', code: 'SQL010' }] },
  ),
  view(
    'CODEV-A17-F25',
    'Severity filter',
    '`min-severity` hides lower severities from rendering and from the summary without deleting them; the summary says that some problems are hidden (`1 errors, 3 hidden`).  **Scenario:** A host shows only errors in compact chat bubbles and everything in the full view.',
    'Lower severities are hidden and counted; the list still holds them.',
    'select a,\n b,\n c\nfrom t',
    async (el) => {
      const f: string[] = [];
      const status = () => q(el, '.status')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      if (!/hidden/.test(status())) f.push(`summary ${status()}`);
      if (!/3 hidden/.test(status())) f.push('hidden count');
      if (qa(el, '.d-warning').length) f.push('warnings drawn');
      if (!qa(el, '.d-error').length) f.push('error drawn');
      if ((el['diagnostics'] as unknown[]).length !== 4) f.push('diagnostics deleted');
      el['minSeverity'] = '';
      await tick(el);
      if (/hidden/.test(status())) f.push('all shown');
      return f;
    },
    {
      minSeverity: 'error',
      diagnostics: [
        { line: 1, column: 8, severity: 'error', message: 'e' },
        { line: 2, column: 2, severity: 'warning', message: 'w1' },
        { line: 3, column: 2, severity: 'warning', message: 'w2' },
        { line: 4, column: 1, severity: 'info', message: 'i' },
      ],
    },
  ),
  view(
    'CODEV-A20-F04',
    'Optional worker tokenization',
    '`worker="auto"` (or `on`) with `worker-url` tokenizes very large inputs in a module worker loaded from a URL (never a blob, so it works under a strict CSP) and produces exactly the same tokens as the main thread. When the worker fails, the main thread highlights the text.  **Scenario:** A data tool shows multi-megabyte SQL dumps.',
    'Worker tokens equal main-thread tokens; blob URLs are refused; failures fall back.',
    bigSql,
    async (el) => {
      const f: string[] = [];
      await wait(30);
      const main = tokenizeLines(splitLines(el['code'] as string), resolveLanguage('sql'));
      const got = el['getTokens']() as unknown[];
      if (JSON.stringify(got) !== JSON.stringify(main.lines)) f.push('tokens differ');
      const direct = await handleTokenizeMessage({ id: 1, text: el['code'] as string, language: 'sql' });
      if (JSON.stringify(direct.lines) !== JSON.stringify(main.lines)) f.push('worker side differs');
      // A blob URL is refused and the text is still highlighted.
      const bad = el.ownerDocument.createElement('war-code-view') as CodeViewEl;
      Object.assign(bad, { code: bigSql, language: 'sql', worker: 'on', workerUrl: 'blob:https://example.test/x' });
      const errors: unknown[] = [];
      bad.addEventListener('war-code-view-render-error', (e) => errors.push((e as CustomEvent).detail));
      el.ownerDocument.body.append(bad);
      await tick(bad);
      await wait(20);
      if (!errors.length) f.push('blob url accepted');
      if (!(bad['getTokens']() as unknown[][]).some((l) => l.length)) f.push('no fallback highlighting');
      bad.remove();
      return f;
    },
    {
      worker: 'on',
      workerUrl: '/code-view-worker.js',
      workerFactory: () => {
        const listeners = new Set<(e: { data: unknown }) => void>();
        return {
          postMessage(message: unknown) {
            void handleTokenizeMessage(message as Parameters<typeof handleTokenizeMessage>[0]).then((data) =>
              listeners.forEach((fn) => fn({ data })),
            );
          },
          addEventListener(type: string, fn: (e: { data: unknown }) => void) {
            if (type === 'message') listeners.add(fn);
          },
          removeEventListener(type: string, fn: (e: { data: unknown }) => void) {
            if (type === 'message') listeners.delete(fn);
          },
          terminate() {
            listeners.clear();
          },
        };
      },
    },
  ),
  view(
    'CODEV-A20-F07',
    'Memory budget',
    'Tokens of long documents are stored in typed arrays (12 bytes per token) and the bytes per 10,000 lines are measured against a recorded budget; the viewer releases its token storage when it is disconnected.  **Scenario:** A long-lived dashboard with many queries open does not grow memory over a working day.',
    'The packed store is lossless and under the recorded budget.',
    bigSql,
    async (el) => {
      const f: string[] = [];
      const lines = memorySampleLines();
      const lt = tokenizeLines(lines, resolveLanguage('sql'));
      const m = measureTokenMemory(lt.lines);
      if (m.per10kLines > tokenMemoryBudget.per10kLines)
        f.push(`${m.per10kLines} bytes per 10,000 lines exceeds the budget ${tokenMemoryBudget.per10kLines}`);
      if (m.tokens / lines.length < tokenMemoryBudget.tokensPerLine - 5) f.push('sample changed');
      const store = TokenStore.from(lt.lines);
      for (const i of [0, 1234, 9999])
        if (JSON.stringify(store.get(i)) !== JSON.stringify(lt.lines[i])) f.push(`line ${i} differs`);
      const parent = el.parentElement!;
      el.remove();
      if ((el['getTokens']() as unknown[]).length !== 0) f.push('not released');
      parent.append(el);
      await tick(el);
      if (!(el['getTokens']() as unknown[][]).some((l) => l.length)) f.push('not restored');
      return f;
    },
  ),
];
