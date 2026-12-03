import {
  createFormulaEngine,
  formulaAstChildren,
  type FormulaAst,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const engine = createFormulaEngine({ formulas: { maxAstDepth: 32 } });
const result = engine.parse('=SUM(A1:A3)*2+IF(B1>0,1,-1)');
if (result.ok) console.log(result.ast);
else console.log(result.error.code, result.error.offset);`;

function describe(a: FormulaAst): string {
  switch (a.type) {
    case 'number':
      return `Number ${a.value}`;
    case 'string':
      return `String "${a.value}"`;
    case 'boolean':
      return `Boolean ${a.value}`;
    case 'ref':
      return `Reference ${a.ref}`;
    case 'range':
      return `Range ${a.from}:${a.to}`;
    case 'name':
      return `Name ${a.name}`;
    case 'unary':
      return `Unary ${a.op}`;
    case 'percent':
      return 'Percent';
    case 'binary':
      return `Binary ${a.op}`;
    case 'call':
      return `Call ${a.name}`;
  }
}

export default {
  featureId: 'GRID-A13-F02',
  title: 'Safe expression parser',
  description:
    'Type a formula and inspect its tokens and syntax tree. Nothing is evaluated as JavaScript.',
  expectedBehavior:
    'Each edit updates the AST. Property access gives #NAME?, and formulas deeper than the maximum depth are rejected as too complex.',
  controls: [
    {
      name: 'tokens',
      label: 'Show token stream',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'maxAstDepth',
      label: 'Maximum AST depth',
      type: 'number',
      min: 1,
      max: 200,
      default: 32,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'formulaEngine.parse',
      description: 'Parses formula text into a FormulaAst or a syntax error.',
    },
    {
      kind: 'Method',
      name: 'formulaEngine.validate',
      description: 'Parses and checks function and name references.',
    },
    {
      kind: 'Type',
      name: 'FormulaAst',
      description: 'Plain-data syntax tree.',
    },
    {
      kind: 'Option',
      name: 'formulas.maxFormulaLength',
      type: 'number',
      description: 'Longest accepted formula text.',
    },
    {
      kind: 'Option',
      name: 'formulas.maxAstDepth',
      type: 'number',
      description: 'Deepest accepted syntax tree.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const depth = Math.min(
      200,
      Math.max(1, Math.floor(Number(values.maxAstDepth)) || 32),
    );
    const engine = createFormulaEngine({ formulas: { maxAstDepth: depth } });
    const label = doc.createElement('label');
    label.textContent = 'Formula ';
    const input = doc.createElement('input');
    input.type = 'text';
    input.value = '=SUM(A1:A3)*2+IF(B1>0,1,-1)';
    label.append(input);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-label', 'Parse result');
    const tokenList = doc.createElement('ol');
    tokenList.setAttribute('aria-label', 'Token stream');
    tokenList.hidden = values.tokens !== true;
    const tree = doc.createElement('ul');
    tree.setAttribute('role', 'tree');
    tree.setAttribute('aria-label', 'Formula AST');

    const build = (node: FormulaAst): HTMLLIElement => {
      const item = doc.createElement('li');
      item.setAttribute('role', 'treeitem');
      item.tabIndex = -1;
      item.append(doc.createTextNode(describe(node)));
      const children = formulaAstChildren(node);
      if (children.length) {
        item.setAttribute('aria-expanded', 'true');
        const group = doc.createElement('ul');
        group.setAttribute('role', 'group');
        for (const child of children) group.append(build(child));
        item.append(group);
      }
      return item;
    };

    const update = () => {
      const text = input.value;
      const result = engine.validate(text);
      const parsed = engine.parse(text);
      tokenList.replaceChildren(
        ...engine.tokenize(text).tokens.map((t) => {
          const li = doc.createElement('li');
          li.textContent = `${t.type} ${t.text}`;
          return li;
        }),
      );
      tree.replaceChildren();
      if (parsed.ok) tree.append(build(parsed.ast));
      const first = tree.querySelector<HTMLElement>('[role=treeitem]');
      if (first) first.tabIndex = 0;
      status.textContent = result.valid
        ? 'Valid formula'
        : `${result.error?.code ?? '#ERROR!'} ${result.error?.message ?? ''} at offset ${result.error?.offset ?? 0}`;
    };
    tree.addEventListener('keydown', (event) => {
      const current = event.target as HTMLElement;
      const items = [
        ...tree.querySelectorAll<HTMLElement>('[role=treeitem]'),
      ].filter((i) => !i.parentElement?.closest('[hidden]'));
      const at = items.indexOf(current);
      if (at < 0) return;
      const move = (to: HTMLElement | undefined) => {
        if (!to) return;
        event.preventDefault();
        for (const i of items) i.tabIndex = -1;
        to.tabIndex = 0;
        to.focus();
      };
      const group = current.querySelector(':scope > [role=group]');
      if (event.key === 'ArrowDown') move(items[at + 1]);
      else if (event.key === 'ArrowUp') move(items[at - 1]);
      else if (event.key === 'ArrowLeft' && group) {
        event.stopPropagation();
        current.setAttribute('aria-expanded', 'false');
        group.setAttribute('hidden', '');
      } else if (event.key === 'ArrowRight' && group) {
        event.stopPropagation();
        current.setAttribute('aria-expanded', 'true');
        group.removeAttribute('hidden');
      }
    });
    input.addEventListener('input', update);
    update();
    target.append(label, status, tokenList, tree);
  },
} satisfies Example;
