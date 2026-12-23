import { type CSSResultGroup, type PropertyValues } from 'lit';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarPopover } from '../popover/war-popover.js';
import { matchesShortcut } from './dropdown-model.js';
import { dropdownStyles } from './dropdown-styles.js';
import { shareKeydown } from './dropdown-shared.js';
import type { BarMember } from './dropdown-bar.js';
import type * as Bar from './features/bar.js';
import type * as Remote from './features/remote.js';
import type * as Theming from './features/theming.js';
import type * as Storage from './features/storage.js';

import { loadDropdownKeysOnUse } from './dropdown-keys-loader.js';
export type {
  WarDropdownItem,
  WarDropdownItemAction,
  WarDropdownLayout,
  WarDropdownIndicator,
  WarDropdownSurface,
  WarDropdownSelectDetail,
  WarDropdownState,
} from './dropdown-types.js';
import type { WarDropdownItem } from './dropdown-types.js';

import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseSelectionProperties } from './dropdown-base-selection-properties.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/**
 * Menu or select-like list that drops from a button: actions, links, selection,
 * submenus and search. Built on `war-popover`, so triggers and positioning match.
 * Without a `trigger` slot it renders its own button.
 * @tag war-dropdown
 * @slot trigger - Custom trigger element.
 * @slot header - Fixed content above the items.
 * @slot footer - Fixed content below the items.
 * @slot empty - Shown when no item matches.
 * @fires {CustomEvent<WarDropdownSelectDetail>} war-select - An item was activated.
 * @fires {CustomEvent<{value: string, values: string[]}>} war-change - The selection changed.
 * @fires {CustomEvent<{value: string, values: string[]}>} war-before-change - Cancel it to keep the old selection.
 * @fires {CustomEvent<{id: string}>} war-highlight - The active item changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-search - The search text changed.
 * @fires {CustomEvent<{label: string}>} war-create - A new item was requested.
 * @fires {CustomEvent<{ids: string[]}>} war-reorder - Items were reordered.
 * @fires {CustomEvent<{href: string}>} war-navigate - A link item was activated; cancel it to route yourself.
 * @csspart trigger - Built-in trigger button.
 * @csspart main-action - Main button of a split trigger.
 * @csspart panel - The floating list.
 * @csspart item - One item.
 * @csspart shortcut - Keyboard hint.
 * @csspart submenu - Child list.
 * @csspart search - Search input.
 */
export class WarDropdown extends DropdownBaseSelectionProperties {
  static formAssociated = true;

  /** Loaded when their properties are set; `full` loads all. */
  static override features = defineFeatures({
    ...WarPopover.features,
    // A dropdown's default variant is `menu`, which needs no footer buttons.
    footer: {
      props: { variant: 'menu', actions: undefined, steps: undefined },
      load: () => import('../popover/features/footer.js'),
    },
    bar: {
      props: { menuBar: '' },
      load: () => import('./features/bar.js'),
    },
    search: {
      props: { searchable: false, allowCreate: false },
      load: () => import('./features/search.js'),
    },
    remote: {
      props: { loadItems: undefined, loadMore: undefined },
      load: () => import('./features/remote.js'),
    },
    reorder: {
      props: { reorderable: false },
      load: () => import('./features/reorder.js'),
    },
    theming: {
      props: { brand: '' },
      load: () => import('./features/theming.js'),
    },
    virtual: {
      props: { virtual: false },
      load: () => import('./features/virtual.js'),
    },
    storage: {
      props: { storageKey: '', recent: false },
      load: () => import('./features/storage.js'),
    },
  });

  static override styles: CSSResultGroup = [WarPopover.styles, dropdownStyles];

  constructor() {
    super();
    Object.assign(this, {
      placement: 'bottom-start',
      variant: 'menu',
      pattern: 'menu',
      offset: 4,
      transition: 'fade',
      duration: 100,
    } satisfies Partial<Record<string, unknown>>);
  }

  override connectedCallback(): void {
    const host = getDropdownHost(this);
    super.connectedCallback();
    loadDropdownKeysOnUse(this);
    if (this.defaultValue && !this.value) this.value = this.defaultValue;
    this.feature<typeof Storage>('storage')?.restore(this, true);
    const onShortcut = (event: KeyboardEvent) => {
      if (!this.registerShortcuts || this.disabled) return;
      const walk = (items: readonly WarDropdownItem[]): boolean =>
        items.some((item) => {
          if (item.children) return walk(item.children);
          if (
            !item.shortcut ||
            item.disabled ||
            !matchesShortcut(event, item.shortcut, host.mac)
          )
            return false;
          event.preventDefault();
          void this.activateItem(item);
          return true;
        });
      walk(host.source);
    };
    const asMember = this as unknown as BarMember;
    const onEnter = () =>
      void this.feature<typeof Bar>('bar')?.switchOnHover(asMember);
    const onBarKey = (event: KeyboardEvent) => {
      const trigger = this.triggerElement();
      if (!trigger || !event.composedPath().includes(trigger)) return;
      void this.feature<typeof Bar>('bar')
        ?.moveAcross(
          asMember,
          event.key,
          getComputedStyle(this).direction === 'rtl',
        )
        .then((moved) => moved && event.preventDefault());
      if (
        this.menuBar &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      )
        event.preventDefault();
    };
    this.addEventListener('pointerenter', onEnter);
    this.addEventListener('keydown', onBarKey);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', onEnter);
      this.removeEventListener('keydown', onBarKey);
    });
    this.disposables.add(shareKeydown(this.ownerDocument, onShortcut));
  }

  override disconnectedCallback(): void {
    const host = getDropdownHost(this);
    clearTimeout(host.typeTimer);
    clearTimeout(host.subTimer);
    this.feature<typeof Remote>('remote')?.release(this);
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getDropdownHost(this);
    super.willUpdate(changed);
    if (changed.has('items')) {
      host.loaded_ = undefined;
      this.feature<typeof Remote>('remote')?.clear(this);
    }
    if (changed.has('open') && !this.open) {
      host.path = [];
      host.query = '';
      host.note = '';
    }
    if (changed.has('open') && this.open)
      this.feature<typeof Remote>('remote')?.reopen(this);
  }

  protected override updated(changed: PropertyValues): void {
    const host = getDropdownHost(this);
    super.updated(changed);
    if (changed.has('brand'))
      this.feature<typeof Theming>('theming')?.applyBrand(this);
    if (changed.has('anchor') || !this.hasUpdated) this.rebind();
    this.feature<typeof Remote>('remote')?.sync(this);
    this.feature<typeof Storage>('storage')?.restore(this);
    if (['value', 'values', 'name'].some((key) => changed.has(key))) {
      if (this.multiple) {
        const data = new FormData();
        for (const value of this.values) data.append(this.name, value);
        setInternalsFormValue(host.internals, data);
      } else setInternalsFormValue(host.internals, this.value);
    }
  }
}

defineWarElement('dropdown', WarDropdown);
