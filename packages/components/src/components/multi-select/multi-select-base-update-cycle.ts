import { type PropertyValues } from 'lit';
import { getMultiSelectHost } from './multi-select-host.js';
import { willUpdate } from './multi-select-update-cycle.js';
import { updated } from './multi-select-update-cycle.js';
import type { WarMultiSelect } from './war-multi-select.js';
import { MultiSelectBaseTheming } from './multi-select-base-theming.js';

export class MultiSelectBaseUpdateCycle extends MultiSelectBaseTheming {
  protected override willUpdate(changed: PropertyValues<WarMultiSelect>): void { willUpdate(getMultiSelectHost(this), changed); }

  protected override updated(changed: PropertyValues<WarMultiSelect>): void { updated(getMultiSelectHost(this), changed); }
}
