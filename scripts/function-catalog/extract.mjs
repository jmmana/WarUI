// Step 1 of the function catalog: reads every production source file of packages/components/src and
// packages/core/src (no tests, test helpers, examples, stories, locale tables or generated files) with
// the TypeScript compiler API and returns one record per function, plus the import graph.
//
// A "function" is a function declaration, a class method, getter, setter or constructor, an arrow or
// function expression assigned to a name or a class field, or a method of an object literal. Closures
// inside a function body belong to that function (as in scripts/component-checks/duplicates.mjs).
// Getters and setters that only read or write a field are skipped: they carry no logic.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { tagsOf } from './vocab.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const esbuild = require('esbuild');

const EXCLUDE = [
  /\.(test|spec)\.[cm]?ts$/, /\/test-support\//, /\/locales\//, /\.generated\.ts$/, /\.d\.ts$/,
  /\.stories\.ts$/, /\/stories\//, /example/i, /fixture/i, /(^|\/|-)testing(-[a-z-]+)?\.ts$/, /\/__/,
];
const isInScope = (p) => /\.[cm]?ts$/.test(p) && !EXCLUDE.some((re) => re.test(p));

function listFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) listFiles(path, out);
    else if (isInScope(path)) out.push(path);
  }
  return out;
}

/** Owner of a file: its component directory, or `base`, `core` or `shared`. */
export function getOwner(rel) {
  let m = rel.match(/^components\/src\/components\/([^/]+)\//);
  if (m) return { dir: m[1], scope: 'component' };
  if (/^components\/src\/calendar\//.test(rel)) return { dir: 'calendar', scope: 'component' };
  if (/^components\/src\/base\//.test(rel)) return { dir: 'base', scope: 'base' };
  if (/^core\/src\//.test(rel)) return { dir: 'core', scope: 'core' };
  return { dir: 'shared', scope: 'shared' };
}

// ---------- tokens: same normalization as scripts/component-checks/duplicates.mjs ----------
const KEEP_IDS = new Set(['undefined', 'this', 'Array', 'Object', 'Math', 'Number', 'String', 'document', 'window']);
function getTokens(node, sf) {
  const out = [];
  const names = new Map();
  const visit = (n) => {
    const kids = n.getChildren(sf);
    if (!kids.length) {
      const text = n.getText(sf);
      if (n.kind === ts.SyntaxKind.Identifier) {
        const p = n.parent;
        const isMember = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) ||
          (ts.isMethodDeclaration(p) && p.name === n) || (ts.isPropertySignature(p) && p.name === n) || ts.isTypeReferenceNode(p) ||
          ts.isQualifiedName(p) || ts.isShorthandPropertyAssignment(p);
        if (isMember || KEEP_IDS.has(text)) out.push(text);
        else {
          if (!names.has(text)) names.set(text, `$${names.size}`);
          out.push(names.get(text));
        }
      } else out.push(text);
      return;
    }
    kids.forEach(visit);
  };
  visit(node);
  return out;
}
const hashOf = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);

// ---------- facts: the platform APIs, members and strings a function touches ----------
function getFacts(node, sf) {
  const props = new Set(); const globals = new Set(); const strings = new Set(); const calls = new Set();
  const locals = new Set(); const thisProps = new Set(); const emitted = new Set(); const listened = new Set();
  const firstString = (args) => (args && args[0] && ts.isStringLiteralLike(args[0]) ? args[0].text : null);
  const visit = (n) => {
    if (ts.isPropertyAccessExpression(n) && n.expression.kind === ts.SyntaxKind.ThisKeyword) thisProps.add(n.name.getText(sf));
    if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && /Event$/.test(n.expression.text)) {
      const s = firstString(n.arguments); if (s) emitted.add(s);
    }
    if (ts.isCallExpression(n)) {
      const c = n.expression;
      const name = ts.isIdentifier(c) ? c.text : ts.isPropertyAccessExpression(c) ? c.name.getText(sf) : '';
      if (/^#?(emit|fire|dispatch|notify|send)[A-Za-z]*$/.test(name) && name !== 'dispatchEvent') { const s = firstString(n.arguments); if (s) emitted.add(s); }
      if (/^(addEventListener|removeEventListener|on|listen)$/.test(name)) { const s = firstString(n.arguments); if (s) listened.add(s); }
      if (ts.isIdentifier(c)) calls.add(c.text);
      else if (ts.isPropertyAccessExpression(c)) calls.add((c.expression.kind === ts.SyntaxKind.ThisKeyword ? 'this.' : '.') + c.name.getText(sf));
    }
    if ((ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isFunctionDeclaration(n)) && n.name && ts.isIdentifier(n.name)) locals.add(n.name.text);
    if (ts.isPropertyAccessExpression(n)) props.add(n.name.getText(sf));
    if (ts.isElementAccessExpression(n) && ts.isStringLiteral(n.argumentExpression)) props.add(n.argumentExpression.text);
    if (ts.isStringLiteralLike(n)) strings.add(n.text);
    if (ts.isTemplateExpression(n)) { strings.add(n.head.text); n.templateSpans.forEach((s) => strings.add(s.literal.text)); }
    if (ts.isNewExpression(n) && ts.isIdentifier(n.expression)) calls.add('new ' + n.expression.text);
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const isMember = p && ((ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) ||
        (ts.isMethodDeclaration(p) && p.name === n) || ts.isTypeReferenceNode(p) || (ts.isParameter(p) && p.name === n) ||
        (ts.isVariableDeclaration(p) && p.name === n) || ts.isBindingElement(p) || ts.isImportSpecifier(p));
      if (!isMember) globals.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  for (const l of locals) globals.delete(l);
  for (const s of strings) for (const m of s.matchAll(/(?:^|\s)@([a-z][\w-]*)=/g)) listened.add(m[1]);
  return { props, globals, strings, calls, thisProps, emitted, listened };
}

// ---------- approximate minified size (esbuild --minify on the function alone) ----------
const ESBUILD_OPTIONS = { loader: 'ts', minify: true, tsconfigRaw: { compilerOptions: { experimentalDecorators: true, useDefineForClassFields: true } } };
const minifiedCache = new Map();
function getMinifiedLength(code) {
  if (minifiedCache.has(code)) return minifiedCache.get(code);
  let n;
  try { n = esbuild.transformSync(code, ESBUILD_OPTIONS).code.trim().length; } catch { n = -1; }
  minifiedCache.set(code, n);
  return n;
}
const WRAPPER = { class: getMinifiedLength('class _{}'), assign: getMinifiedLength('x=0'), object: getMinifiedLength('x={}') };
function getMinifiedBytes(kind, text) {
  let n;
  if (['method', 'getter', 'setter', 'constructor', 'field-fn'].includes(kind)) n = getMinifiedLength(`class _{${text}}`) - WRAPPER.class;
  else if (kind === 'object-method' || kind === 'object-fn') n = getMinifiedLength(`x={${text}}`) - WRAPPER.object;
  else if (kind === 'function') n = getMinifiedLength(text);
  else n = getMinifiedLength(`x=${text}`) - WRAPPER.assign + 1;
  return n < 0 ? Math.round(text.replace(/\s+/g, ' ').length * 0.55) : n;
}

// ---------- helpers ----------
const isFunctionLike = (n) => ts.isArrowFunction(n) || ts.isFunctionExpression(n);
function getTextWithoutDecorators(n, sf) {
  const decorators = (n.modifiers ? [...n.modifiers] : []).filter((m) => m.kind === ts.SyntaxKind.Decorator);
  const start = decorators.length ? decorators[decorators.length - 1].end : n.getStart(sf);
  return sf.text.slice(start, n.end).trim().replace(/^export\s+(default\s+)?/, '').replace(/^(declare\s+)/, '');
}
/** First sentence of the JSDoc (or of the line comments right above), at most 200 characters. */
function getDocSummary(node, sf) {
  let host = node;
  if (ts.isVariableDeclaration(host) && host.parent && host.parent.parent && ts.isVariableStatement(host.parent.parent)) host = host.parent.parent;
  const docs = ts.getJSDocCommentsAndTags(host).filter(ts.isJSDoc);
  let text = '';
  if (docs.length) {
    const c = docs[docs.length - 1].comment;
    text = typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x.text ?? '').join('') : '';
  }
  if (!text) {
    const ranges = ts.getLeadingCommentRanges(sf.text, host.pos) ?? [];
    text = ranges.filter((r) => r.kind === ts.SyntaxKind.SingleLineCommentTrivia).map((r) => sf.text.slice(r.pos + 2, r.end).trim()).join(' ');
  }
  text = text.replace(/\s+/g, ' ').trim();
  if (/^[-=*#~ ]{3,}|[-=]{4,}/.test(text) || /^eslint-|^@ts-|^prettier-ignore/.test(text)) return ''; // banners and directives
  const m = text.match(/^(.{0,200}?[.!?])(\s|$)/);
  return (m ? m[1] : text.slice(0, 200)).trim();
}
const getParams = (fn, sf) => (fn.parameters ?? []).map((p) => p.name.getText(sf).replace(/\s+/g, '')).join(';');
const getNameText = (n, sf) => (n ? n.getText(sf) : '');

/** True for a getter or setter that only reads or writes a field (maybe with requestUpdate). */
function isTrivialAccessor(n, sf) {
  if (!(ts.isGetAccessor(n) || ts.isSetAccessor(n)) || !n.body) return false;
  const statements = n.body.statements;
  if (ts.isGetAccessor(n)) {
    if (statements.length !== 1 || !ts.isReturnStatement(statements[0]) || !statements[0].expression) return false;
    let e = statements[0].expression;
    while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e)) e = e.expression;
    if (ts.isPropertyAccessExpression(e) || ts.isIdentifier(e) || ts.isLiteralExpression(e) || e.kind === ts.SyntaxKind.TrueKeyword || e.kind === ts.SyntaxKind.FalseKeyword) return true;
    return ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken && ts.isPropertyAccessExpression(e.left) &&
      (ts.isLiteralExpression(e.right) || ts.isPropertyAccessExpression(e.right) || ts.isIdentifier(e.right));
  }
  return statements.every((s) => ts.isExpressionStatement(s) && (
    (ts.isBinaryExpression(s.expression) && s.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(s.expression.left) &&
      (ts.isIdentifier(s.expression.right) || ts.isLiteralExpression(s.expression.right))) ||
    (ts.isCallExpression(s.expression) && /^this\.requestUpdate\(/.test(s.expression.getText(sf)))));
}
const decoratorNames = (m) => (m.modifiers ?? []).filter((x) => x.kind === ts.SyntaxKind.Decorator)
  .map((d) => (ts.isCallExpression(d.expression) ? d.expression.expression.getText() : d.expression.getText()));
const BORING_CALLS = /^\.(push|map|filter|forEach|get|set|has|add|delete|join|slice|some|every|find|includes|indexOf|trim|toString|then|call|apply|bind|reduce|sort|concat|keys|values|entries|replace|split|test|match|startsWith|endsWith|toLowerCase|toUpperCase|max|min|round|floor|ceil|abs|from|isArray|assign|freeze|parse|stringify|resolve|catch|finally|padStart|flatMap|at|fill|splice|unshift|shift|pop|clear|charAt|charCodeAt|localeCompare)$/;

/**
 * Extracts the catalog records of one repository checkout.
 * @returns {{ functions: object[], files: Record<string, object>, entries: Record<string, string>, texts: Map<string, string>, skippedAccessors: number }}
 */
export function extractFunctions(root) {
  const packagesDir = join(root, 'packages');
  const scopes = [join(packagesDir, 'components/src'), join(packagesDir, 'core/src')];
  const absFiles = scopes.flatMap((d) => listFiles(d)).sort();
  const toRel = (p) => relative(packagesDir, p).split('\\').join('/');
  const functions = [];
  const files = {};
  const texts = new Map();
  let skippedAccessors = 0;

  for (const abs of absFiles) {
    const rel = toRel(abs);
    const text = readFileSync(abs, 'utf8');
    texts.set(rel, text);
    const sf = ts.createSourceFile(abs, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const owner = getOwner(rel);
    const imports = { static: [], dynamic: [] };
    const reactiveProps = new Set();
    const seen = new Map();

    const addRecord = (node, fnNode, name, kind) => {
      if (!fnNode.body) return null;
      if (isTrivialAccessor(fnNode, sf)) { skippedAccessors++; return null; }
      let id = `${rel}#${name}`;
      const k = seen.get(id) ?? 0; seen.set(id, k + 1); if (k) id += `#${k + 1}`;
      const bodyTokens = getTokens(fnNode.body, sf);
      const facts = getFacts(fnNode, sf);
      const start = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const end = sf.getLineAndCharacterOfPosition(node.end).line + 1;
      const rec = {
        id, file: rel, dir: owner.dir, scope: owner.scope, name, kind,
        params: getParams(fnNode, sf), line: start, lines: end - start + 1,
        tokens: getTokens(fnNode, sf).length, body_tokens: bodyTokens.length,
        bytes: getMinifiedBytes(kind, getTextWithoutDecorators(node, sf)),
        hash: hashOf(bodyTokens.join(' ')),
        doc: getDocSummary(node, sf),
        ...tagsOf(facts, name),
        calls: [...facts.calls].filter((c) => !BORING_CALLS.test(c)).slice(0, 40),
        ntoks: bodyTokens, // used for similarity; never written out
      };
      functions.push(rec);
      return rec;
    };

    const collectClassMembers = (cls, context) => {
      const className = cls.name ? cls.name.text : context ? `${context}>class` : 'class';
      for (const m of cls.members) {
        const memberName = m.name ? getNameText(m.name, sf) : '';
        const isStatic = !!(m.modifiers && m.modifiers.some((x) => x.kind === ts.SyntaxKind.StaticKeyword));
        const name = `${className}.${isStatic ? 'static ' : ''}${memberName || 'constructor'}`;
        if ((ts.isPropertyDeclaration(m) || ts.isGetAccessor(m) || ts.isSetAccessor(m)) && decoratorNames(m).some((d) => /^(property|state)$/.test(d))) reactiveProps.add(memberName);
        if (ts.isPropertyDeclaration(m) && isStatic && memberName === 'properties' && m.initializer && ts.isObjectLiteralExpression(m.initializer)) {
          for (const p of m.initializer.properties) if (p.name) reactiveProps.add(getNameText(p.name, sf));
        }
        if (ts.isMethodDeclaration(m)) addRecord(m, m, name, 'method');
        else if (ts.isGetAccessor(m)) addRecord(m, m, name, 'getter');
        else if (ts.isSetAccessor(m)) addRecord(m, m, name, 'setter');
        else if (ts.isConstructorDeclaration(m)) addRecord(m, m, `${className}.constructor`, 'constructor');
        else if (ts.isPropertyDeclaration(m) && m.initializer && isFunctionLike(m.initializer)) addRecord(m, m.initializer, name, 'field-fn');
        else if (ts.isPropertyDeclaration(m) && m.initializer) collect(m.initializer, name);
      }
    };

    // Walks code outside function bodies and records every function it holds.
    function collect(n, path) {
      if (!n) return;
      if (ts.isFunctionDeclaration(n)) {
        const name = n.name ? n.name.text : `${path || 'default'}`;
        const r = addRecord(n, n, name, 'function');
        if (r) collectNested(n.body, name, r);
        return;
      }
      if (isFunctionLike(n)) {
        const p = n.parent;
        const host = ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p) ? p : n;
        const r = addRecord(host, n, path || 'anonymous', ts.isPropertyAssignment(p) ? 'object-fn' : 'arrow');
        if (r) collectNested(n.body, path, r);
        return;
      }
      if (ts.isMethodDeclaration(n) && ts.isObjectLiteralExpression(n.parent)) {
        const r = addRecord(n, n, path, 'object-method'); if (r) collectNested(n.body, path, r); return;
      }
      if ((ts.isGetAccessor(n) || ts.isSetAccessor(n)) && ts.isObjectLiteralExpression(n.parent)) {
        const r = addRecord(n, n, path, ts.isGetAccessor(n) ? 'getter' : 'setter'); if (r) collectNested(n.body, path, r); return;
      }
      if (ts.isClassDeclaration(n) || ts.isClassExpression(n)) { collectClassMembers(n, path); return; }
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) {
        if (n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
          const typeOnly = ts.isImportDeclaration(n) ? n.importClause?.isTypeOnly : n.isTypeOnly;
          if (!typeOnly) imports.static.push(n.moduleSpecifier.text);
        }
        return;
      }
      if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
      ts.forEachChild(n, (c) => {
        let p = path;
        if (ts.isVariableDeclaration(c)) p = getNameText(c.name, sf);
        else if ((ts.isPropertyAssignment(c) || ts.isMethodDeclaration(c) || ts.isGetAccessor(c) || ts.isSetAccessor(c) || ts.isShorthandPropertyAssignment(c)) && c.name) {
          p = path ? `${path}.${getNameText(c.name, sf)}` : getNameText(c.name, sf);
        }
        collect(c, p);
      });
    }
    // Inside a function body only classes (mixins) are recorded; their size is taken off the outer function.
    function collectNested(body, path, parent) {
      if (!body) return;
      const visit = (n) => {
        if (ts.isClassDeclaration(n) || ts.isClassExpression(n)) {
          const before = functions.length;
          collectClassMembers(n, path);
          const kids = functions.slice(before);
          for (const k of kids) { k.parent = parent.id; parent.bytes = Math.max(0, parent.bytes - k.bytes); }
          if (kids.length) parent.container = 1;
          return;
        }
        ts.forEachChild(n, visit);
      };
      ts.forEachChild(body, visit);
    }

    sf.statements.forEach((s) => collect(s, ''));
    const scanDynamicImports = (n) => {
      if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) imports.dynamic.push(n.arguments[0].text);
      ts.forEachChild(n, scanDynamicImports);
    };
    scanDynamicImports(sf);
    files[rel] = { owner: owner.dir, scope: owner.scope, imports: { static: [...new Set(imports.static)], dynamic: [...new Set(imports.dynamic)] }, bytes: text.length, props: [...reactiveProps].sort() };
  }

  // ---------- import graph: which component entries load each file, eagerly or on demand ----------
  const known = new Set(Object.keys(files));
  const resolveSpecifier = (fromRel, spec) => {
    let base;
    if (spec.startsWith('.')) base = join(dirname(fromRel), spec).split('\\').join('/');
    else if (spec === '@warlockcode/warui-core') base = 'core/src/index';
    else if (spec.startsWith('@warlockcode/warui-core/')) base = 'core/src/' + spec.slice('@warlockcode/warui-core/'.length);
    else if (spec === '@warlockcode/warui') base = 'components/src/index';
    else if (spec.startsWith('@warlockcode/warui/')) base = 'components/src/' + spec.slice('@warlockcode/warui/'.length);
    else return null;
    base = base.replace(/\.(js|ts|mjs)$/, '');
    for (const c of [base + '.ts', base + '/index.ts']) if (known.has(c)) return c;
    return null;
  };
  for (const [rel, info] of Object.entries(files)) {
    info.static = info.imports.static.map((s) => resolveSpecifier(rel, s)).filter(Boolean);
    info.dynamic = info.imports.dynamic.map((s) => resolveSpecifier(rel, s)).filter(Boolean);
    delete info.imports;
  }
  const entries = {};
  for (const rel of Object.keys(files)) {
    const m = rel.match(/^components\/src\/components\/([^/]+)\/war-\1\.ts$/);
    if (m) entries[m[1]] = rel;
  }
  if (known.has('components/src/calendar/war-calendar.ts')) entries.calendar = 'components/src/calendar/war-calendar.ts';
  const reach = (start, withDynamic) => {
    const seenFiles = new Set(); const stack = [start];
    while (stack.length) {
      const f = stack.pop(); if (seenFiles.has(f) || !files[f]) continue; seenFiles.add(f);
      files[f].static.forEach((x) => stack.push(x));
      if (withDynamic) files[f].dynamic.forEach((x) => stack.push(x));
    }
    return seenFiles;
  };
  for (const info of Object.values(files)) { info.eager_users = []; info.all_users = []; }
  for (const [component, entry] of Object.entries(entries).sort()) {
    for (const f of reach(entry, false)) files[f].eager_users.push(component);
    for (const f of reach(entry, true)) files[f].all_users.push(component);
  }
  for (const fn of functions) {
    const info = files[fn.file];
    fn.used_by = info.all_users.length;
    fn.load = info.eager_users.length ? 'eager' : info.all_users.length ? 'lazy' : 'opt-in';
  }
  return { functions, files, entries, texts, skippedAccessors };
}
