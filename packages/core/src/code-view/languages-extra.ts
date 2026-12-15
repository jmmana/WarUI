/** Registration of the non-SQL languages (CODEV-A07, A08, A09, A25). C#, Python and JSON are built in; the rest load on first use. */
import type { LanguageDefinition } from './registry.js';
import { cFamilyTokenizer } from './lang-c.js';
import { csharp } from './lang-csharp.js';
import { pythonLine } from './lang-py.js';
import { jsonLine } from './lang-json.js';

export const eagerLanguages: LanguageDefinition[] = [
  {
    id: 'csharp',
    label: 'C#',
    aliases: csharp.aliases,
    family: 'other',
    tokenizeLine: cFamilyTokenizer(csharp),
  },
  {
    id: 'python',
    label: 'Python',
    aliases: ['py', 'python3', 'py3', 'pycon'],
    family: 'other',
    tokenizeLine: pythonLine,
  },
  {
    id: 'json',
    label: 'JSON',
    aliases: ['json5'],
    family: 'other',
    tokenizeLine: (l, s) => jsonLine(l, s, false),
  },
  {
    id: 'jsonc',
    label: 'JSON with comments',
    aliases: ['json-with-comments'],
    family: 'other',
    tokenizeLine: (l, s) => jsonLine(l, s, true),
  },
  {
    id: 'jsonl',
    label: 'JSON Lines',
    aliases: ['ndjson', 'json-lines'],
    family: 'other',
    tokenizeLine: (l, s) => jsonLine(l, s, false, true),
  },
];

/** Languages that are loaded on first use; each loader pulls in only its own tokenizer. */
export const lazyLanguages: ReadonlyArray<{
  id: string;
  aliases: readonly string[];
  load: () => Promise<LanguageDefinition>;
}> = [
  ...(['javascript', 'typescript', 'java', 'go', 'rust'] as const).map((id) => ({
    id,
    aliases: [] as string[],
    load: async (): Promise<LanguageDefinition> => {
      const defs = await import('./lang-defs.js');
      const cfg = defs[id];
      return {
        id,
        label: cfg.label,
        aliases: cfg.aliases,
        family: 'other',
        tokenizeLine: cFamilyTokenizer(cfg),
      };
    },
  })),
  {
    id: 'bash',
    aliases: ['sh', 'shell', 'zsh', 'console'],
    load: async () => {
      const m = await import('./lang-data.js');
      return { id: 'bash', label: 'Bash', aliases: ['sh', 'shell', 'zsh'], family: 'other', tokenizeLine: m.bashLine };
    },
  },
  {
    id: 'yaml',
    aliases: ['yml'],
    load: async () => {
      const m = await import('./lang-data.js');
      return { id: 'yaml', label: 'YAML', aliases: ['yml'], family: 'other', tokenizeLine: m.yamlLine };
    },
  },
  {
    id: 'xml',
    aliases: ['html', 'xhtml', 'svg', 'htm'],
    load: async () => {
      const m = await import('./lang-data.js');
      return { id: 'xml', label: 'XML / HTML', aliases: ['html', 'xhtml', 'svg'], family: 'other', tokenizeLine: m.xmlLine };
    },
  },
];
