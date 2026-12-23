// Finds every css`` literal of a module with the TypeScript parser and
// minifies its text. Works on the built .js files and on the .ts sources.
import ts from 'typescript';
import { minifyCssChunks } from './minify-css.mjs';

/** True when the module takes its `css` tag from Lit. */
function hasLitCss(file) {
  return file.statements.some(
    (node) =>
      ts.isImportDeclaration(node) &&
      /^(lit|@lit\/reactive-element)(\/|$)/.test(node.moduleSpecifier.text) &&
      node.importClause?.namedBindings?.elements?.some(
        (element) => element.name.text === 'css',
      ),
  );
}

/** Returns the raw text ranges of the pieces of one template literal. */
function getChunkRanges(template, file) {
  const parts = ts.isNoSubstitutionTemplateLiteral(template)
    ? [template]
    : [template.head, ...template.templateSpans.map((span) => span.literal)];
  return parts.map((part) => {
    // The last piece ends with a backtick, the others with `${`.
    return [
      part.getStart(file) + 1,
      part.end - (file.text[part.end - 1] === '`' ? 1 : 2),
    ];
  });
}

/** Parses a module and fails on a syntax error. */
function parseModule(code, path) {
  const file = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true);
  if (file.parseDiagnostics.length) {
    const [first] = file.parseDiagnostics;
    throw new Error(
      `${path}: ${ts.flattenDiagnosticMessageText(first.messageText, ' ')}`,
    );
  }
  return file;
}

/** Lists the chunk ranges of every css`` literal, nested ones included. */
export function findCssTemplates(code, path = 'module.js') {
  const file = parseModule(code, path);
  const found = [];
  if (!hasLitCss(file)) return found;
  const visit = (node) => {
    if (ts.isTaggedTemplateExpression(node) && node.tag.getText(file) === 'css')
      found.push(getChunkRanges(node.template, file));
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** Returns the module with its css`` literals minified. */
export function minifySourceStyles(code, path = 'module.js') {
  // tsc writes the tag as `css \``, with a space.
  if (!/\bcss\s*`/.test(code)) return code;
  const edits = [];
  for (const ranges of findCssTemplates(code, path)) {
    let chunks;
    try {
      chunks = minifyCssChunks(
        ranges.map(([from, to]) => code.slice(from, to)),
      );
    } catch (error) {
      throw new Error(`${path}: ${error.message}`);
    }
    ranges.forEach(([from, to], at) =>
      edits.push({ from, to, text: chunks[at] }),
    );
  }
  let out = code;
  for (const { from, to, text } of edits.sort((a, b) => b.from - a.from))
    out = out.slice(0, from) + text + out.slice(to);
  return out;
}
