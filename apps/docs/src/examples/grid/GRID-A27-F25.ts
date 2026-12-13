import { mountGridDemo } from './_demo/index.js';
import { searchMentions, insertMention, parseMentions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, searchMentions, insertMention, parseMentions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { id: '1', name: 'Ada Lovelace' },\n      { id: '2', name: 'Alan Turing' },\n    ];\n    const hits = searchMentions(rows, 'ada', { searchFields: ['name'] });\n    const msg = insertMention('Summarise ', hits[0]!, 'Ada Lovelace');\n    const pairs: [string, string][] = [\n      ['Search \"ada\"', hits.map((h) => String(h.name)).join(', ')],\n      ['Message', msg],\n      ['Parsed ids', parseMentions(msg).map((m) => m.id).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"@-mentions of records in AI prompts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F25',
  title: '@-mentions of records in AI prompts',
  description:
    'Mentions insert record ids, search only visible records and parse back from the sent message.',
  expectedBehavior:
    'Typing a name finds allowed records and the message carries the record id.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'searchMentions',
      description:
        'Searches records by fields, limited to ids the user may see.',
    },
    {
      kind: 'Function',
      name: 'insertMention',
      description:
        'Searches records by fields, limited to ids the user may see. / export function searchMentions(   records: readonly WarGridMentionRecord[],   query: string,   options: { searchFields: readonly string[]; allowedIds?: ReadonlySet<string>; limit?: number }, ): WarGridMentionRecord[] {   const q = query.trim().toLowerCase();   if (!q) return [];   return records     .filter((r) => !options.allowedIds || options.allowedIds.has(r.id))     .filter((r) => options.searchFields.some((f) => String(r[f] ?? '').toLowerCase().includes(q)))     .slice(0, options.limit ?? 5); }  / Inserts a mention token carrying the record id.',
    },
    {
      kind: 'Function',
      name: 'parseMentions',
      description:
        'Searches records by fields, limited to ids the user may see. / export function searchMentions(   records: readonly WarGridMentionRecord[],   query: string,   options: { searchFields: readonly string[]; allowedIds?: ReadonlySet<string>; limit?: number }, ): WarGridMentionRecord[] {   const q = query.trim().toLowerCase();   if (!q) return [];   return records     .filter((r) => !options.allowedIds || options.allowedIds.has(r.id))     .filter((r) => options.searchFields.some((f) => String(r[f] ?? '').toLowerCase().includes(q)))     .slice(0, options.limit ?? 5); }  / Inserts a mention token carrying the record id. / export function insertMention(text: string, record: WarGridMentionRecord, label: string): string {   return `${text}@[${label}](${record.id})`; }  / Extracts the record ids mentioned in a message.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: '1', name: 'Ada Lovelace' },
      { id: '2', name: 'Alan Turing' },
    ];
    const hits = searchMentions(rows, 'ada', { searchFields: ['name'] });
    const msg = insertMention('Summarise ', hits[0]!, 'Ada Lovelace');
    const pairs: [string, string][] = [
      ['Search "ada"', hits.map((h) => String(h.name)).join(', ')],
      ['Message', msg],
      ['Parsed ids', parseMentions(msg).map((m) => m.id).join(', ')],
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
      label: '@-mentions of records in AI prompts',
    });
    void demo;
  },
} satisfies Example;
