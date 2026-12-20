// Extracts the public API of a WarUI component with the TypeScript compiler API (best effort).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';
import {
  getMemberName,
  listClassMembers,
  parseSource,
} from '../weight-map/ts-members.mjs';

const root = new URL(
  '../../packages/components/src/components/',
  import.meta.url,
);
const LIFECYCLE = new Set([
  'constructor',
  'render',
  'connectedCallback',
  'disconnectedCallback',
  'firstUpdated',
  'updated',
  'willUpdate',
  'shouldUpdate',
  'update',
  'performUpdate',
  'createRenderRoot',
  'attributeChangedCallback',
  'adoptedCallback',
  'getUpdateComplete',
  'scheduleUpdate',
  'requestUpdate',
  'emit',
]);

/** Reads the keys of an object literal (string or identifier keys) with their `attribute` option. */
export function readObjectKeys(node, sourceFile) {
  const keys = [];
  for (const property of node.properties ?? []) {
    const name = getMemberName(property);
    if (!name) continue;
    let attribute;
    if (
      ts.isPropertyAssignment(property) &&
      ts.isObjectLiteralExpression(property.initializer)
    ) {
      for (const option of property.initializer.properties) {
        if (
          getMemberName(option) === 'attribute' &&
          ts.isPropertyAssignment(option) &&
          ts.isStringLiteralLike(option.initializer)
        )
          attribute = option.initializer.text;
      }
    }
    keys.push({ name, attribute });
  }
  return keys;
}

/** Reads the string items of an array literal. */
export function readStringArray(node) {
  return ts.isArrayLiteralExpression(node)
    ? node.elements.filter(ts.isStringLiteralLike).map((e) => e.text)
    : [];
}

/** Reads props and events declared in a defineFeatures({...}) call. */
export function readFeatures(sourceFile) {
  const result = { props: [], events: [] };
  const visit = (node) => {
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(sourceFile) === 'defineFeatures'
    ) {
      const table = node.arguments[0];
      if (table && ts.isObjectLiteralExpression(table))
        for (const feature of table.properties) {
          if (
            !ts.isPropertyAssignment(feature) ||
            !ts.isObjectLiteralExpression(feature.initializer)
          )
            continue;
          for (const field of feature.initializer.properties) {
            if (!ts.isPropertyAssignment(field)) continue;
            const fieldName = getMemberName(field);
            if (fieldName === 'props')
              result.props.push(
                ...(ts.isObjectLiteralExpression(field.initializer)
                  ? readObjectKeys(field.initializer, sourceFile).map(
                      (k) => k.name,
                    )
                  : readStringArray(field.initializer)),
              );
            if (fieldName === 'events')
              result.events.push(...readStringArray(field.initializer));
          }
        }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return result;
}

/** Collects event names from emit('x'), CustomEvent, @fires and quoted war-* names that are not tags. */
export function readEvents(text) {
  const names = new Set();
  for (const match of text.matchAll(/\bemit\(\s*['"`]([\w:-]+)['"`]/g))
    names.add(match[1]);
  for (const match of text.matchAll(/new CustomEvent\(\s*['"`]([\w:-]+)['"`]/g))
    names.add(match[1]);
  for (const match of text.matchAll(/@fires\s+(?:\{.*\}\s+)?([\w:-]+)/g))
    names.add(match[1]);
  const tags = new Set(readdirSync(root).map((dir) => `war-${dir}`));
  for (const match of text.matchAll(/['"`](war-[a-z][a-z0-9-]*)['"`]/g))
    if (!tags.has(match[1])) names.add(match[1]);
  return names;
}

/** Collects slot and part names from JSDoc and template text. */
export function readSlotsAndParts(text) {
  const slots = new Set(['default']);
  const parts = new Set();
  for (const match of text.matchAll(/@slot\s+([\w-]+)\s+-/g))
    slots.add(match[1]);
  for (const match of text.matchAll(/<slot\s+name="([\w-]+)"/g))
    slots.add(match[1]);
  for (const match of text.matchAll(/@csspart\s+([\w-]+)/g))
    parts.add(match[1]);
  for (const match of text.matchAll(/\bpart="([\w -]+)"/g))
    for (const part of match[1].split(' ')) parts.add(part);
  return { slots, parts };
}

/** Tells whether a node's JSDoc marks it @internal or @private. */
export function isMarkedInternal(node) {
  return ts
    .getJSDocTags(node)
    .some((tag) => ['internal', 'private'].includes(tag.tagName.text));
}

/** Returns the public properties (with attributes) and methods of the component class. */
export function readClassApi(sourceFile) {
  const properties = new Map();
  const methods = new Set();
  const hidden = new Set();
  for (const member of listClassMembers(sourceFile))
    if (member.isHidden || isMarkedInternal(member.node))
      hidden.add(member.name);
  for (const member of listClassMembers(sourceFile)) {
    if (
      hidden.has(member.name) ||
      LIFECYCLE.has(member.name) ||
      member.name.startsWith('_')
    )
      continue;
    if (member.isStatic) {
      if (
        member.name === 'properties' &&
        member.node.initializer &&
        ts.isObjectLiteralExpression(member.node.initializer)
      ) {
        for (const property of member.node.initializer.properties)
          if (isMarkedInternal(property)) hidden.add(getMemberName(property));
        for (const key of readObjectKeys(member.node.initializer, sourceFile))
          if (!hidden.has(key.name)) properties.set(key.name, key.attribute);
      }
      continue;
    }
    if (member.kind === 'MethodDeclaration') methods.add(member.name);
    else properties.set(member.name, properties.get(member.name));
  }
  return { properties, methods };
}

/** Returns the files of the in-repo base classes of the first class, nearest first. */
export function listBaseClassFiles(sourceFile, filePath) {
  const files = [];
  let current = { sourceFile, filePath };
  for (let depth = 0; depth < 12; depth += 1) {
    const base = readBaseClassName(current.sourceFile);
    if (!base) break;
    let target;
    for (const statement of current.sourceFile.statements)
      if (
        ts.isImportDeclaration(statement) &&
        statement.importClause?.namedBindings &&
        ts.isNamedImports(statement.importClause.namedBindings) &&
        statement.importClause.namedBindings.elements.some(
          (element) => element.name.text === base,
        )
      )
        target = statement.moduleSpecifier.text;
    if (!target?.startsWith('.')) break;
    const basePath = resolve(
      dirname(current.filePath),
      target.replace(/\.js$/, '.ts'),
    );
    if (!existsSync(basePath)) break;
    current = {
      sourceFile: parseSource(readFileSync(basePath, 'utf8'), basePath),
      filePath: basePath,
    };
    files.push(current);
  }
  return files;
}

/** Reads the name of the class that the first exported class extends. */
export function readBaseClassName(sourceFile) {
  const declaration = sourceFile.statements.find(ts.isClassDeclaration);
  const clause = declaration?.heritageClauses?.find(
    (item) => item.token === ts.SyntaxKind.ExtendsKeyword,
  );
  const expression = clause?.types[0]?.expression;
  return expression && ts.isIdentifier(expression) ? expression.text : undefined;
}

/** Extracts the whole public API of a WarUI component. */
export function extractWarApi(component) {
  const file = new URL(`${component}/war-${component}.ts`, root);
  const text = readFileSync(file, 'utf8');
  const sourceFile = parseSource(text, file.pathname);
  const { properties, methods } = readClassApi(sourceFile);
  for (const base of listBaseClassFiles(sourceFile, file.pathname)) {
    const inherited = readClassApi(base.sourceFile);
    for (const [name, attribute] of inherited.properties)
      if (!properties.has(name)) properties.set(name, attribute);
    for (const name of inherited.methods) methods.add(name);
  }
  const features = readFeatures(sourceFile);
  for (const name of features.props)
    if (!name.startsWith('_') && !properties.has(name))
      properties.set(name, undefined);
  const events = readEvents(text);
  for (const name of features.events) events.add(name);
  const { slots, parts } = readSlotsAndParts(text);
  return {
    properties: [...properties.entries()].map(([name, attribute]) => ({
      name,
      attribute,
    })),
    methods: [...methods],
    events: [...events],
    slots: [...slots],
    parts: [...parts],
  };
}
