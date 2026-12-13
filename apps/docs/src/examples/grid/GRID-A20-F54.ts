import { mountGridDemo } from './_demo/index.js';
import { createPdf, pdfPermissionBits } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createPdf, pdfPermissionBits } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst table = {\n  columns: [{ id: 'name', label: 'Name', align: 'start' as const }],\n  header: { rows: [['Name']], merges: [], mode: 'merge' as const },\n  rows: [{ kind: 'leaf' as const, level: 0, text: ['Ada Lovelace'] }],\n  locale: 'en-US',\n  title: 'Salaries',\n};\nconst warnings: string[] = [];\nconst plain = createPdf(table);\nconst locked = createPdf(\n  table,\n  { security: { userPassword: 'open-sesame', permissions: { copy: false, print: true } } },\n  { warn: (code) => warnings.push(code) },\n);\nconst text = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);\nconst weak = createPdf(table, { security: { userPassword: 'abc' } }, { warn: (code) => warnings.push(code) });\nconst pairs: [string, string][] = [\n  ['Plain file contains /Encrypt', String(text(plain.bytes).includes('/Encrypt'))],\n  ['Locked file contains /Encrypt', String(text(locked.bytes).includes('/Encrypt'))],\n  ['Locked file contains the password', String(text(locked.bytes).includes('open-sesame'))],\n  ['Copy permission bit', String((pdfPermissionBits({ copy: false }) & 16) === 0 ? 'cleared' : 'set')],\n  ['Weak password', warnings.join(', ') + ' (' + weak.pageCount + ' page)'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Encrypted PDF export with permissions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F54',
  title: 'Encrypted PDF export with permissions',
  description:
    'PDF export sets a user password and an owner password and restricts printing, copying, editing or annotating with AES encryption.',
  expectedBehavior:
    'The file is encrypted, the permission flags are written, and passwords never appear in the file, warnings or saved state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'pdfExport.security',
      description:
        'userPassword, ownerPassword and permissions { print, copy, modify, annotate }.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const table = {
      columns: [{ id: 'name', label: 'Name', align: 'start' as const }],
      header: { rows: [['Name']], merges: [], mode: 'merge' as const },
      rows: [{ kind: 'leaf' as const, level: 0, text: ['Ada Lovelace'] }],
      locale: 'en-US',
      title: 'Salaries',
    };
    const warnings: string[] = [];
    const plain = createPdf(table);
    const locked = createPdf(
      table,
      {
        security: {
          userPassword: 'open-sesame',
          permissions: { copy: false, print: true },
        },
      },
      { warn: (code) => warnings.push(code) },
    );
    const text = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);
    const weak = createPdf(
      table,
      { security: { userPassword: 'abc' } },
      { warn: (code) => warnings.push(code) },
    );
    const pairs: [string, string][] = [
      [
        'Plain file contains /Encrypt',
        String(text(plain.bytes).includes('/Encrypt')),
      ],
      [
        'Locked file contains /Encrypt',
        String(text(locked.bytes).includes('/Encrypt')),
      ],
      [
        'Locked file contains the password',
        String(text(locked.bytes).includes('open-sesame')),
      ],
      [
        'Copy permission bit',
        String(
          (pdfPermissionBits({ copy: false }) & 16) === 0 ? 'cleared' : 'set',
        ),
      ],
      ['Weak password', warnings.join(', ') + ' (' + weak.pageCount + ' page)'],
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
      label: 'Encrypted PDF export with permissions',
    });
    void demo;
  },
} satisfies Example;
