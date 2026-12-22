// Fixture tests for the naming check (strings only, no real component code).
//   node --test scripts/component-checks/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkFeatureFile, checkSource, suggestName } from './naming.mjs';

const F = 'packages/components/src/functions/icon/render-status-icon.ts';
const doc = '/** Renders the status icon. */\n';

test('functions/**: good file passes', () => {
  assert.deepEqual(checkSource(`${doc}export function renderStatusIcon() { return 1; }\n`, F), []);
});
test('functions/**: bad verb, wrong file name and missing JSDoc are reported with a suggestion', () => {
  const out = checkSource('export function drawOk() { return 1; }\n', 'packages/components/src/functions/icon/draw-ok.ts');
  assert.equal(out.length, 2);
  assert.match(out[0], /function "drawOk" — must start with an approved verb/);
  assert.match(out[0], /suggest renderOk in render-ok\.ts/);
  assert.match(out[1], /needs a one-line JSDoc/);
});
test('functions/**: file name must equal the kebab-case function name, one exported function only', () => {
  assert.match(checkSource(`${doc}export function renderStatusIcon() {}\n`, 'packages/components/src/functions/icon/other.ts').join(), /must be named render-status-icon\.ts/);
  assert.match(checkSource(`${doc}export function getA() {}\n${doc}export function getB() {}\n`, 'packages/components/src/functions/misc/get-a.ts').join(), /2 exported functions/);
  assert.match(checkSource(`${doc}export function getA() {}\n`, 'packages/components/src/functions/nope/get-a.ts').join(), /area "nope"/);
});
test('lifecycle callbacks and public members are exempt; private members are checked', () => {
  const src = `class A {\n  connectedCallback() {}\n  willUpdate() {}\n  doThing() {}\n  #sizeIt() {}\n  private okay = true;\n  #isOpen = false;\n}\n`;
  const out = checkSource(src, 'packages/components/src/components/a/war-a.ts');
  assert.equal(out.length, 2);
  assert.match(out[0], /method "sizeIt"/);
  assert.match(out[1], /boolean "okay"/);
});
test('module constants with literals must be UPPER_SNAKE; config objects are exempt', () => {
  const src = "const maxItems = 3;\nconst MAX_ROWS = 4;\nconst config = { a: 1 };\nconst list = [1];\n";
  const out = checkSource(src, 'packages/components/src/components/a/war-a.ts');
  assert.equal(out.length, 1);
  assert.match(out[0], /"maxItems".*UPPER_SNAKE → MAX_ITEMS/);
});
test('booleans need is/has/can/should', () => {
  const out = checkSource("function getX() { const loading = true; let isOn: boolean; let ready: boolean = false; return 1; }\n", 'packages/components/src/components/a/war-a.ts');
  assert.deepEqual(out.map((m) => /boolean "(\w+)"/.exec(m)[1]), ['loading', 'ready']);
});
test('only changed lines are checked (diff scope)', () => {
  const src = 'function drawOld() {}\nfunction drawNew() {}\n';
  const out = checkSource(src, 'packages/components/src/components/a/war-a.ts', [[2, 2]]);
  assert.equal(out.length, 1);
  assert.match(out[0], /drawNew/);
  assert.deepEqual(checkSource(src, 'packages/components/src/components/a/war-a.ts', []), []);
});
test('exported function touched in diff needs JSDoc', () => {
  assert.match(checkSource('export function getA() {}\n', 'packages/components/src/components/a/x.ts', [[1, 1]]).join(), /JSDoc/);
  assert.deepEqual(checkSource(`${doc}export function getA() {}\n`, 'packages/components/src/components/a/x.ts', [[2, 2]]), []);
});
test('feature files must be named after a declared key or trigger prop', () => {
  const component = "static features = defineFeatures({ dashed: { props: ['dashed'], load: () => import('./features/dashed.js') }, tip: { props: ['tooltipText'], load: () => import('./features/tip.js') } });";
  assert.deepEqual(checkFeatureFile('packages/components/src/components/button/features/dashed.ts', [component]), []);
  assert.deepEqual(checkFeatureFile('packages/components/src/components/button/features/tooltip-text.ts', [component]), []);
  assert.match(checkFeatureFile('packages/components/src/components/button/features/stuff.ts', [component])[0], /must be named after the prop or attribute/);
  assert.deepEqual(checkFeatureFile('packages/components/src/components/button/war-button.ts', [component]), []);
});
test('suggestName maps synonyms to approved verbs', () => {
  assert.equal(suggestName('drawOk'), 'renderOk');
  assert.equal(suggestName('statusIcon'), 'getStatusIcon');
});
test('web-standard validity names and Mixin factories are accepted, similar names are not', () => {
  const file = 'packages/components/src/components/a/x.ts';
  const doc = '/** Does it. */\n';
  assert.deepEqual(checkSource(`${doc}export function checkValidity() {}\n${doc}export function reportValidity() {}\n${doc}export function FormAssociatedMixin() {}\n`, file), []);
  for (const name of ['checkValue', 'reportValue', 'checkValidityNow', 'MixinFactory'])
    assert.match(checkSource(`${doc}export function ${name}() {}\n`, file).join(), /approved verb/);
});
