import '@warlockcode/warui/locales/es';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F16',
  title: 'Announcements of undo and redo',
  description:
    'Each undo, redo and goTo is said once through a polite live region, with the value as its row shows it and never that of a password. history.announceFormatter changes the words and history.announce false leaves the region alone.',
  expectedBehavior:
    'Edit, then Undo: the mirror shows what was said. Undo again: Nothing to undo.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'announce',
      label: 'history.announce',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'custom',
      label: 'history.announceFormatter',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
      ],
    },
  ],
  sources: propertyGridSources(
    "import '@warlockcode/warui/locales/es';\ngrid.history = { announceFormatter: ({ kind, entry }) => `${kind}: ${entry?.label ?? ''}` };",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(target, {
      locale: String(values['locale']),
      history: {
        announce: Boolean(values['announce']),
        ...(values['custom'] && {
          announceFormatter: ({ kind, entry }) =>
            `${kind}: ${entry?.label ?? '-'}`,
        }),
      },
      descriptors: {
        width: { label: 'Width' },
        title: { label: 'Title' },
        size: {
          label: 'Size',
          options: [
            { value: 's', label: 'Small' },
            { value: 'l', label: 'Large' },
          ],
        },
        due: { label: 'Due', type: 'date' },
        pin: { label: 'PIN', editor: 'password' },
      },
      value: {
        width: 120,
        title: 'Draft',
        size: 's',
        due: new Date(2026, 0, 1),
        pin: '0000',
      },
    });
    // What a screen reader is given, copied to the page.
    const mirror = () =>
      setTimeout(() => {
        const region = target.ownerDocument.querySelector(
          '[data-war-live-region="polite"]',
        );
        show(region?.textContent ?? '');
      }, 150);
    const run = (action: () => unknown) => async () => {
      await action();
      mirror();
    };
    addButton(
      target,
      'Widen',
      run(() => grid.setValue('width', 200, { record: true })),
    );
    const set = (key: string, value: unknown) =>
      run(() => grid.setValue(key, value, { record: true }));
    addButton(target, 'Large', set('size', 'l'));
    addButton(target, 'Postpone', set('due', new Date(2026, 2, 5)));
    addButton(target, 'New PIN', set('pin', '4321'));
    addButton(
      target,
      'Undo',
      run(() => grid.undo()),
    );
    addButton(
      target,
      'Redo',
      run(() => grid.redo()),
    );
    show = addPanel(target, 'Said');
  },
};

export default example;
