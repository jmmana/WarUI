import { createGrid, createGridAnnouncer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const announcer = createGridAnnouncer({ container, locale: 'de',
  beforeAnnounce: (e) => (e.text.includes('skip') ? false : undefined) });
announcer.announceKey('sort.ascending', { column: 'Name' });
announcer.announce('Row archived', 'polite');`;

const defaultTemplate = '{column}, sorted ascending';

export default {
  featureId: 'GRID-A23-F12',
  title: 'Configurable live region announcer',
  description:
    'Localized polite and assertive announcements with templates and a cancel hook.',
  expectedBehavior:
    'Changing the locale changes announcement text. Messages containing "skip" are cancelled and shown struck through in the log.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'English' },
        { value: 'de', label: 'Deutsch' },
        { value: 'ja', label: '日本語' },
        { value: 'ar', label: 'العربية' },
      ],
    },
    {
      name: 'disabled',
      label: 'Disable announcer',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'template',
      label: 'Sort message template',
      type: 'text',
      default: defaultTemplate,
    },
    {
      name: 'custom',
      label: 'Custom message',
      type: 'text',
      default: 'Row archived',
    },
    {
      name: 'politeness',
      label: 'Politeness',
      type: 'select',
      default: 'polite',
      options: [
        { value: 'polite', label: 'Polite' },
        { value: 'assertive', label: 'Assertive' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createGridAnnouncer',
      description: 'Creates the live regions and the announcer service.',
    },
    {
      kind: 'Property',
      name: 'beforeAnnounce',
      description: 'Cancels or rewrites a message.',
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
    const announcer = createGridAnnouncer({
      container: target,
      locale: String(values.locale),
      announcerDisabled: values.disabled === true,
      beforeAnnounce: (e) => (e.text.includes('skip') ? false : undefined),
    });
    if (String(values.template) !== defaultTemplate)
      announcer.setMessages({ 'sort.ascending': String(values.template) });
    const grid = createGrid({
      batching: 'sync',
      rows: [
        { name: 'Pen', price: 3 },
        { name: 'Pencil', price: 2 },
        { name: 'Marker', price: 5 },
      ],
      columns: [
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
      ],
      getRowId: ({ name }) => name,
    });
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Announcement log');
    const paint = () => {
      log.replaceChildren(
        ...announcer.getLog().map((entry) => {
          const item = doc.createElement('li');
          item.dataset.politeness = entry.politeness;
          const text = doc.createElement(
            entry.status === 'announced' ? 'span' : 's',
          );
          text.textContent = entry.text;
          item.append(text, ` (${entry.politeness}, ${entry.status})`);
          return item;
        }),
      );
    };
    const say = (run: () => void) => () => {
      run();
      paint();
    };
    let ascending = true;
    const sort = action(
      doc,
      'Sort by name',
      say(() => {
        grid.setSort([
          { columnId: 'name', direction: ascending ? 'asc' : 'desc' },
        ]);
        announcer.announceKey(
          ascending ? 'sort.ascending' : 'sort.descending',
          { column: 'Name' },
        );
        ascending = !ascending;
      }),
    );
    const filter = action(
      doc,
      'Filter by pen',
      say(() => {
        grid.setPipeline({ filterText: { columnId: 'name', text: 'pen' } });
        announcer.announceKey('filter.result', {
          count: grid.getRowCount(),
          total: 3,
        });
      }),
    );
    const select = action(
      doc,
      'Select two rows',
      say(() => {
        grid.setSelection(['Pen', 'Marker']);
        announcer.announceKey('selection.count', { count: 2 });
      }),
    );
    const custom = action(
      doc,
      'Announce custom message',
      say(() =>
        announcer.announce(
          String(values.custom),
          values.politeness === 'assertive' ? 'assertive' : 'polite',
        ),
      ),
    );
    target.append(sort, filter, select, custom, log);
  },
} satisfies Example;
