import {
  actions,
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F05',
    title: 'Find and replace',
    description:
      'Searches inside text with match highlighting, next/previous navigation, live counts, case-sensitive and whole-word options, and replace all.',
    expectedBehavior:
      'Matches highlight inside the editor; press Enter or arrows to cycle matches or click Replace all.',
    controls: [
      {
        name: 'query',
        label: 'Find query',
        type: 'text',
        default: 'Alex',
      },
      {
        name: 'replacement',
        label: 'Replacement',
        type: 'text',
        default: 'Sam',
      },
      check('caseSensitive', 'Match case', false),
      check('wholeWord', 'Whole word', true),
    ],
    render(target, { query, replacement, caseSensitive, wholeWord }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Announcement'],
        ['find-enabled', true],
        ['rows', '4'],
        [
          'value',
          'Alex prepared the notes. Alexander reviewed them with alex before sharing.',
        ],
      ]) as HTMLElement & {
        find: (
          q: string,
          opts?: { caseSensitive?: boolean; wholeWord?: boolean },
        ) => { count: number };
        replaceAll: (
          q: string,
          r: string,
          opts?: { caseSensitive?: boolean; wholeWord?: boolean },
        ) => number;
      };

      const status = readout(doc, '');
      const runFind = () => {
        const res = el.find(String(query), {
          caseSensitive: Boolean(caseSensitive),
          wholeWord: Boolean(wholeWord),
        });
        status.textContent = `Found ${res.count} match(es) for "${String(query)}".`;
      };
      void el.updateComplete.then(runFind);

      const bar = actions(doc, [
        {
          label: 'Replace all',
          onClick: () => {
            const count = el.replaceAll(String(query), String(replacement), {
              caseSensitive: Boolean(caseSensitive),
              wholeWord: Boolean(wholeWord),
            });
            status.textContent = `Replaced ${count} match(es).`;
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Announcement'],
      ['find-enabled', true],
      ['rows', '4'],
      ['value', 'Alex prepared the notes with alex.'],
    ]),
);
