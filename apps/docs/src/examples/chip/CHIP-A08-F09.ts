import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F09',
    title: 'Data adapters',
    description:
      'Adapters (chipLabelAdapter, chipRowAdapter, chipDataAdapter) convert legacy flat rows, plain strings, or nested API payloads to WarChipBinding and back (toModel / fromModel) without mutating host models.',
    expectedBehavior:
      'Switching the adapter changes the underlying host data shape while the rendered chip stays identical.',
    controls: [
      choice('adapter', 'Adapter', 'row', ['label', 'row', 'nested']),
    ],
    api: [
      {
        kind: 'function',
        name: 'chipLabelAdapter, chipRowAdapter, chipDataAdapter',
        description: 'Bidirectional data adapters for strings, rows, and nested objects.',
      },
    ],
    async render(target, { adapter }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = chip(doc, '', [['variant', 'filter']]) as InstanceType<
        typeof m.WarChip
      >;

      const data =
        adapter === 'label'
          ? 'Verified'
          : adapter === 'row'
            ? { id: 'ver', title: 'Verified', total: 7, active: true }
            : { meta: { page: 1 }, tag: { name: 'Verified', count: 7, picked: true } };

      const model =
        adapter === 'label'
          ? m.chipLabelAdapter().toModel(data as string)
          : adapter === 'row'
            ? m
                .chipRowAdapter<{
                  id: string;
                  title: string;
                  total: number;
                  active: boolean;
                }>({
                  label: 'title',
                  value: 'id',
                  count: 'total',
                  selected: 'active',
                })
                .toModel(
                  data as {
                    id: string;
                    title: string;
                    total: number;
                    active: boolean;
                  },
                )
            : m
                .chipDataAdapter<{
                  meta: { page: number };
                  tag: { name: string; count: number; picked: boolean };
                }>(
                  (d) => ({
                    label: d.tag.name,
                    count: d.tag.count,
                    selected: d.tag.picked,
                  }),
                  (prev, next) => ({
                    ...prev,
                    tag: {
                      name: next.label ?? prev.tag.name,
                      count: next.count ?? prev.tag.count,
                      picked: next.selected ?? prev.tag.picked,
                    },
                  }),
                )
                .toModel(
                  data as {
                    meta: { page: number };
                    tag: { name: string; count: number; picked: boolean };
                  },
                );

      m.applyChipBinding(el, model);
      target.append(row(doc, el));
      await el.updateComplete;
      target.append(
        readout(doc, `host data: ${JSON.stringify(data)}`),
        readout(doc, `model: ${JSON.stringify(model)}`),
      );
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [['variant', 'filter']]);
    return frame === 'html'
      ? `${base}\n// applyChipBinding(chip, chipRowAdapter({ label: 'title' }).toModel(row));`
      : base;
  },
);
