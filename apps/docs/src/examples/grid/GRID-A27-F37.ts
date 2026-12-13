import { mountGridDemo } from './_demo/index.js';
import { isScriptUrlAllowed, runAiScript } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, isScriptUrlAllowed, runAiScript } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const policy = { enabled: true, allowedOrigins: ['https://api.example.com'], timeout: 1000 };\n    const pairs: [string, string][] = [\n      ['Allowed origin', String(isScriptUrlAllowed('https://api.example.com/data', policy))],\n      ['Other origin', String(isScriptUrlAllowed('https://evil.example.net/data', policy))],\n      ['Needs approval', 'run is rejected until the user approves'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sandboxed AI data-loading scripts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F37',
  title: 'Sandboxed AI data-loading scripts',
  description:
    'Scripts run only after approval, may fetch only allowed origins and stop at a timeout.',
  expectedBehavior:
    'Unapproved scripts do not run and requests to other origins fail.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'isScriptUrlAllowed',
      description: 'Whether a script may fetch a URL under the policy.',
    },
    {
      kind: 'Function',
      name: 'runAiScript',
      description:
        'Whether a script may fetch a URL under the policy. / export function isScriptUrlAllowed(url: string, policy: WarGridAiScriptPolicy): boolean {   try {     return policy.allowedOrigins.includes(new URL(url).origin);   } catch {     return false;   } }  / Runs a script function only if approved, with a timeout and a frozen, DOM-free context.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const policy = {
      enabled: true,
      allowedOrigins: ['https://api.example.com'],
      timeout: 1000,
    };
    const pairs: [string, string][] = [
      [
        'Allowed origin',
        String(isScriptUrlAllowed('https://api.example.com/data', policy)),
      ],
      [
        'Other origin',
        String(isScriptUrlAllowed('https://evil.example.net/data', policy)),
      ],
      ['Needs approval', 'run is rejected until the user approves'],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Sandboxed AI data-loading scripts',
    });
    void demo;
  },
} satisfies Example;
