// Rule 7 (small files): measures source files and functions. Exemptions live in EXEMPT, limits in LIMITS.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';

export const LIMITS = { file: 300, function: 50 };
export const EXEMPT = {
  /** Folder names never scanned. */
  folders: ['node_modules', 'dist', '.git'],
  /** File name suffixes that are generated. */
  suffixes: ['.generated.ts', '.d.ts'],
  /** A file whose first lines match this is generated. */
  headerPattern: /@generated|auto-?generated|generated (by|file|from)|do not edit/i,
};
const SOURCE_EXTENSION = /\.(ts|mjs|js)$/;

/** Lists the folders scanned under a repository root. */
export function listScopeFolders(root) {
  const folders = ['tools', 'scripts'];
  const packagesDir = join(root, 'packages');
  try {
    for (const name of readdirSync(packagesDir)) folders.push(`packages/${name}/src`);
  } catch { /* no packages folder */ }
  return folders;
}

/** Collects source files (relative paths) under a folder, skipping exempt folders. */
function collectFiles(root, folder, found) {
  let entries;
  try { entries = readdirSync(join(root, folder)); } catch { return; }
  for (const name of entries) {
    if (EXEMPT.folders.includes(name)) continue;
    const relativePath = `${folder}/${name}`;
    const info = statSync(join(root, relativePath));
    if (info.isDirectory()) collectFiles(root, relativePath, found);
    else if (SOURCE_EXTENSION.test(name) && !EXEMPT.suffixes.some((s) => name.endsWith(s))) found.push(relativePath);
  }
}

/** Lists every source file in scope, sorted. */
export function listSourceFiles(root) {
  const found = [];
  for (const folder of listScopeFolders(root)) collectFiles(root, folder, found);
  return found.sort();
}

/** Says whether the first lines of a file declare it generated. */
export function isGenerated(text) {
  return EXEMPT.headerPattern.test(text.split('\n', 5).join('\n'));
}

/** Counts the lines of a text, ignoring the final newline. */
export function countLines(text) {
  return text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
}

/** Resolves the readable name of a declaration, or an empty string when anonymous. */
function resolveName(node) {
  const own = node.name && ts.isIdentifier(node.name) ? node.name.text : node.name?.getText?.() ?? '';
  if (ts.isConstructorDeclaration(node)) return 'constructor';
  if (own && (ts.isMethodDeclaration(node) || ts.isGetAccessor(node) || ts.isSetAccessor(node) || ts.isFunctionDeclaration(node))) return own;
  const parent = node.parent;
  if ((ts.isVariableDeclaration(parent) || ts.isPropertyDeclaration(parent) || ts.isPropertyAssignment(parent)) && parent.name) return parent.name.getText();
  return own;
}

/** Says whether a node is a function-like declaration worth measuring. */
function isMeasured(node) {
  if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isConstructorDeclaration(node) || ts.isGetAccessor(node) || ts.isSetAccessor(node)) return Boolean(node.body);
  return (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) && resolveName(node) !== '';
}

/** Finds the class name that encloses a node, or an empty string. */
function resolveClassName(node) {
  for (let up = node.parent; up; up = up.parent) {
    if (ts.isClassDeclaration(up) || ts.isClassExpression(up)) return up.name?.text ?? '';
  }
  return '';
}

/** Hashes a function body: no declaration line, comments or whitespace; `host` equals `this`. */
export function hashBody(nodeText) {
  const body = nodeText.split('\n').slice(1).join('\n')
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    .replace(/\s+/g, '')
    .replace(/\bhost\b/g, 'this');
  return createHash('sha1').update(body).digest('hex').slice(0, 12);
}

/** Scans the named functions of a file: `{ key: { lines, hash } }`, keyed `file :: Class.member` or `file :: name`. */
export function scanFunctions(file, text) {
  const kind = file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const sizes = {};
  const visit = (node) => {
    if (isMeasured(node)) {
      const className = resolveClassName(node);
      const base = `${file} :: ${className ? `${className}.` : ''}${resolveName(node)}`;
      let key = base;
      for (let count = 2; key in sizes; count++) key = `${base}#${count}`;
      const start = source.getLineAndCharacterOfPosition(node.getStart(source)).line;
      const end = source.getLineAndCharacterOfPosition(node.getEnd()).line;
      sizes[key] = { lines: end - start + 1, hash: hashBody(node.getText(source)) };
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return sizes;
}

/** Measures every named function of a file: `{ key: lines }`. */
export function measureFunctions(file, text) {
  return Object.fromEntries(Object.entries(scanFunctions(file, text)).map(([key, entry]) => [key, entry.lines]));
}

/** Measures every in-scope file: line counts and function sizes, generated files excluded. */
export function measureTree(root) {
  const files = {};
  const functions = {};
  const hashes = {};
  for (const file of listSourceFiles(root)) {
    const text = readFileSync(join(root, file), 'utf8');
    if (isGenerated(text)) continue;
    files[file] = countLines(text);
    for (const [key, entry] of Object.entries(scanFunctions(file, text))) {
      functions[key] = entry.lines;
      hashes[key] = entry.hash;
    }
  }
  return { files, functions, hashes };
}

/** Keeps only the entries over a limit. */
export function pickOver(sizes, limit) {
  return Object.fromEntries(Object.entries(sizes).filter(([, size]) => size > limit));
}

export { relative };
