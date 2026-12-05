import type {
  WarTriStateCheckbox,
  WarTriStateGroupItem,
  WarTriStateGroupOptions,
} from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, triStateExample } from './tri-state-example.js';

type Values = Parameters<Example['render']>[1];
type Config = Pick<
  Example,
  | 'featureId'
  | 'title'
  | 'description'
  | 'expectedBehavior'
  | 'controls'
  | 'api'
>;

export function triStateGroupExample(
  config: Config,
  mode:
    'default' | 'nested' | 'actions' | 'dynamic' | 'rows' | 'summary' | 'event',
  options?: (values: Values) => WarTriStateGroupOptions,
): Example {
  const base = triStateExample(config, () => {});
  return {
    ...base,
    async render(target, values) {
      const { WarTriStateGroup, getGroupSummary } =
        await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const rows: readonly WarTriStateGroupItem[] =
        mode === 'nested'
          ? [
              {
                id: 'Catalog',
                state: 'unchecked',
                children: [
                  {
                    id: 'Read permissions',
                    state: 'unchecked',
                    children: [
                      { id: 'Read documents', state: 'checked' },
                      { id: 'Read history', state: 'unchecked' },
                    ],
                  },
                  { id: 'Edit documents', state: 'unchecked' },
                ],
              },
            ]
          : [
              { id: 'Read', value: 'read', state: 'checked' },
              { id: 'Edit', value: 'edit', state: 'unchecked' },
              {
                id: 'Share',
                value: 'share',
                state: mode === 'rows' ? 'unchecked' : 'indeterminate',
                disabled:
                  mode === 'default' && values.includeLocked !== undefined,
              },
            ];
      const group = new WarTriStateGroup(rows, options?.(values));
      const parent = doc.createElement('war-tri-state-checkbox');
      parent.label = mode === 'rows' ? 'Select all rows' : 'All permissions';
      const list = doc.createElement('ul');
      const summary = doc.createElement('output');
      const widgetById = new Map<string, WarTriStateCheckbox>();
      let syncing = false;
      const syncStates = (items: readonly WarTriStateGroupItem[]) => {
        for (const item of items) {
          const widget = item.id ? widgetById.get(item.id) : undefined;
          if (widget) widget.state = item.state;
          if (item.children) syncStates(item.children);
        }
      };
      const sync = () => {
        syncing = true;
        parent.state = group.state;
        syncStates(group.visibleItems);
        if (mode !== 'event') {
          const counts = getGroupSummary(group.visibleItems);
          summary.textContent = `${counts.checkedCount}/${counts.total} selected, ${counts.indeterminateCount} mixed.`;
        }
        syncing = false;
      };
      function renderRows(
        items: readonly WarTriStateGroupItem[],
        container: HTMLUListElement,
      ) {
        for (const item of items) {
          if (!item.id) continue;
          const id = item.id;
          const row = doc.createElement('li');
          const widget = doc.createElement('war-tri-state-checkbox');
          widget.label = id;
          widget.disabled = !!item.disabled;
          widget.state = item.state;
          widget.addEventListener('war-change', (event) => {
            if (syncing) return;
            const detail = (
              event as CustomEvent<{ state: WarTriStateGroupItem['state'] }>
            ).detail;
            group.setItemState(id, detail.state);
          });
          widgetById.set(id, widget);
          row.append(widget);
          if (item.children) {
            const nested = doc.createElement('ul');
            renderRows(item.children, nested);
            row.append(nested);
          }
          container.append(row);
        }
      }
      const rebuild = () => {
        widgetById.clear();
        list.replaceChildren();
        renderRows(group.visibleItems, list);
        sync();
      };
      parent.addEventListener('war-change', () => {
        if (!syncing) group.activateParent();
      });
      group.addEventListener('war-tri-state-checkbox-group-change', (event) => {
        sync();
        if (mode === 'event')
          summary.textContent = JSON.stringify(
            (event as CustomEvent<unknown>).detail,
          );
      });
      target.append(parent, list, summary);
      if (mode === 'actions') {
        action(target, 'Select all', () => group.selectAll());
        action(target, 'Clear all', () => group.clearAll());
        action(target, 'Invert selection', () => group.invertSelection());
      }
      if (mode === 'dynamic') {
        action(target, 'Hide all', () => {
          group.setFilter(() => false);
          rebuild();
        });
        action(target, 'Show all', () => {
          group.setFilter();
          rebuild();
        });
        action(target, 'Add a permission', () => {
          if (group.items.some(({ id }) => id === 'Export')) return;
          group.setItems([
            ...group.items,
            { id: 'Export', state: 'unchecked' },
          ]);
          rebuild();
        });
        action(target, 'Remove Read', () => {
          group.setItems(group.items.filter(({ id }) => id !== 'Read'));
          rebuild();
        });
      }
      rebuild();
    },
  };
}
