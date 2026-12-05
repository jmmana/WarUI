import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  readout,
  row,
  slotted,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F04',
    title: 'Vue integration',
    description:
      'The generated Vue WarChip component forwards props, emits @change and @remove events, and maps named slots (#icon, #label, #trailing) without causing reactive update loops.',
    expectedBehavior:
      'Clicking the chip syncs the Vue store and component with a single @change emission per interaction.',
    controls: [
      choice('model', 'Model', 'two-way', ['two-way', 'one-way']),
    ],
    api: [
      {
        kind: 'component',
        name: ':selected, @change, #slot',
        description:
          'Vue 3 defineComponent wrapper with typed emits and named slot forwarding.',
      },
    ],
    async render(target, { model }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Vue Store'],
        ['variant', 'filter'],
        ['value', 'vue-store'],
      ]) as InstanceType<typeof m.WarChip>;
      el.append(slotted(doc, 'icon', '★'));

      const store = { selected: false, emissions: 0 };
      const stateLine = readout(doc);
      const log = logOf(doc, 4);

      const syncReadout = (): void => {
        stateLine.textContent = `store.selected=${String(store.selected)} | chip.selected=${String(el.selected)} | events=${store.emissions}`;
      };

      m.listenChip(el, 'war-change', (event) => {
        store.emissions += 1;
        log.add(`@change -> selected=${String(event.detail.selected)}`);
        if (model === 'two-way') {
          store.selected = event.detail.selected;
          el.selected = store.selected;
        }
        syncReadout();
      });

      target.append(row(doc, el), stateLine, log.element);
      await el.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Vue Store'],
      ['variant', 'filter'],
      ['value', 'vue-store'],
    ]);
    return frame === 'vue'
      ? `<WarChip label="Vue Store" variant="filter" :selected="store.selected" @change="(e) => (store.selected = e.detail.selected)">\n  <template #icon>★</template>\n</WarChip>`
      : base;
  },
);
