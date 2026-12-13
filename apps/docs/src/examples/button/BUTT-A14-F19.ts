import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import {
  warButtonValidateChangelog,
  warButtonFilterChangelog,
  warButtonChangelogRss,
  type WarButtonChangelogEntry,
  type WarButtonChangeType,
} from '../../../../../packages/components/src/components/button/button-changelog.js';
export default buttonExample(
  {
    featureId: 'BUTT-A14-F19',
    title: 'Changelog with filters and RSS',
    description:
      'Structured entries are validated, filtered by change type and exported as RSS; invalid entries are reported.',
    expectedBehavior:
      'Filtering lists matching entries; the validation line reports problems such as a breaking change without migration steps.',
    controls: [
      choice('type', 'Type', 'all', [
        'all',
        'feature',
        'fix',
        'deprecation',
        'breaking',
        'a11y',
      ]),
      check('invalid', 'Add a breaking entry without migration', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const entries: WarButtonChangelogEntry[] = [
        {
          version: '1.1.0',
          date: '2026-12-01',
          type: 'feature',
          summary: 'Loading promises',
          pullRequest: 'https://github.com/jmmana/warui/pull/1',
        },
        {
          version: '1.1.1',
          date: '2026-12-05',
          type: 'fix',
          summary: 'Focus restore',
          pullRequest: 'https://github.com/jmmana/warui/pull/2',
        },
        {
          version: '2.0.0',
          date: '2026-12-09',
          type: 'breaking',
          summary: 'kind removed from docs',
          pullRequest: 'https://github.com/jmmana/warui/pull/3',
          migration: values.invalid ? undefined : 'Rename kind to variant',
        },
      ];
      const type =
        values.type === 'all'
          ? undefined
          : (String(values.type) as WarButtonChangeType);
      const list = doc.createElement('ul');
      for (const entry of warButtonFilterChangelog(entries, type))
        list.append(
          Object.assign(doc.createElement('li'), {
            textContent: `${entry.version} [${entry.type}] ${entry.summary}`,
          }),
        );
      const errors = warButtonValidateChangelog(entries);
      output.textContent = errors.length
        ? errors.join('; ')
        : `Valid. RSS ${warButtonChangelogRss(entries).length} characters.`;
      target.append(button(doc, 'Save'), list, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nwarButtonFilterChangelog(entries, 'breaking')",
);
