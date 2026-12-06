import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  when,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['List', 'list'],
  ['Grid', 'grid'],
  ['Table', 'table'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F04',
    title: 'Vue integration',
    description:
      'The generated Vue WarButtonGroup component forwards props, emits @change and @change-request events, and maps named slots (#caption, #menu) without causing reactive update loops.',
    expectedBehavior:
      'Clicking a button syncs the Vue store and component with a single emission per interaction.',
    controls: [
      choice('model', 'Model', 'two-way', ['two-way', 'one-way']),
    ],
    api: [
      {
        kind: 'component',
        name: ':value, @change, #caption',
        description:
          'Vue 3 defineComponent wrapper with typed emits and named slot forwarding.',
      },
    ],
    async render(target, { model }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const twoWay = model === 'two-way';
      const group = valuedGroup(doc, items, [
        ['label', 'Layout'],
        ['mode', 'single'],
        ['value', 'list'],
        ...when('controlled', twoWay),
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const caption = doc.createElement('span');
      caption.slot = 'caption';
      caption.textContent = 'Synced with Vue store';
      group.append(caption);

      const store = { value: 'list' as unknown, emissions: 0 };
      const stateLine = doc.createElement('output');
      stateLine.style.display = 'block';
      stateLine.style.marginBlockStart = '0.5rem';
      const logLine = doc.createElement('output');
      logLine.style.display = 'block';
      logLine.style.marginBlockStart = '0.25rem';
      logLine.textContent = 'Events: none yet';

      const syncReadout = (): void => {
        stateLine.textContent = `store.value=${JSON.stringify(store.value)} | group.selectedValues=${JSON.stringify(group.selectedValues)} | events=${store.emissions}`;
      };

      m.listenButtonGroup(group, 'war-change-request', (event) => {
        if (twoWay) {
          store.emissions += 1;
          logLine.textContent = `@change-request -> value=${JSON.stringify(event.detail.value)}`;
          store.value = event.detail.value;
          group.value = store.value;
          syncReadout();
        }
      });
      m.listenButtonGroup(group, 'war-change', (event) => {
        store.emissions += 1;
        logLine.textContent = `@change -> value=${JSON.stringify(event.detail.value)}`;
        if (!twoWay) {
          store.value = event.detail.value;
        }
        syncReadout();
      });

      target.append(group, stateLine, logLine);
      await group.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Layout'],
      ['mode', 'single'],
      ['value', 'list'],
    ]);
    return frame === 'vue'
      ? `<WarButtonGroup label="Layout" mode="single" controlled :value="store.value" @change-request="(e) => (store.value = e.detail.value)">\n  <WarButton value="list">List</WarButton>\n  <WarButton value="grid">Grid</WarButton>\n  <WarButton value="table">Table</WarButton>\n  <template #caption>Synced with Vue store</template>\n</WarButtonGroup>`
      : base;
  },
);
