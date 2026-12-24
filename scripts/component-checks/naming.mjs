// Naming standard (CONTRIBUTING.md, unbreakable rule 4). Diff-scoped: only functions, methods and
// variables ADDED or MODIFIED against the merge-base with origin/develop are checked, plus every
// function in new files under functions/** and new components/*/features/*.ts files.
// Base ref: env WARUI_BASE_REF (default origin/develop). With no usable base ref, only staged,
// unstaged and untracked files are checked, so the legacy codebase never fails.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import ts from 'typescript';
import { isSource, read, repoRoot, isCompatibilityPath } from './lib.mjs';

export const VERBS = ['render', 'get', 'set', 'handle', 'format', 'parse', 'load', 'create', 'update', 'apply', 'resolve', 'sync', 'emit', 'measure', 'toggle', 'open', 'close', 'focus', 'compute', 'is', 'has', 'can'];
export const AREAS = ['form', 'icon', 'keyboard', 'popup', 'intl', 'theme', 'layout', 'data', 'a11y', 'events', 'dom', 'misc'];
export const EXEMPT_NAMES = new Set(['connectedCallback', 'disconnectedCallback', 'attributeChangedCallback', 'formResetCallback', 'formDisabledCallback', 'formStateRestoreCallback', 'formAssociatedCallback', 'willUpdate', 'update', 'updated', 'firstUpdated', 'render', 'shouldUpdate', 'getUpdateComplete', 'scheduleUpdate', 'performUpdate', 'createRenderRoot', 'constructor', 'toString', 'toJSON', 'handleEvent',
  // Web-standard form validation names: public API names never change.
  'checkValidity', 'reportValidity']);
/** Class factories (`FormAssociatedMixin`) are public API and named after what they add. */
const isMixinName = (name) => /[a-z0-9]Mixin$/.test(name);
const BOOLEAN_PREFIXES = ['is', 'has', 'can', 'should'];
const SYNONYMS = { draw: 'render', show: 'render', display: 'render', paint: 'render', make: 'create', build: 'create', init: 'load', fetch: 'load', read: 'get', calc: 'compute', calculate: 'compute', change: 'update', run: 'handle', on: 'handle', check: 'is', hide: 'close' };

export const toKebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();
const words = (name) => name.replace(/^#/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[\s_]+/).filter(Boolean);
const pascal = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** True when the camelCase `name` starts with an approved verb word. */
export const hasApprovedVerb = (name) => VERBS.includes(words(name)[0]?.toLowerCase()) && words(name)[0] === words(name)[0].toLowerCase();

/** Suggests a verb + object name for `name`, e.g. drawOk -> renderOk. */
export function suggestName(name) {
  const [first, ...rest] = words(name);
  const verb = SYNONYMS[first?.toLowerCase()] ?? 'get';
  const object = SYNONYMS[first?.toLowerCase()] ? rest : [first, ...rest];
  const tail = object.filter(Boolean).map(pascal).join('') || 'Value';
  return `${verb}${tail}`;
}

const hasModifier = (n, kind) => ts.canHaveModifiers(n) && (ts.getModifiers(n) ?? []).some((m) => m.kind === kind);
const isExported = (n) => hasModifier(n, ts.SyntaxKind.ExportKeyword);
const isPrivateMember = (n) => (n.name && ts.isPrivateIdentifier(n.name)) || hasModifier(n, ts.SyntaxKind.PrivateKeyword);
const isFnInit = (i) => i && (ts.isArrowFunction(i) || ts.isFunctionExpression(i));
const isLiteralInit = (i) => i && (ts.isStringLiteral(i) || ts.isNoSubstitutionTemplateLiteral(i) || ts.isNumericLiteral(i) || i.kind === ts.SyntaxKind.TrueKeyword || i.kind === ts.SyntaxKind.FalseKeyword || (ts.isPrefixUnaryExpression(i) && ts.isNumericLiteral(i.operand)));
const isBooleanDecl = (n) => n.type?.kind === ts.SyntaxKind.BooleanKeyword || n.initializer?.kind === ts.SyntaxKind.TrueKeyword || n.initializer?.kind === ts.SyntaxKind.FalseKeyword;
const hasJsDoc = (n) => (n.jsDoc ?? []).some((d) => (typeof d.comment === 'string' ? d.comment : (d.comment ?? []).map((c) => c.text ?? '').join('')).trim().length > 0);

/**
 * Checks one TypeScript source. `changed` is null (check everything) or an array of [startLine, endLine]
 * (1-based) that were added or modified. `file` is a repo-relative path. Returns message strings.
 */
export function checkSource(text, file, changed = null) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const out = [];
  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const touched = (n) => {
    if (!changed) return true;
    const a = lineOf(n), b = sf.getLineAndCharacterOfPosition(n.getEnd()).line + 1;
    return changed.some(([s, e]) => s <= b && e >= a);
  };
  const inFunctions = /(^|\/)functions\/[^/]+\/[^/]+\.ts$/.test(file) && file.includes('packages/components/src/functions/');
  const add = (n, msg) => out.push(`${file}:${lineOf(n)}: ${msg}`);
  const fileBase = file.split('/').pop().replace(/\.ts$/, '');

  const verbMessage = (kind, name) => {
    const suggestion = suggestName(name);
    return `${kind} "${name}" — must start with an approved verb (${VERBS.slice(0, 6).join(', ')}, …) and the file must be named ${toKebab(name)}.ts → suggest ${suggestion} in ${toKebab(suggestion)}.ts`;
  };
  const checkFnName = (n, name, kind) => {
    if (!name || EXEMPT_NAMES.has(name.replace(/^#/, '')) || hasApprovedVerb(name.replace(/^#/, '')) || isMixinName(name)) return;
    add(n, verbMessage(kind, name.replace(/^#/, '')));
  };
  const exportedFns = [];
  const checkDoc = (docNode, nameNode, name) => {
    if (!hasJsDoc(docNode)) add(nameNode, `function "${name}" — needs a one-line JSDoc saying what it does (the function catalog is generated from it)`);
  };

  const visit = (n, topLevel) => {
    if (ts.isFunctionDeclaration(n) && n.name) {
      const name = n.name.text;
      if (isExported(n)) exportedFns.push({ n, name, doc: n });
      if (inFunctions || touched(n)) checkFnName(n, name, 'function');
      if ((inFunctions && isExported(n)) || (!inFunctions && isExported(n) && touched(n))) checkDoc(n, n.name, name);
    } else if (ts.isMethodDeclaration(n) && n.name && touched(n)) {
      if (isPrivateMember(n)) checkFnName(n, n.name.getText(sf), 'method');
    } else if (ts.isVariableStatement(n)) {
      const isConst = (n.declarationList.flags & ts.NodeFlags.Const) !== 0;
      for (const d of n.declarationList.declarations) {
        if (!ts.isIdentifier(d.name)) continue;
        const name = d.name.text;
        if (isFnInit(d.initializer)) {
          if (topLevel && isExported(n)) exportedFns.push({ n: d, name, doc: n });
          if (topLevel && (inFunctions || touched(d))) checkFnName(d, name, 'function');
          if (topLevel && isExported(n) && (inFunctions || touched(d))) checkDoc(n, d.name, name);
          continue;
        }
        if (!touched(d)) continue;
        if (topLevel && isConst && isLiteralInit(d.initializer)) {
          if (!/^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/.test(name)) add(d, `constant "${name}" — module-level constants with a literal value must be UPPER_SNAKE → ${words(name).join('_').toUpperCase()}`);
        } else if (isBooleanDecl(d) && !BOOLEAN_PREFIXES.some((p) => name.startsWith(p) && /^[A-Z]/.test(name.slice(p.length)))) {
          add(d, `boolean "${name}" — must start with is, has, can or should → is${pascal(name)}`);
        }
      }
    } else if (ts.isPropertyDeclaration(n) && n.name && isPrivateMember(n) && touched(n)) {
      const name = n.name.getText(sf).replace(/^#/, '');
      if (isFnInit(n.initializer)) checkFnName(n, name, 'method');
      else if (isBooleanDecl(n) && !BOOLEAN_PREFIXES.some((p) => name.startsWith(p) && /^[A-Z]/.test(name.slice(p.length)))) add(n, `boolean "${name}" — must start with is, has, can or should → is${pascal(name)}`);
    }
    ts.forEachChild(n, (c) => visit(c, topLevel && ts.isSourceFile(n)));
  };
  visit(sf, true);

  if (inFunctions) {
    const area = file.split('/functions/')[1].split('/')[0];
    if (!AREAS.includes(area)) out.push(`${file}:1: area "${area}" — must be one of ${AREAS.join(', ')}`);
    if (exportedFns.length !== 1) out.push(`${file}:1: ${exportedFns.length} exported functions — functions/** files hold exactly one exported function (one function per file)`);
    else if (toKebab(exportedFns[0].name) !== fileBase) out.push(`${file}:1: function "${exportedFns[0].name}" — the file must be named ${toKebab(exportedFns[0].name)}.ts (kebab-case of the function name)`);
  }
  return out;
}

/** Trigger names a component declares in defineFeatures({...}): feature keys and prop names, kebab-case. */
export function featureTriggers(texts) {
  const names = new Set();
  for (const text of texts) {
    if (!text.includes('defineFeatures')) continue;
    const sf = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true);
    const visit = (n) => {
      if (ts.isCallExpression(n) && n.expression.getText(sf) === 'defineFeatures' && n.arguments[0] && ts.isObjectLiteralExpression(n.arguments[0])) {
        for (const f of n.arguments[0].properties) {
          if (!ts.isPropertyAssignment(f)) continue;
          names.add(toKebab(f.name.getText(sf).replace(/['"]/g, '')));
          if (!ts.isObjectLiteralExpression(f.initializer)) continue;
          const props = f.initializer.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText(sf) === 'props');
          if (!props) continue;
          const v = props.initializer;
          if (ts.isArrayLiteralExpression(v)) v.elements.forEach((e) => ts.isStringLiteralLike(e) && names.add(toKebab(e.text)));
          else if (ts.isObjectLiteralExpression(v)) v.properties.forEach((p) => p.name && names.add(toKebab(p.name.getText(sf).replace(/['"]/g, ''))));
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return names;
}

/** Rule (e): a new components/<c>/features/<name>.ts must be named after a declared feature key or trigger prop. */
export function checkFeatureFile(file, componentTexts) {
  const m = /(?:^|\/)components\/([^/]+)\/features\/([^/]+)\.ts$/.exec(file);
  if (!m) return [];
  const allowed = featureTriggers(componentTexts);
  if (allowed.has(m[2])) return [];
  return [`${file}:1: feature file "${m[2]}.ts" — must be named after the prop or attribute that triggers it (declared in defineFeatures of components/${m[1]}: ${[...allowed].join(', ') || 'none found'}) → rename it or declare "${m[2]}" in defineFeatures`];
}

const git = (args) => spawnSync('git', args, { cwd: repoRoot, encoding: 'utf8' });

/** { changed: Map<file, [start,end][]|null (new file)> } for files under packages/components/src, or null when git has no base. */
export function diffScope(baseRef = process.env.WARUI_BASE_REF || 'origin/develop') {
  const changed = new Map();
  const mb = git(['merge-base', 'HEAD', baseRef]);
  const from = mb.status === 0 ? mb.stdout.trim() : 'HEAD';
  const diff = git(['diff', '-U0', '--no-color', '--diff-filter=AMR', from, '--', 'packages/components/src']);
  const added = new Set(git(['diff', '--name-only', '--diff-filter=A', from, '--', 'packages/components/src']).stdout.split('\n').filter(Boolean));
  let current = null;
  for (const line of diff.stdout.split('\n')) {
    const f = /^\+\+\+ b\/(.+)$/.exec(line);
    if (f) { current = f[1]; changed.set(current, added.has(current) ? null : []); continue; }
    const h = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (h && current && changed.get(current)) {
      const start = Number(h[1]), count = h[2] === undefined ? 1 : Number(h[2]);
      if (count > 0) changed.get(current).push([start, start + count - 1]);
    }
  }
  for (const f of git(['ls-files', '--others', '--exclude-standard', '--', 'packages/components/src']).stdout.split('\n').filter(Boolean)) changed.set(f, null);
  return { changed, newFiles: new Set([...changed].filter(([, v]) => v === null).map(([k]) => k)), usedBase: mb.status === 0 };
}

/** Runs the naming check on the git diff of the working tree; returns message strings. */
export function checkNaming(scope = diffScope()) {
  const out = [];
  for (const [file, lines] of scope.changed) {
    if (!isSource(file) || !existsSync(`${repoRoot}${file}`)) continue;
    out.push(...checkSource(read(`${repoRoot}${file}`), file, lines));
    if (lines === null) {
      const m = /^(.*\/components\/[^/]+)\/features\/[^/]+\.ts$/.exec(file);
      if (m && !isCompatibilityPath(read(`${repoRoot}${file}`))) {
        const dir = `${repoRoot}${m[1]}`;
        const texts = readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => read(`${dir}/${f}`));
        out.push(...checkFeatureFile(file, texts));
      }
    }
  }
  return out;
}
