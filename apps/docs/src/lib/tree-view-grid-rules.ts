/** Questions and rules of the guide "tree grid or data grid". */

export const QUESTIONS = [
  {
    name: 'hierarchy',
    text: 'Is hierarchy the primary navigation?',
    options: [
      ['yes', 'Yes'],
      ['no', 'No'],
    ],
  },
  {
    name: 'columns',
    text: 'Number of data columns',
    options: [
      ['few', '1 to 3'],
      ['some', '4 to 10'],
      ['many', 'More than 10'],
    ],
  },
  {
    name: 'advanced',
    text: 'Need heavy cell editing, row grouping by any column, or pivoting?',
    options: [
      ['no', 'No'],
      ['yes', 'Yes'],
    ],
  },
  {
    name: 'filtering',
    text: 'Need a filter on each column?',
    options: [
      ['no', 'No'],
      ['yes', 'Yes'],
    ],
  },
  {
    name: 'size',
    text: 'Dataset size in rows',
    options: [
      ['small', 'Under 1,000'],
      ['medium', '1,000 to 100,000'],
      ['large', 'Over 100,000'],
    ],
  },
  {
    name: 'interaction',
    text: 'Primary interaction',
    options: [
      ['browse', 'Browse and select'],
      ['analyze', 'Analyze and edit'],
    ],
  },
] as const;

export type QuestionName = (typeof QUESTIONS)[number]['name'];
export type Answers = Record<QuestionName, string>;
export type Outcome = 'tree-grid' | 'data-grid' | 'hybrid' | 'both';

export interface Advice {
  title: string;
  reasons: readonly string[];
  tradeoffs: readonly string[];
}

export const ADVICE: Readonly<Record<Outcome, Advice>> = {
  'tree-grid': {
    title: 'Tree grid (war-tree-grid)',
    reasons: [
      'People move through the data by opening and closing its levels.',
      'A few columns stay readable beside the hierarchy column.',
    ],
    tradeoffs: [
      'Grouping by any column and pivoting are not part of the tree.',
    ],
  },
  'data-grid': {
    title: 'Data grid (war-grid)',
    reasons: [
      'The work is on columns: comparing, grouping, filtering or editing them.',
      'Rows do not need their parents to be understood.',
    ],
    tradeoffs: [
      'More controls on screen, so more to learn than in a plain hierarchy.',
    ],
  },
  hybrid: {
    title: 'Data grid with tree data (war-grid and treeData)',
    reasons: [
      'The hierarchy still has to be shown and kept.',
      'Many columns or heavy editing and grouping need the column tools of a data grid.',
    ],
    tradeoffs: [
      'Grouping or pivoting rearranges the rows, which hides the original hierarchy while it is on.',
    ],
  },
  both: {
    title: 'Either one, with conditions',
    reasons: [
      'Choose the tree grid if opening levels stays the main way to find rows.',
      'Choose the data grid with tree data if people mostly filter, sort and analyze.',
    ],
    tradeoffs: [
      'The tree grid is simpler to read; the data grid has more column tools to learn.',
    ],
  },
};

interface Rule {
  when: string;
  outcome: Outcome;
  matches(answers: Answers): boolean;
}

/** The first rule that matches decides; the table on screen is this list. */
export const RULES: readonly Rule[] = [
  {
    when: 'Hierarchy is not the primary navigation',
    outcome: 'data-grid',
    matches: (a) => a.hierarchy === 'no',
  },
  {
    when: 'Hierarchy is primary, but heavy editing, any-column grouping or pivoting is needed',
    outcome: 'hybrid',
    matches: (a) => a.advanced === 'yes',
  },
  {
    when: 'Hierarchy is primary, with more than 10 columns',
    outcome: 'hybrid',
    matches: (a) => a.columns === 'many',
  },
  {
    when: 'Hierarchy is primary, with per-column filters, over 100,000 rows, or analysis as the main task',
    outcome: 'both',
    matches: (a) =>
      a.filtering === 'yes' ||
      a.size === 'large' ||
      a.interaction === 'analyze',
  },
  {
    when: 'Hierarchy is primary and nothing above applies',
    outcome: 'tree-grid',
    matches: () => true,
  },
];

/** The rule that decides for these answers. */
export function getRule(answers: Answers): Rule {
  return RULES.find((rule) => rule.matches(answers))!;
}

/** The answers in a query string; anything unknown gets the first option. */
export function parseAnswers(query: string): Answers {
  const params = new URLSearchParams(query);
  return Object.fromEntries(
    QUESTIONS.map(({ name, options }) => {
      const given = params.get(name);
      const known = options.some(([value]) => value === given);
      return [name, known ? given : options[0][0]];
    }),
  ) as Answers;
}

/** The query string with the answers in it, other parameters kept. */
export function formatAnswers(query: string, answers: Answers): string {
  const params = new URLSearchParams(query);
  for (const [name, value] of Object.entries(answers)) params.set(name, value);
  return `?${params.toString()}`;
}

/** The rule table as markup, for a page read without scripts. */
export function formatRuleTable(): string {
  const rows = RULES.map(
    (rule) =>
      `<tr><td>${rule.when}</td><td>${ADVICE[rule.outcome].title}</td></tr>`,
  ).join('');
  return `<table><caption>Decision rules: the first one that applies wins</caption><thead><tr><th scope="col">When</th><th scope="col">Recommendation</th></tr></thead><tbody>${rows}</tbody></table>`;
}
