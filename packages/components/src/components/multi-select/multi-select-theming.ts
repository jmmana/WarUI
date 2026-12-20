import type { MultiSelectSlotState, MultiSelectToken } from './ms-theme.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import { multiSelectAdapterNames } from './ms-factory.js';
import { MULTI_SELECT_SLOT_PARTS, MULTI_SELECT_TOKENS, multiSelectContrast, multiSelectSlotValue } from './ms-theme.js';

/** Computes uiState for WarMultiSelect. */
export function uiState(host: MultiSelectHost): string {
  if (host.disabled) return 'disabled';
  if (host.readonly) return 'readonly';
  if (host.source?.state === 'loading' || host.asyncRunner.pending)
    return 'loading';
  if (host.errorsVisible) return 'invalid';
  if (host.focused) return 'focused';
  return host.model.values.length > 0 ? 'filled' : 'default';
}

/** Executes tokenManifest for WarMultiSelect. */
export function tokenManifest(host: MultiSelectHost): readonly MultiSelectToken[] {
  return MULTI_SELECT_TOKENS;
}

/** Executes contrastOf for WarMultiSelect. */
export function contrastOf(host: MultiSelectHost, fg: readonly [number, number, number], bg: readonly [number, number, number],): number {
  return multiSelectContrast(fg, bg);
}

/** Executes headlessState for WarMultiSelect. */
export function headlessState(host: MultiSelectHost): { isOpen: boolean; activeIndex: number; selected: readonly unknown[]; options: { id: string; label: string; selected: boolean; active: boolean; }[]; } {
  return {
    isOpen: host.open,
    activeIndex: host.tracker.index,
    selected: host.model.values,
    options: host.results.map((o, i) => ({
      id: `${host.uid}-opt-${o.id}`,
      label: o.label,
      selected: host.isSelected(host.optionModel.committedOf(o)),
      active: i === host.tracker.index,
    })),
  };
}

/** Executes applySlots for WarMultiSelect. */
export function applySlots(host: MultiSelectHost): void {
  const classes = host.classNames;
  const styles = host.slotStyles;
  if (!classes && !styles) return;
  const slots = new Set([
    ...Object.keys(classes ?? {}),
    ...Object.keys(styles ?? {}),
  ]);
  for (const slot of slots) {
    const part = MULTI_SELECT_SLOT_PARTS[slot];
    if (!part) continue;
    const nodes = host.renderRoot.querySelectorAll<HTMLElement>(
      `[part~="${part}"]`,
    );
    nodes.forEach((node, index) => {
      const state: MultiSelectSlotState = {
        index,
        selected: node.hasAttribute('data-selected'),
        active: node.getAttribute('part')?.includes('active') === true,
        disabled: node.hasAttribute('data-disabled'),
      };
      const cls = multiSelectSlotValue(classes?.[slot], state)
        .split(/\s+/)
        .filter(Boolean);
      if (cls.length) node.classList.add(...cls);
      const decl = styles?.[slot];
      if (decl)
        for (const [k, v] of Object.entries(decl))
          node.style.setProperty(k, v);
    });
  }
}

/** Executes storeState for WarMultiSelect. */
export function storeState(host: MultiSelectHost) {
  return {
    count: host.model.values.length,
    query: host.query,
    open: host.open,
  };
}

/** Executes adapterNames for WarMultiSelect. */
export function adapterNames(host: MultiSelectHost, prop: string, kind: 'option' | 'event' = 'option') {
  return multiSelectAdapterNames(prop, kind);
}
