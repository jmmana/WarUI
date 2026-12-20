import { registerMessages } from '../../base/messages.js';
import { en as cardEnglish } from '@warlockcode/warui-core/i18n/messages/card';
import { WarElement } from '../../base/war-element.js';
import { CARD_GROUP_STYLES } from './card-group-styles.js';
import { defineWarElement } from '../../base/registration.js';
import { CardGroupBehaviorPropertiesBase } from './card-group-base-behavior-properties.js';
import { CardGroupLayoutPropertiesBase } from './card-group-base-layout-properties.js';
import { CardGroupLifecycleBase } from './card-group-base-lifecycle.js';

registerMessages('card', 'en', cardEnglish);

/** Callable returned by `batch`: `batch(fn)` runs `fn` as one transaction; `begin()` and `end()` do it by hand. */
export interface WarCardBatch {
  <T>(fn: () => T): T;
  begin(): void;
  end(): void;
}

/**
 * Lays out `war-card` children and coordinates their selection, expansion, filtering, sorting and dragging.
 * @tag war-card-group
 * @attr {string} label - Accessible name of the group.
 * @attr {string} gap - Space between cards: `none`, `xs`, `sm`, `md` (default), `lg`, `xl` or a CSS length.
 * @attr {string} selection-mode - `none` (default), `single` or `multiple`; the group enforces it on its cards.
 * @attr {string} orientation - `vertical` (default), `horizontal` or `both`: layout direction and the arrow keys that move focus.
 * @attr {boolean} respect-reduced-motion - Honours `prefers-reduced-motion` for sort and stagger animations (default true); `false` forces full motion.
 * @attr {boolean} exclusive-expand - Expanding a card collapses the others.
 * @attr {string} expanded-id - Ids of the expanded cards, separated by spaces (one id when exclusive).
 * @attr {boolean} controlled - The application owns `expanded-id`; user toggles only fire `war-group-expansion-change`.
 * @attr {boolean} focus-expanded - Moves focus to the toggle of a card that `expanded-id` opens from outside.
 * @attr {string} filter - Words and `key:value` terms a card must match to stay visible.
 * @attr {string} filter-mode - `hide` (default) removes non-matching cards; `dim` keeps them dimmed and out of the accessibility tree.
 * @attr {boolean} announce-results - Announces how many cards match after the filter changes.
 * @attr {string} sort-by - Field to sort by: `heading`, `subtitle`, `meta`, `body`, `footer`, `text` or a `data-*` name. Empty restores the original order.
 * @attr {string} sort-direction - `asc` (default) or `desc`.
 * @attr {boolean} animate-sort - Animates cards to their new position.
 * @attr {string} stagger - `enter`, `exit`, `both` (also the bare attribute) or `none`: cascades the animations of the cards.
 * @attr {number} stagger-delay - Milliseconds between cards (default 60); the whole cascade never exceeds 400 ms.
 * @attr {number} columns - Columns of the grid layout; 1 keeps the flow layout.
 * @attr {boolean} virtual - Renders only the part of `items` near the viewport.
 * @attr {number} overscan - Items rendered beyond each edge of the viewport (default 3).
 * @attr {number} estimate-size - Height in pixels assumed for items not measured yet (default 120).
 * @attr {string} virtual-height - Height of the scrolling viewport of a virtual list (default 480px).
 * @attr {string} drag-group - Name shared by the groups that exchange cards by dragging or Alt+Shift+Arrow.
 * @attr {boolean} persist-state - Saves and restores the expanded and selected cards under `storage-key`.
 * @attr {string} storage-key - Storage key of the persisted state.
 * @attr {boolean} loading - Marks the group busy and hides the empty state.
 * @attr {string} empty-label - Text of the default empty state.
 * @attr {string} theme - `auto` (default), `light`, `dark` or `high-contrast`; cards inside follow it unless they set their own `theme`.
 * @attr {string} density - `compact`, `comfortable` or `spacious`; cards inside inherit it unless they set their own `density`.
 * @attr {boolean} unstyled - Drops the default gap and empty-state skin of the group; behaviour stays.
 * @slot - The `war-card` children.
 * @slot empty - Replaces the default empty state; it can hold actions that restore content.
 * @csspart base - Layout container.
 * @csspart container - Same element as `base`.
 * @csspart empty - Empty state container.
 * @csspart clear - Default "Clear filter" button.
 * @csspart viewport - Scrolling viewport of a virtual list.
 * @csspart item - Wrapper of one virtual item.
 * @cssprop --war-card-group-gap - Overrides `gap`.
 * @cssprop --war-card-group-drop-color - Outline of a valid drop target.
 * @fires {CustomEvent<{id:string;expanded:boolean;expandedId:string;expandedIds:string[];controlled:boolean}>} war-group-expansion-change - A user toggle changed (or, when controlled, requests) the expanded cards.
 * @fires {CustomEvent<{selected:string[];mode:'none'|'single'|'multiple'}>} war-group-selection-change - The selected cards changed.
 * @fires {CustomEvent<{filter:string;visible:number;total:number}>} war-group-filter - The number of matching cards changed.
 * @fires {CustomEvent<{sortBy:string;direction:'asc'|'desc';order:string[]}>} war-group-sort - The order of the cards changed.
 * @fires {CustomEvent<{reason:string;total:number;visible:number}>} war-group-layout - One layout pass ran.
 * @fires {CustomEvent<{phase:'enter'|'exit';count:number;delays:number[];skipped:string}>} war-group-stagger - A staggered animation started or was skipped.
 * @fires {CustomEvent<{id:string;via:'pointer'|'keyboard'|'api';index:number;source:{id:string;label:string};target:{id:string;label:string}}>} war-group-move - Cancelable. A card moves to another group.
 * @fires {CustomEvent<{action:'save'|'restore'|'clear'|'error';key:string}>} war-group-persist - The persisted state was written, read, cleared or could not be written.
 */
export class WarCardGroup extends CardGroupLifecycleBase {
  static override properties = {
    ...CardGroupBehaviorPropertiesBase.properties,
    ...CardGroupLayoutPropertiesBase.properties,
  };

  static override styles = [WarElement.styles, CARD_GROUP_STYLES];

  constructor() {
    super();
  }
}

defineWarElement('card-group', WarCardGroup);
